"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { EXAMPLE_QUERIES } from "@/components/QueryChips";

const HEADLINE = "Ask your database anything.";

function useTypingAnimation(text: string, speed = 38) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    setDisplayed("");
    setDone(false);
    const interval = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(interval);
        setDone(true);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  return { displayed, done };
}

const SCHEMA_PREVIEW = [
  {
    table: "users",
    columns: ["id", "name", "email", "created_at", "country", "plan"],
  },
  {
    table: "products",
    columns: ["id", "name", "category", "price", "stock_quantity", "created_at"],
  },
  {
    table: "orders",
    columns: ["id", "user_id", "total_amount", "status", "created_at"],
  },
  {
    table: "order_items",
    columns: ["id", "order_id", "product_id", "quantity", "unit_price"],
  },
  {
    table: "reviews",
    columns: ["id", "user_id", "product_id", "rating", "comment", "created_at"],
  },
];

const MOCK_RESULTS = [
  { rank: "1", product: "Wireless Headphones", category: "Electronics", units_sold: "312", revenue: "$45,240.00" },
  { rank: "2", product: "USB-C Hub", category: "Electronics", units_sold: "287", revenue: "$18,905.00" },
  { rank: "3", product: "Mechanical Keyboard", category: "Electronics", units_sold: "244", revenue: "$29,280.00" },
  { rank: "4", product: "Yoga Mat", category: "Sports", units_sold: "198", revenue: "$7,920.00" },
  { rank: "5", product: "Organic Coffee Beans", category: "Food", units_sold: "176", revenue: "$3,872.00" },
];

export default function LandingPage() {
  const { displayed, done } = useTypingAnimation(HEADLINE);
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
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "13px",
              fontWeight: 600,
              letterSpacing: "0.1em",
              color: "#1A1A1A",
            }}
          >
            QUERYMIND
          </span>
          <span
            style={{
              width: "1px",
              height: "16px",
              background: "#D4CDB8",
              display: "inline-block",
            }}
          />
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "10px",
              color: "#6B6358",
              letterSpacing: "0.05em",
            }}
          >
            NL → SQL ENGINE
          </span>
        </div>
        <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
          <Link
            href="/schema"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "11px",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: "#6B6358",
              textDecoration: "none",
            }}
          >
            Schema
          </Link>
          <Link
            href="/query"
            className="btn-solid"
            style={{ padding: "7px 18px", fontSize: "11px", textDecoration: "none" }}
          >
            Query Terminal →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          padding: "80px 40px 60px",
        }}
      >
        {/* Eyebrow */}
        <div
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "10px",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: "#C84B31",
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <span style={{ display: "inline-block", width: "28px", height: "1px", background: "#C84B31" }} />
          Natural Language Query Engine
        </div>

        {/* Headline */}
        <h1
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "clamp(44px, 7vw, 80px)",
            fontWeight: 900,
            lineHeight: 1.05,
            color: "#1A1A1A",
            letterSpacing: "-0.02em",
            marginBottom: "24px",
          }}
        >
          {done ? (
            <>
              Ask your database{" "}
              <span style={{ fontStyle: "italic", color: "#C84B31" }}>anything.</span>
            </>
          ) : (
            <>{displayed}<span className="cursor-blink" style={{ color: "#C84B31" }}>▋</span></>
          )}
        </h1>

        {/* Subheadline */}
        <p
          style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: "18px",
            color: "#6B6358",
            lineHeight: 1.6,
            marginBottom: "40px",
            maxWidth: "520px",
          }}
        >
          Plain English in. SQL out. Results on the table.
          <br />
          No query syntax required.
        </p>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "64px" }}>
          <Link
            href="/query"
            className="btn-solid"
            style={{ fontSize: "13px", padding: "14px 28px", textDecoration: "none" }}
          >
            Open Query Terminal →
          </Link>
          <Link
            href="/schema"
            className="btn-outline"
            style={{ fontSize: "13px", padding: "14px 28px", textDecoration: "none" }}
          >
            View Schema
          </Link>
        </div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: "2px solid #1A1A1A", margin: "0 40px" }} />

      {/* Mock demo section */}
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "60px 40px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 2fr",
            gap: "48px",
            alignItems: "start",
          }}
        >
          {/* Input side */}
          <div>
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#6B6358",
                marginBottom: "10px",
              }}
            >
              QUESTION
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "16px",
                color: "#1A1A1A",
                paddingBottom: "12px",
                borderBottom: "2px solid #1A1A1A",
                lineHeight: 1.5,
              }}
            >
              Top 5 best selling products
            </div>
            <div style={{ marginTop: "24px" }}>
              <div
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "#6B6358",
                  marginBottom: "8px",
                }}
              >
                GENERATED SQL
              </div>
              <div
                style={{
                  background: "#FAFAF7",
                  border: "1px solid #D4CDB8",
                  padding: "14px",
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "11px",
                  lineHeight: 1.9,
                  color: "#1A1A1A",
                }}
              >
                <span style={{ color: "#C84B31", fontWeight: 500 }}>SELECT</span> p.name,
                p.category,{" "}
                <span style={{ color: "#C84B31", fontWeight: 500 }}>SUM</span>(oi.quantity)
                AS units_sold,{" "}
                <span style={{ color: "#C84B31", fontWeight: 500 }}>ROUND</span>(
                <span style={{ color: "#C84B31", fontWeight: 500 }}>SUM</span>
                (oi.quantity * oi.unit_price),{" "}
                <span style={{ color: "#D4860A" }}>2</span>) AS revenue
                <br />
                <span style={{ color: "#C84B31", fontWeight: 500 }}>FROM</span> products p
                <br />
                <span style={{ color: "#C84B31", fontWeight: 500 }}>JOIN</span> order_items
                oi{" "}
                <span style={{ color: "#C84B31", fontWeight: 500 }}>ON</span> p.id =
                oi.product_id
                <br />
                <span style={{ color: "#C84B31", fontWeight: 500 }}>GROUP BY</span> p.id,
                p.name, p.category
                <br />
                <span style={{ color: "#C84B31", fontWeight: 500 }}>ORDER BY</span>{" "}
                units_sold{" "}
                <span style={{ color: "#C84B31", fontWeight: 500 }}>DESC</span>
                <br />
                <span style={{ color: "#C84B31", fontWeight: 500 }}>LIMIT</span>{" "}
                <span style={{ color: "#D4860A" }}>5</span>;
              </div>
            </div>
          </div>

          {/* Results side */}
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <div
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "#6B6358",
                }}
              >
                RESULTS
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "10px",
                  color: "#6B6358",
                }}
              >
                5 ROWS · 43ms
              </div>
            </div>
            <div style={{ border: "1px solid #D4CDB8", overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    {["#", "PRODUCT", "CATEGORY", "UNITS", "REVENUE"].map((h) => (
                      <th
                        key={h}
                        style={{
                          background: "#1A1A1A",
                          color: "#F5F0E8",
                          padding: "8px 12px",
                          textAlign: "left",
                          fontFamily: "'IBM Plex Mono', monospace",
                          fontSize: "10px",
                          letterSpacing: "0.06em",
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                          border: "1px solid #1A1A1A",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MOCK_RESULTS.map((row, i) => (
                    <tr
                      key={i}
                      style={{ background: i % 2 === 0 ? "#FFFFFF" : "#FAFAF7" }}
                    >
                      {[row.rank, row.product, row.category, row.units_sold, row.revenue].map(
                        (val, j) => (
                          <td
                            key={j}
                            style={{
                              padding: "7px 12px",
                              fontFamily: "'IBM Plex Mono', monospace",
                              fontSize: "12px",
                              color: j === 0 ? "#6B6358" : "#1A1A1A",
                              border: "1px solid #E0D9CC",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {val}
                          </td>
                        )
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div
              style={{
                marginTop: "14px",
                padding: "12px 16px",
                background: "#FAFAF7",
                border: "1px solid #E0D9CC",
                borderLeft: "3px solid #2D6A4F",
              }}
            >
              <div
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#6B6358",
                  marginBottom: "4px",
                }}
              >
                EXPLANATION
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: "13px",
                  color: "#1A1A1A",
                  lineHeight: 1.6,
                }}
              >
                Joins products with order_items, aggregates total units sold and revenue
                per product, then returns the top 5 by units sold.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: "2px solid #1A1A1A", margin: "0 40px" }} />

      {/* Example queries */}
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "60px 40px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "180px 1fr",
            gap: "48px",
            alignItems: "start",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "22px",
                fontWeight: 700,
                color: "#1A1A1A",
                lineHeight: 1.2,
              }}
            >
              Example
              <br />
              queries
            </div>
          </div>
          <div>
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#6B6358",
                marginBottom: "14px",
              }}
            >
              CLICK TO TRY IN TERMINAL
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {EXAMPLE_QUERIES.map((q) => (
                <Link
                  key={q}
                  href={`/query?q=${encodeURIComponent(q)}`}
                  className="chip"
                  style={{ textDecoration: "none" }}
                >
                  {q}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: "2px solid #1A1A1A", margin: "0 40px" }} />

      {/* Schema section */}
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "60px 40px" }}>
        <div
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.15em",
            color: "#C84B31",
            marginBottom: "8px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <span style={{ display: "inline-block", width: "20px", height: "1px", background: "#C84B31" }} />
          DATABASE SCHEMA
        </div>
        <h2
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "32px",
            fontWeight: 700,
            color: "#1A1A1A",
            marginBottom: "32px",
          }}
        >
          Five tables. Infinite questions.
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "1px",
            background: "#D4CDB8",
            border: "1px solid #D4CDB8",
          }}
        >
          {SCHEMA_PREVIEW.map((tbl) => (
            <div
              key={tbl.table}
              style={{
                background: "#FAFAF7",
                padding: "20px 20px 24px",
                gridColumn: tbl.table === "reviews" ? "span 2" : undefined,
              }}
            >
              <div
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#1A1A1A",
                  marginBottom: "14px",
                  paddingBottom: "10px",
                  borderBottom: "1px solid #E0D9CC",
                }}
              >
                {tbl.table}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {tbl.columns.map((col) => (
                  <div
                    key={col}
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: "12px",
                      color: col === "id" ? "#C84B31" : col.endsWith("_id") ? "#2D6A4F" : "#6B6358",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <span style={{ color: "#D4CDB8", fontSize: "10px" }}>—</span>
                    {col}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: "20px", textAlign: "right" }}>
          <Link
            href="/schema"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "11px",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "#6B6358",
              textDecoration: "none",
              borderBottom: "1px solid #D4CDB8",
              paddingBottom: "2px",
            }}
          >
            View full schema →
          </Link>
        </div>
      </div>

      {/* CTA footer */}
      <div
        style={{
          borderTop: "2px solid #1A1A1A",
          borderBottom: "2px solid #1A1A1A",
          background: "#1A1A1A",
          padding: "64px 40px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(28px, 4vw, 48px)",
            fontWeight: 700,
            color: "#F5F0E8",
            marginBottom: "16px",
            fontStyle: "italic",
          }}
        >
          Ready to query?
        </div>
        <p
          style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: "15px",
            color: "#9A8F82",
            marginBottom: "32px",
          }}
        >
          No SQL knowledge required. Just ask.
        </p>
        <Link
          href="/query"
          style={{
            display: "inline-block",
            background: "#C84B31",
            color: "#F5F0E8",
            border: "2px solid #C84B31",
            padding: "14px 32px",
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "13px",
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            textDecoration: "none",
          }}
        >
          Open Query Terminal →
        </Link>
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "20px 40px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "10px",
            color: "#6B6358",
            letterSpacing: "0.05em",
          }}
        >
          QUERYMIND ·{" "}
          <a
            href="https://portfolio-by-harsha.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#6B6358", textDecoration: "none", borderBottom: "1px solid #D4CDB8" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "#C84B31"; (e.currentTarget as HTMLAnchorElement).style.borderBottomColor = "#C84B31"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "#6B6358"; (e.currentTarget as HTMLAnchorElement).style.borderBottomColor = "#D4CDB8"; }}
          >
            BUILT BY HARSHA
          </a>
          {" "}· NEXT.JS + FASTAPI + OPENROUTER
        </span>
        <div style={{ display: "flex", gap: "20px" }}>
          <Link
            href="/schema"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "10px",
              color: "#6B6358",
              textDecoration: "none",
            }}
          >
            SCHEMA
          </Link>
          <Link
            href="/query"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "10px",
              color: "#6B6358",
              textDecoration: "none",
            }}
          >
            TERMINAL
          </Link>
        </div>
      </div>
    </div>
  );
}
