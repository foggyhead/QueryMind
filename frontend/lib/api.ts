const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface QueryResponse {
  sql: string;
  results: Record<string, unknown>[];
  columns: string[];
  row_count: number;
  explanation: string;
  tables_used: string[];
  performance_note: string | null;
  execution_time_ms: number;
}

export interface SchemaColumn {
  name: string;
  type: string;
  notes: string;
}

export interface SchemaTable {
  table: string;
  description: string;
  columns: SchemaColumn[];
  foreign_keys: string[];
  row_count: number | null;
}

export interface SchemaResponse {
  tables: SchemaTable[];
}

export async function runNaturalLanguageQuery(question: string): Promise<QueryResponse> {
  const res = await fetch(`${API_BASE}/api/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });

  if (!res.ok) {
    if (res.status === 429) throw new Error("Rate limit reached — you can run 20 queries per hour. Try again shortly.");
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function runDirectSQL(sql: string): Promise<QueryResponse> {
  const res = await fetch(`${API_BASE}/api/query/direct`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sql }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function getSchema(): Promise<SchemaResponse> {
  const res = await fetch(`${API_BASE}/api/schema`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function checkHealth(): Promise<{ status: string; database: string }> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
