"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import QueryInput from "@/components/QueryInput";
import ResultsTable from "@/components/ResultsTable";
import SQLViewer from "@/components/SQLViewer";
import LoadingSteps from "@/components/LoadingSteps";
import { EXAMPLE_QUERIES } from "@/components/QueryChips";
import { runNaturalLanguageQuery, runDirectSQL, QueryResponse } from "@/lib/api";
import { getHistory, addToHistory, HistoryItem, getQueryCount, incrementQueryCount } from "@/lib/history";

type Tab = "results" | "sql" | "explanation";
type LoadingStep = "reading" | "generating" | "executing" | "done";

function QueryPageInner() {
  const searchParams = useSearchParams();
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<QueryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<LoadingStep>("reading");
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("results");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [queryCount, setQueryCount] = useState(0);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
    setQueryCount(getQueryCount());
  }, []);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setQuestion(q);
      runQuery(q);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runQuery = useCallback(async (q?: string) => {
    const queryText = (q ?? question).trim();
    if (!queryText || isLoading) return;

    setError(null);
    setIsLoading(true);
    setResult(null);
    setShared(false);
    setLoadingStep("reading");

    const t1 = setTimeout(() => setLoadingStep("generating"), 300);
    const t2 = setTimeout(() => setLoadingStep("executing"), 1800);

    try {
      const res = await runNaturalLanguageQuery(queryText);
      clearTimeout(t1);
      clearTimeout(t2);
      setLoadingStep("done");
      setResult(res);
      setActiveTab("results");
      addToHistory(queryText);
      const count = incrementQueryCount();
      setQueryCount(count);
      setHistory(getHistory());
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }, [question, isLoading]);

  const handleDirectSQL = async (sql: string) => {
    setError(null);
    setIsLoading(true);
    setResult(null);
    setLoadingStep("executing");
    try {
      const res = await runDirectSQL(sql);
      setLoadingStep("done");
      setResult(res);
      setActiveTab("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "SQL execution failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/query?q=${encodeURIComponent(question)}`;
    navigator.clipboard.writeText(url);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  const tabs: Tab[] = ["results", "sql", "explanation"];

  return (
    <div style={{ background: "#F5F0E8", minHeight: "100vh" }}>
      {/* Nav */}
      <nav
        style={{
          borderBottom: "2px solid #1A1A1A",
          padding: "0 40px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          height: "52px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Link href="/" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px", color: "#6B6358", textDecoration: "none", letterSpacing: "0.05em" }}>
            ← HOME
          </Link>
          <span style={{ color: "#D4CDB8" }}>·</span>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "13px", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#1A1A1A" }}>
            QUERY TERMINAL
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {/* #5 Query count badge */}
          {queryCount > 0 && (
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px", color: "#6B6358", letterSpacing: "0.05em" }}>
              <span style={{ color: "#C84B31", fontWeight: 600 }}>{queryCount}</span> {queryCount === 1 ? "QUERY" : "QUERIES"} RUN
            </span>
          )}
          <Link href="/schema" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.06em", color: "#6B6358", textDecoration: "none" }}>
            Schema →
          </Link>
        </div>
      </nav>

      {/* Main layout — two col desktop, single col mobile */}
      <div
        className="query-layout"
        style={{ display: "grid", gridTemplateColumns: "380px 1fr", minHeight: "calc(100vh - 52px)" }}
      >
        {/* LEFT PANEL */}
        <div
          className="query-left-panel"
          style={{ borderRight: "2px solid #1A1A1A", padding: "32px", display: "flex", flexDirection: "column", gap: "32px", background: "#FAFAF7" }}
        >
          <div>
            <QueryInput
              value={question}
              onChange={setQuestion}
              onSubmit={() => runQuery()}
              isLoading={isLoading}
              error={error}
            />
            {/* #1 Share button — only when there's a question */}
            {question.trim() && (
              <button
                className="btn-outline"
                onClick={handleShare}
                style={{ width: "100%", marginTop: "8px" }}
              >
                {shared ? "LINK COPIED ✓" : "SHARE QUERY →"}
              </button>
            )}
          </div>

          <div style={{ borderTop: "1px solid #D4CDB8" }} />

          {/* Examples */}
          <div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#6B6358", marginBottom: "12px" }}>
              EXAMPLES
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {EXAMPLE_QUERIES.map((q) => (
                <button key={q} className="chip" onClick={() => { setQuestion(q); runQuery(q); }} disabled={isLoading}>
                  {q}
                </button>
              ))}
            </div>
          </div>

          {history.length > 0 && <div style={{ borderTop: "1px solid #D4CDB8" }} />}

          {/* History */}
          {history.length > 0 && (
            <div>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#6B6358", marginBottom: "12px" }}>
                HISTORY
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {history.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => { setQuestion(item.question); runQuery(item.question); }}
                    disabled={isLoading}
                    style={{ background: "none", border: "none", textAlign: "left", cursor: "pointer", padding: "5px 0", fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px", color: "#6B6358", borderBottom: "1px solid #E0D9CC", display: "flex", alignItems: "flex-start", gap: "8px", width: "100%" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#1A1A1A"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#6B6358"; }}
                  >
                    <span style={{ color: "#D4CDB8", flexShrink: 0 }}>{String(i + 1).padStart(2, "0")}</span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.question}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PANEL */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* Tab bar */}
          <div style={{ display: "flex", borderBottom: "2px solid #1A1A1A" }}>
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => !isLoading && result && setActiveTab(tab)}
                style={{ padding: "14px 24px", fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", border: "none", borderRight: "1px solid #D4CDB8", cursor: result && !isLoading ? "pointer" : "default", background: activeTab === tab && result ? "#1A1A1A" : "transparent", color: activeTab === tab && result ? "#F5F0E8" : "#6B6358", transition: "background 0.1s, color 0.1s" }}
                onMouseEnter={(e) => { if (result && !isLoading && activeTab !== tab) { (e.currentTarget as HTMLButtonElement).style.background = "#EDE8DC"; (e.currentTarget as HTMLButtonElement).style.color = "#1A1A1A"; } }}
                onMouseLeave={(e) => { if (result && !isLoading && activeTab !== tab) { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "#6B6358"; } }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Panel content */}
          <div style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
            {isLoading && <LoadingSteps currentStep={loadingStep} />}

            {!isLoading && !result && !error && (
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", height: "300px", gap: "12px" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", fontWeight: 700, color: "#D4CDB8", fontStyle: "italic" }}>
                  Results appear here.
                </div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "12px", color: "#D4CDB8" }}>
                  Type a question on the left and press RUN QUERY.
                </div>
              </div>
            )}

            {!isLoading && result && (
              <>
                {activeTab === "results" && (
                  <ResultsTable columns={result.columns} results={result.results} rowCount={result.row_count} executionTimeMs={result.execution_time_ms} />
                )}

                {activeTab === "sql" && (
                  <SQLViewer sql={result.sql} onRunDirect={handleDirectSQL} />
                )}

                {activeTab === "explanation" && (
                  <div style={{ maxWidth: "600px" }}>
                    <div style={{ padding: "20px", background: "#FAFAF7", border: "1px solid #E0D9CC", borderLeft: "3px solid #2D6A4F", marginBottom: "24px" }}>
                      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#6B6358", marginBottom: "10px" }}>
                        WHAT THIS QUERY DOES
                      </div>
                      <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: "14px", lineHeight: 1.7, color: "#1A1A1A" }}>
                        {result.explanation}
                      </p>
                    </div>

                    {result.tables_used.length > 0 && (
                      <div style={{ marginBottom: "20px" }}>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#6B6358", marginBottom: "10px" }}>
                          TABLES USED
                        </div>
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          {result.tables_used.map((t) => (
                            <span key={t} style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "12px", color: "#1A1A1A", border: "1px solid #D4CDB8", padding: "4px 10px", background: "#FFFFFF" }}>
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {result.performance_note && (
                      <div style={{ padding: "12px 16px", background: "#FAFAF7", border: "1px solid #E0D9CC", borderLeft: "3px solid #D4860A", marginBottom: "20px" }}>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#D4860A", marginBottom: "6px" }}>
                          PERFORMANCE NOTE
                        </div>
                        <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: "13px", color: "#6B6358", lineHeight: 1.6 }}>
                          {result.performance_note}
                        </p>
                      </div>
                    )}

                    <div style={{ padding: "12px 16px", background: "#FAFAF7", border: "1px solid #E0D9CC", display: "flex", gap: "32px" }}>
                      <div>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "9px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#6B6358", marginBottom: "4px" }}>ROWS</div>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "20px", fontWeight: 600, color: "#1A1A1A" }}>{result.row_count}</div>
                      </div>
                      <div>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "9px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#6B6358", marginBottom: "4px" }}>EXECUTION</div>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "20px", fontWeight: 600, color: "#1A1A1A" }}>{result.execution_time_ms}ms</div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function QueryPage() {
  return (
    <Suspense fallback={
      <div style={{ background: "#F5F0E8", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: "#6B6358" }}>Loading...</span>
      </div>
    }>
      <QueryPageInner />
    </Suspense>
  );
}
