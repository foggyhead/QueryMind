"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SchemaCard from "@/components/SchemaCard";
import { getSchema, SchemaTable } from "@/lib/api";


export default function SchemaPage() {
  const [tables, setTables] = useState<SchemaTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSchema()
      .then((data) => setTables(data.tables))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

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
          <Link
            href="/"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "11px",
              color: "#6B6358",
              textDecoration: "none",
              letterSpacing: "0.05em",
            }}
          >
            ← HOME
          </Link>
          <span style={{ color: "#D4CDB8" }}>·</span>
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "13px",
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#1A1A1A",
            }}
          >
            DATABASE SCHEMA
          </span>
        </div>
        <Link
          href="/query"
          className="btn-solid"
          style={{ padding: "7px 18px", fontSize: "11px", textDecoration: "none" }}
        >
          Query Terminal →
        </Link>
      </nav>

      {/* Content */}
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "60px 40px" }}>
        {/* Header */}
        <div style={{ marginBottom: "48px" }}>
          <div
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "10px",
              textTransform: "uppercase",
              letterSpacing: "0.15em",
              color: "#C84B31",
              marginBottom: "12px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <span style={{ display: "inline-block", width: "20px", height: "1px", background: "#C84B31" }} />
            E-COMMERCE DATABASE
          </div>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "48px",
              fontWeight: 900,
              color: "#1A1A1A",
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              marginBottom: "16px",
            }}
          >
            Database Schema
          </h1>
          <p
            style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: "16px",
              color: "#6B6358",
              lineHeight: 1.6,
              maxWidth: "520px",
            }}
          >
            Five relational tables seeded with realistic e-commerce data.
            All columns, types, and relationships documented below.
          </p>
        </div>

        {/* Divider */}
        <div style={{ borderTop: "2px solid #1A1A1A", marginBottom: "48px" }} />

        {/* Quick stats row */}
        {!loading && !error && tables.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: "1px",
              background: "#D4CDB8",
              border: "1px solid #D4CDB8",
              marginBottom: "48px",
            }}
          >
            {tables.map((t) => (
              <div
                key={t.table}
                style={{
                  background: "#FAFAF7",
                  padding: "16px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: "11px",
                    fontWeight: 600,
                    color: "#1A1A1A",
                    marginBottom: "6px",
                  }}
                >
                  {t.table}
                </div>
                <div
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "24px",
                    fontWeight: 700,
                    color: "#C84B31",
                  }}
                >
                  {t.row_count?.toLocaleString() ?? "—"}
                </div>
                <div
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: "9px",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "#6B6358",
                    marginTop: "2px",
                  }}
                >
                  rows
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Schema tables */}
        {loading && (
          <div
            style={{
              padding: "48px",
              textAlign: "center",
              fontFamily: "'IBM Plex Mono', monospace",
              color: "#6B6358",
              fontSize: "13px",
              border: "1px solid #E0D9CC",
            }}
          >
            Loading schema<span className="cursor-blink">▋</span>
          </div>
        )}

        {error && (
          <div style={{ border: "2px solid #C84B31", padding: "32px" }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#C84B31", marginBottom: "12px" }}>
              CONNECTION ERROR
            </div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "13px", color: "#C84B31", marginBottom: "16px" }}>
              {error}
            </div>
            <div style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: "13px", color: "#6B6358", lineHeight: 1.6 }}>
              Make sure the backend is running:
              <br />
              <code style={{ fontFamily: "'IBM Plex Mono', monospace", background: "#F5F0E8", padding: "2px 6px", marginTop: "8px", display: "inline-block" }}>
                uvicorn app.main:app --reload --port 8000
              </code>
            </div>
            <button
              className="btn-outline"
              style={{ marginTop: "20px" }}
              onClick={() => window.location.reload()}
            >
              RETRY →
            </button>
          </div>
        )}

        {!loading && !error && tables.map((table) => (
          <SchemaCard key={table.table} table={table} />
        ))}

        {/* ER diagram header */}
        <div style={{ borderTop: "2px solid #1A1A1A", paddingTop: "48px", marginTop: "16px" }}>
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
            ENTITY RELATIONSHIP DIAGRAM
          </div>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "28px",
              fontWeight: 700,
              color: "#1A1A1A",
              marginBottom: "24px",
            }}
          >
            Table Relationships
          </h2>

          {/* Mermaid diagram as code block since mermaid needs client-side rendering */}
          <div
            style={{
              background: "#FAFAF7",
              border: "1px solid #D4CDB8",
              padding: "24px",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "12px",
              lineHeight: 1.8,
              color: "#6B6358",
              overflowX: "auto",
            }}
          >
            <div
              style={{
                marginBottom: "16px",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#6B6358",
              }}
            >
              RELATIONSHIPS
            </div>
            {[
              { from: "users", rel: "1 → N", to: "orders", label: "user places orders" },
              { from: "users", rel: "1 → N", to: "reviews", label: "user writes reviews" },
              { from: "orders", rel: "1 → N", to: "order_items", label: "order contains items" },
              { from: "products", rel: "1 → N", to: "order_items", label: "product in order items" },
              { from: "products", rel: "1 → N", to: "reviews", label: "product receives reviews" },
            ].map((rel, i) => (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "120px 60px 120px 1fr",
                  gap: "12px",
                  padding: "6px 0",
                  borderBottom: "1px solid #E0D9CC",
                  alignItems: "center",
                }}
              >
                <span style={{ color: "#1A1A1A", fontWeight: 500 }}>{rel.from}</span>
                <span style={{ color: "#C84B31", textAlign: "center" }}>{rel.rel}</span>
                <span style={{ color: "#1A1A1A", fontWeight: 500 }}>{rel.to}</span>
                <span style={{ color: "#6B6358", fontSize: "11px" }}>{rel.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div
          style={{
            marginTop: "48px",
            padding: "32px",
            background: "#1A1A1A",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'IBM Plex Sans', sans-serif",
                fontSize: "16px",
                color: "#F5F0E8",
                fontWeight: 500,
                marginBottom: "4px",
              }}
            >
              Ready to query this data?
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "12px",
                color: "#6B6358",
              }}
            >
              Ask in plain English — no SQL required.
            </div>
          </div>
          <Link
            href="/query"
            style={{
              background: "#C84B31",
              color: "#F5F0E8",
              border: "2px solid #C84B31",
              padding: "12px 24px",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "12px",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              textDecoration: "none",
              flexShrink: 0,
            }}
          >
            Open Terminal →
          </Link>
        </div>
      </div>
    </div>
  );
}
