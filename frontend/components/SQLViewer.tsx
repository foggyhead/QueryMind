"use client";

import { useState } from "react";

interface SQLViewerProps {
  sql: string;
  onRunDirect?: (sql: string) => void;
}

// Minimal SQL syntax highlighting
function highlightSQL(sql: string): React.ReactNode {
  const KEYWORDS = /\b(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AND|OR|NOT|IN|IS|NULL|AS|GROUP\s+BY|ORDER\s+BY|HAVING|LIMIT|OFFSET|COUNT|SUM|AVG|MIN|MAX|DISTINCT|CASE|WHEN|THEN|ELSE|END|WITH|UNION|ALL|EXISTS|BETWEEN|LIKE|ILIKE|ASC|DESC|ROUND|COALESCE|NOW|INTERVAL|DATE_TRUNC)\b/gi;
  const STRINGS = /'[^']*'/g;
  const NUMBERS = /\b\d+(\.\d+)?\b/g;

  // Simple token-based approach
  const tokens: { type: "keyword" | "string" | "number" | "text"; value: string }[] = [];

  let remaining = sql;
  let lastIndex = 0;

  // We'll split by patterns and color accordingly
  // Build a combined regex
  const combined = /(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AND\b|OR\b|NOT\b|IN\b|IS\b|NULL|AS\b|GROUP BY|ORDER BY|HAVING|LIMIT|OFFSET|COUNT|SUM|AVG|MIN|MAX|DISTINCT|CASE|WHEN|THEN|ELSE|END|WITH|UNION|ALL|EXISTS|BETWEEN|LIKE|ILIKE|ASC|DESC|ROUND|COALESCE|NOW|INTERVAL|DATE_TRUNC)|('[^']*')|(\b\d+(?:\.\d+)?\b)/gi;

  const parts: React.ReactNode[] = [];
  let match: RegExpExecArray | null;
  let pos = 0;

  while ((match = combined.exec(sql)) !== null) {
    if (match.index > pos) {
      parts.push(
        <span key={`t${pos}`} style={{ color: "#1A1A1A" }}>
          {sql.slice(pos, match.index)}
        </span>
      );
    }

    if (match[1]) {
      parts.push(
        <span key={`k${match.index}`} style={{ color: "#C84B31", fontWeight: 500 }}>
          {match[0]}
        </span>
      );
    } else if (match[2]) {
      parts.push(
        <span key={`s${match.index}`} style={{ color: "#2D6A4F" }}>
          {match[0]}
        </span>
      );
    } else if (match[3]) {
      parts.push(
        <span key={`n${match.index}`} style={{ color: "#D4860A" }}>
          {match[0]}
        </span>
      );
    }

    pos = match.index + match[0].length;
  }

  if (pos < sql.length) {
    parts.push(
      <span key={`t${pos}`} style={{ color: "#1A1A1A" }}>
        {sql.slice(pos)}
      </span>
    );
  }

  return parts;
}

export default function SQLViewer({ sql, onRunDirect }: SQLViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div>
      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "8px",
          marginBottom: "8px",
        }}
      >
        <button className="btn-outline" onClick={handleCopy}>
          {copied ? "COPIED ✓" : "COPY"}
        </button>
      </div>

      {/* SQL code block */}
      <div
        style={{
          background: "#FAFAF7",
          border: "1px solid #D4CDB8",
          padding: "20px",
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "13px",
          lineHeight: "1.8",
          overflowX: "auto",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {highlightSQL(sql)}
      </div>

      {/* Run directly */}
      {onRunDirect && (
        <button
          className="btn-outline"
          style={{ marginTop: "12px", width: "100%" }}
          onClick={() => onRunDirect(sql)}
        >
          RUN DIRECTLY
        </button>
      )}
    </div>
  );
}
