"use client";

import { SchemaTable } from "@/lib/api";

interface SchemaCardProps {
  table: SchemaTable;
}

export default function SchemaCard({ table }: SchemaCardProps) {
  return (
    <div
      style={{
        border: "1px solid #D4CDB8",
        background: "#FFFFFF",
        marginBottom: "24px",
      }}
    >
      {/* Table header */}
      <div
        style={{
          background: "#1A1A1A",
          color: "#F5F0E8",
          padding: "12px 16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "14px",
              fontWeight: 600,
              letterSpacing: "0.05em",
            }}
          >
            {table.table}
          </span>
          <span
            style={{
              marginLeft: "12px",
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: "12px",
              color: "#9A8F82",
              fontStyle: "italic",
            }}
          >
            {table.description}
          </span>
        </div>
        {table.row_count !== null && (
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "11px",
              color: "#9A8F82",
              letterSpacing: "0.05em",
            }}
          >
            {table.row_count?.toLocaleString()} ROWS
          </span>
        )}
      </div>

      {/* Columns table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #E0D9CC", background: "#FAFAF7" }}>
              <th
                style={{
                  padding: "8px 16px",
                  textAlign: "left",
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#6B6358",
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                }}
              >
                COLUMN
              </th>
              <th
                style={{
                  padding: "8px 16px",
                  textAlign: "left",
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#6B6358",
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                }}
              >
                TYPE
              </th>
              <th
                style={{
                  padding: "8px 16px",
                  textAlign: "left",
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#6B6358",
                  fontWeight: 500,
                }}
              >
                NOTES
              </th>
            </tr>
          </thead>
          <tbody>
            {table.columns.map((col, idx) => (
              <tr
                key={col.name}
                style={{
                  background: idx % 2 === 0 ? "#FFFFFF" : "#FAFAF7",
                  borderBottom: "1px solid #E0D9CC",
                }}
              >
                <td
                  style={{
                    padding: "8px 16px",
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: "12px",
                    color: col.notes.includes("Primary key") ? "#C84B31" : "#1A1A1A",
                    fontWeight: col.notes.includes("Primary key") ? 500 : 400,
                    whiteSpace: "nowrap",
                  }}
                >
                  {col.name}
                </td>
                <td
                  style={{
                    padding: "8px 16px",
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: "12px",
                    color: "#6B6358",
                    whiteSpace: "nowrap",
                  }}
                >
                  {col.type}
                </td>
                <td
                  style={{
                    padding: "8px 16px",
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    fontSize: "12px",
                    color: col.notes.includes("FK") ? "#2D6A4F" : "#6B6358",
                    fontStyle: col.notes.includes("FK") ? "italic" : "normal",
                  }}
                >
                  {col.notes}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Foreign keys */}
      {table.foreign_keys.length > 0 && (
        <div
          style={{
            padding: "10px 16px",
            background: "#FAFAF7",
            borderTop: "1px solid #E0D9CC",
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "10px",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "#6B6358",
              alignSelf: "center",
            }}
          >
            FK:
          </span>
          {table.foreign_keys.map((fk) => (
            <span
              key={fk}
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "11px",
                color: "#2D6A4F",
                border: "1px solid #D4CDB8",
                padding: "2px 8px",
              }}
            >
              {fk}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
