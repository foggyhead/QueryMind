# QueryMind

Natural language to SQL query engine. Ask your database anything in plain English — get back the SQL, results, and an explanation.

Built with Next.js 14, FastAPI, PostgreSQL, and OpenRouter.

---

## Setup

### 1. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL and OPENROUTER_API_KEY

# Start the API (auto-seeds on first run)
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Database Seed

The database seeds automatically on first startup if tables are empty. To seed manually:

```bash
cd backend
python -m app.seed
```

---

## Example Questions to Try

1. "Top 5 best selling products"
2. "Show me users who spent the most"
3. "Revenue this month vs last month"
4. "All pending orders with customer names"
5. "Which country has the most users?"
6. "Average order value by product category"
7. "Users who have never placed an order"
8. "Products with less than 10 items in stock"

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Framer Motion |
| Backend | Python, FastAPI, SQLAlchemy (async) |
| Database | PostgreSQL |
| AI | OpenRouter (Gemini 2.0 Flash) |
| Rate Limiting | SlowAPI |
| ORM | SQLAlchemy + asyncpg |

---

## API Endpoints

- `POST /api/query` — Natural language → SQL → results
- `POST /api/query/direct` — Execute SQL directly (SELECT only)
- `GET /api/schema` — Full schema with row counts
- `GET /health` — Health check

---

## Screenshots

*[Screenshot placeholder]*
