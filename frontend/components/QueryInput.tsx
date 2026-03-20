"use client";

import { useRef, useEffect, useState } from "react";

interface QueryInputProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  error?: string | null;
}

export default function QueryInput({
  value, onChange, onSubmit, isLoading, error,
}: QueryInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        onSubmit();
      }
    };
    el.addEventListener("keydown", handler);
    return () => el.removeEventListener("keydown", handler);
  }, [onSubmit]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.max(80, el.scrollHeight) + "px";
  }, [value]);

  return (
    <div>
      {/* Label row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <label
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "#6B6358",
          }}
        >
          YOUR QUESTION
        </label>
        {/* Shortcut badge — glows when focused */}
        <span
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "10px",
            letterSpacing: "0.05em",
            padding: "2px 7px",
            border: `1px solid ${focused ? "#1A1A1A" : "#D4CDB8"}`,
            color: focused ? "#1A1A1A" : "#D4CDB8",
            transition: "border-color 0.15s, color 0.15s",
          }}
        >
          ⌘ + ↵
        </span>
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        className="query-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="e.g. Show me all users who signed up last month..."
        disabled={isLoading}
        rows={3}
        style={{
          borderBottomColor: error ? "#C84B31" : focused ? "#C84B31" : undefined,
          fontSize: "15px",
          lineHeight: "1.6",
          paddingBottom: "10px",
          minHeight: "80px",
          opacity: isLoading ? 0.6 : 1,
          transition: "border-color 0.15s",
        }}
      />

      {/* Error */}
      {error && (
        <div
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "12px",
            color: "#C84B31",
            marginTop: "8px",
            borderLeft: "3px solid #C84B31",
            paddingLeft: "10px",
            lineHeight: 1.5,
          }}
        >
          {error}
        </div>
      )}

      {/* Submit button */}
      <button
        className="btn-solid"
        onClick={onSubmit}
        disabled={isLoading || !value.trim()}
        style={{
          width: "100%",
          marginTop: "16px",
          opacity: !value.trim() ? 0.4 : 1,
          cursor: !value.trim() ? "not-allowed" : "pointer",
        }}
      >
        {isLoading ? "RUNNING..." : "RUN QUERY →"}
      </button>
    </div>
  );
}
