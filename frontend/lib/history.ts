const HISTORY_KEY = "querymind_history";
const QUERY_COUNT_KEY = "querymind_query_count";
const MAX_HISTORY = 10;

export function getQueryCount(): number {
  if (typeof window === "undefined") return 0;
  return parseInt(localStorage.getItem(QUERY_COUNT_KEY) || "0", 10);
}

export function incrementQueryCount(): number {
  if (typeof window === "undefined") return 0;
  const next = getQueryCount() + 1;
  localStorage.setItem(QUERY_COUNT_KEY, String(next));
  return next;
}

export interface HistoryItem {
  question: string;
  timestamp: number;
}

export function getHistory(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToHistory(question: string): void {
  if (typeof window === "undefined") return;
  const history = getHistory().filter((h) => h.question !== question);
  history.unshift({ question, timestamp: Date.now() });
  const trimmed = history.slice(0, MAX_HISTORY);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(HISTORY_KEY);
}
