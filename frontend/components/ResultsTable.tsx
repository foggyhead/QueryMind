"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface ResultsTableProps {
  columns: string[];
  results: Record<string, unknown>[];
  rowCount: number;
  executionTimeMs: number;
}

function formatValue(val: unknown): string {
  if (val === null || val === undefined) return "—";
  if (typeof val === "number") {
    if (Number.isInteger(val)) return val.toLocaleString();
    return val.toFixed(2);
  }
  if (typeof val === "string" && val.includes("T") && val.endsWith("Z")) {
    try {
      return new Date(val).toLocaleDateString("en-US", {
        year: "numeric", month: "short", day: "numeric",
      });
    } catch { return val; }
  }
  return String(val);
}

export default function ResultsTable({
  columns, results, rowCount, executionTimeMs,
}: ResultsTableProps) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleSort = (col: string) => {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
  };

  const sorted = [...results].sort((a, b) => {
    if (!sortCol) return 0;
    const va = a[sortCol];
    const vb = b[sortCol];
    if (va === null || va === undefined) return 1;
    if (vb === null || vb === undefined) return -1;
    const cmp = String(va).localeCompare(String(vb), undefined, { numeric: true });
    return sortDir === "asc" ? cmp : -cmp;
  });

  const handleExportCSV = () => {
    const header = columns.join(",");
    const rows = results.map((row) =>
      columns.map((col) => {
        const val = row[col];
        const str = formatValue(val);
        return str.includes(",") ? `"${str}"` : str;
      }).join(",")
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `querymind_export_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (results.length === 0) {
    return (
      <div
        style={{
          padding: "32px",
          textAlign: "center",
          fontFamily: "'IBM Plex Mono', monospace",
          color: "#6B6358",
          fontSize: "13px",
          border: "1px solid #E0D9CC",
        }}
      >
        NO ROWS RETURNED
      </div>
    );
  }

  return (
    <div>
      {/* Meta row */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "12px",
        }}
      >
        <span
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#6B6358",
          }}
        >
          {rowCount} {rowCount === 1 ? "ROW" : "ROWS"} RETURNED IN {executionTimeMs}ms
        </span>
        <button className="btn-outline" onClick={handleExportCSV}>
          EXPORT CSV
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto", border: "1px solid #D4CDB8" }}>
        <table className="newspaper-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  onClick={() => handleSort(col)}
                  title={`Sort by ${col}`}
                >
                  {col}
                  {sortCol === col && (
                    <span style={{ marginLeft: "6px", color: "#C84B31" }}>
                      {sortDir === "asc" ? "▲" : "▼"}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, rowIdx) => (
              <motion.tr
                key={rowIdx}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: rowIdx * 0.03, duration: 0.12 }}
              >
                {columns.map((col) => (
                  <td key={col} title={String(row[col] ?? "")}>
                    {formatValue(row[col])}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
