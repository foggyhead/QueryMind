from fastapi import APIRouter
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from app.config import settings

router = APIRouter()

SCHEMA_INFO = [
    {
        "table": "users",
        "description": "Registered customers on the platform",
        "columns": [
            {"name": "id", "type": "INTEGER", "notes": "Primary key"},
            {"name": "name", "type": "VARCHAR(255)", "notes": "Full name"},
            {"name": "email", "type": "VARCHAR(255)", "notes": "Unique email address"},
            {"name": "created_at", "type": "TIMESTAMP", "notes": "Account creation date"},
            {"name": "country", "type": "VARCHAR(100)", "notes": "Country of residence"},
            {"name": "plan", "type": "VARCHAR(50)", "notes": "Subscription plan: free, pro, enterprise"},
        ],
        "foreign_keys": [],
    },
    {
        "table": "products",
        "description": "Items available for purchase",
        "columns": [
            {"name": "id", "type": "INTEGER", "notes": "Primary key"},
            {"name": "name", "type": "VARCHAR(255)", "notes": "Product name"},
            {"name": "category", "type": "VARCHAR(100)", "notes": "Product category"},
            {"name": "price", "type": "FLOAT", "notes": "Unit price in USD"},
            {"name": "stock_quantity", "type": "INTEGER", "notes": "Units in stock"},
            {"name": "created_at", "type": "TIMESTAMP", "notes": "Date added to catalog"},
        ],
        "foreign_keys": [],
    },
    {
        "table": "orders",
        "description": "Customer purchase orders",
        "columns": [
            {"name": "id", "type": "INTEGER", "notes": "Primary key"},
            {"name": "user_id", "type": "INTEGER", "notes": "FK → users.id"},
            {"name": "total_amount", "type": "FLOAT", "notes": "Total order value in USD"},
            {"name": "status", "type": "VARCHAR(50)", "notes": "pending, processing, shipped, delivered, cancelled"},
            {"name": "created_at", "type": "TIMESTAMP", "notes": "Order placement date"},
        ],
        "foreign_keys": ["user_id → users.id"],
    },
    {
        "table": "order_items",
        "description": "Individual line items within an order",
        "columns": [
            {"name": "id", "type": "INTEGER", "notes": "Primary key"},
            {"name": "order_id", "type": "INTEGER", "notes": "FK → orders.id"},
            {"name": "product_id", "type": "INTEGER", "notes": "FK → products.id"},
            {"name": "quantity", "type": "INTEGER", "notes": "Units ordered"},
            {"name": "unit_price", "type": "FLOAT", "notes": "Price per unit at time of order"},
        ],
        "foreign_keys": ["order_id → orders.id", "product_id → products.id"],
    },
    {
        "table": "reviews",
        "description": "Customer product reviews and ratings",
        "columns": [
            {"name": "id", "type": "INTEGER", "notes": "Primary key"},
            {"name": "user_id", "type": "INTEGER", "notes": "FK → users.id"},
            {"name": "product_id", "type": "INTEGER", "notes": "FK → products.id"},
            {"name": "rating", "type": "INTEGER", "notes": "Rating from 1 to 5"},
            {"name": "comment", "type": "TEXT", "notes": "Optional review text"},
            {"name": "created_at", "type": "TIMESTAMP", "notes": "Review submission date"},
        ],
        "foreign_keys": ["user_id → users.id", "product_id → products.id"],
    },
]


async def get_row_counts() -> dict:
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    counts = {}
    try:
        async with AsyncSessionLocal() as session:
            for table_info in SCHEMA_INFO:
                table = table_info["table"]
                try:
                    result = await session.execute(text(f"SELECT COUNT(*) FROM {table}"))
                    counts[table] = result.scalar()
                except Exception:
                    counts[table] = None
    finally:
        await engine.dispose()

    return counts


@router.get("/schema")
async def get_schema():
    row_counts = await get_row_counts()

    schema = []
    for table_info in SCHEMA_INFO:
        table = table_info.copy()
        table["row_count"] = row_counts.get(table_info["table"])
        schema.append(table)

    return {"tables": schema}
