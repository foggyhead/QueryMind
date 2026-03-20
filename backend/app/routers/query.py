import time
import re
import json
import logging
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from openai import AsyncOpenAI

from app.config import settings
from app.database import DB_SCHEMA

logger = logging.getLogger(__name__)

router = APIRouter()

client = AsyncOpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=settings.OPENROUTER_API_KEY,
)

FORBIDDEN_KEYWORDS = [
    "drop", "delete", "update", "insert", "alter", "create", "truncate",
    "execute", "grant", "revoke", "replace", "merge", "call", "exec",
    "--", "/*", "*/", "xp_", "sp_",
]

SYSTEM_PROMPT = """You are a PostgreSQL expert. Given this database schema:

{schema}

Convert this natural language question to a PostgreSQL SELECT query:
"{question}"

Rules:
- Only write SELECT queries — never DROP, DELETE, UPDATE, INSERT, ALTER, CREATE, TRUNCATE
- Always use table aliases (e.g., u for users, p for products, o for orders)
- Add LIMIT 100 if the query could return many rows
- Use proper JOINs where needed
- If the question cannot be answered with this schema, return: ERROR: cannot answer this question
- For date comparisons, use NOW() and INTERVAL syntax
- Round monetary values to 2 decimal places using ROUND()

Return ONLY valid JSON in this exact format (no markdown, no code blocks):
{{
  "sql": "SELECT ...",
  "explanation": "This query...",
  "tables_used": ["users", "orders"],
  "performance_note": null
}}"""


def validate_sql(sql: str) -> bool:
    sql_lower = sql.lower().strip()
    if not sql_lower.startswith("select"):
        return False
    for keyword in FORBIDDEN_KEYWORDS:
        pattern = r'\b' + re.escape(keyword) + r'\b'
        if re.search(pattern, sql_lower):
            return False
    return True


async def execute_query(sql: str) -> tuple[list[dict], list[str], float]:
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    start_time = time.time()
    try:
        async with AsyncSessionLocal() as session:
            result = await session.execute(
                text(sql).execution_options(timeout=10)
            )
            columns = list(result.keys())
            rows = result.fetchmany(100)
            execution_time_ms = round((time.time() - start_time) * 1000, 2)

            results = []
            for row in rows:
                row_dict = {}
                for col, val in zip(columns, row):
                    if hasattr(val, 'isoformat'):
                        row_dict[col] = val.isoformat()
                    elif val is None:
                        row_dict[col] = None
                    else:
                        row_dict[col] = val
                results.append(row_dict)

            return results, columns, execution_time_ms
    finally:
        await engine.dispose()


async def call_llm(question: str) -> dict:
    prompt = SYSTEM_PROMPT.format(schema=DB_SCHEMA, question=question)

    response = await client.chat.completions.create(
        model="google/gemini-2.0-flash-001",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
    )

    raw = response.choices[0].message.content.strip()

    # Strip markdown code blocks if present
    if raw.startswith("```"):
        raw = re.sub(r'^```[a-z]*\n?', '', raw)
        raw = re.sub(r'\n?```$', '', raw)
        raw = raw.strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        json_match = re.search(r'\{[\s\S]*\}', raw)
        if json_match:
            return json.loads(json_match.group())
        raise ValueError(f"Could not parse response as JSON: {raw[:200]}")


class QueryRequest(BaseModel):
    question: str


class DirectQueryRequest(BaseModel):
    sql: str


@router.post("/query")
async def natural_language_query(request: QueryRequest, req: Request):
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    if len(question) > 500:
        raise HTTPException(status_code=400, detail="Question too long (max 500 characters)")

    try:
        llm_result = await call_llm(question)
    except Exception as e:
        logger.error(f"LLM API error: {e}")
        raise HTTPException(status_code=502, detail=f"AI service error: {str(e)}")

    sql = llm_result.get("sql", "").strip()

    if sql.upper().startswith("ERROR:") or "cannot answer" in sql.lower():
        raise HTTPException(
            status_code=422,
            detail=llm_result.get("explanation", "This question cannot be answered with the available data.")
        )

    if not validate_sql(sql):
        try:
            llm_result = await call_llm(question + " (must be a SELECT query only)")
            sql = llm_result.get("sql", "").strip()
        except Exception:
            pass

        if not validate_sql(sql):
            raise HTTPException(
                status_code=422,
                detail="Generated query failed security validation. Only SELECT queries are permitted."
            )

    try:
        results, columns, execution_time_ms = await execute_query(sql)
    except Exception as e:
        error_msg = str(e)
        logger.error(f"Query execution error: {error_msg}")
        try:
            retry_result = await call_llm(
                f"{question} (Previous attempt failed with: {error_msg[:100]}. Please fix the SQL.)"
            )
            retry_sql = retry_result.get("sql", "").strip()
            if validate_sql(retry_sql):
                results, columns, execution_time_ms = await execute_query(retry_sql)
                sql = retry_sql
                llm_result = retry_result
            else:
                raise HTTPException(status_code=422, detail=f"Query execution failed: {error_msg}")
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(status_code=422, detail=f"Query execution failed: {error_msg}")

    return {
        "sql": sql,
        "results": results,
        "columns": columns,
        "row_count": len(results),
        "explanation": llm_result.get("explanation", ""),
        "tables_used": llm_result.get("tables_used", []),
        "performance_note": llm_result.get("performance_note", None),
        "execution_time_ms": execution_time_ms,
    }


@router.post("/query/direct")
async def direct_sql_query(request: DirectQueryRequest):
    sql = request.sql.strip()
    if not sql:
        raise HTTPException(status_code=400, detail="SQL cannot be empty")

    if not validate_sql(sql):
        raise HTTPException(
            status_code=422,
            detail="Only SELECT queries are permitted."
        )

    try:
        results, columns, execution_time_ms = await execute_query(sql)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Query execution failed: {str(e)}")

    return {
        "sql": sql,
        "results": results,
        "columns": columns,
        "row_count": len(results),
        "explanation": "Direct SQL query executed.",
        "tables_used": [],
        "performance_note": None,
        "execution_time_ms": execution_time_ms,
    }
