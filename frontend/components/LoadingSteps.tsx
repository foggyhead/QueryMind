"use client";

import { useEffect, useState } from "react";

type Step = "reading" | "generating" | "executing" | "done";

interface LoadingStepsProps {
  currentStep: Step;
}

export default function LoadingSteps({ currentStep }: LoadingStepsProps) {
  const [dots, setDots] = useState("");

  useEffect(() => {
    if (currentStep === "done") return;
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 400);
    return () => clearInterval(interval);
  }, [currentStep]);

  const steps = [
    {
      id: "reading",
      label: "READING QUESTION",
      num: "01",
      done: currentStep === "generating" || currentStep === "executing" || currentStep === "done",
      current: currentStep === "reading",
    },
    {
      id: "generating",
      label: "GENERATING SQL",
      num: "02",
      done: currentStep === "executing" || currentStep === "done",
      current: currentStep === "generating",
    },
    {
      id: "executing",
      label: "EXECUTING QUERY",
      num: "03",
      done: currentStep === "done",
      current: currentStep === "executing",
    },
  ];

  return (
    <div
      style={{
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: "13px",
        padding: "32px",
        borderLeft: "2px solid #1A1A1A",
      }}
    >
      <div
        style={{
          fontSize: "10px",
          letterSpacing: "0.1em",
          color: "#6B6358",
          marginBottom: "20px",
          textTransform: "uppercase",
        }}
      >
        PROCESSING
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {steps.map((step) => (
          <div
            key={step.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              color: step.done ? "#6B6358" : step.current ? "#1A1A1A" : "#D4CDB8",
              textDecoration: step.done ? "line-through" : "none",
            }}
          >
            <span style={{ color: "#6B6358", minWidth: "24px" }}>{step.num}</span>
            <span style={{ fontWeight: step.current ? 500 : 400 }}>
              {step.label}
              {step.current && (
                <span className="cursor-blink" style={{ color: "#C84B31" }}>
                  {dots}▋
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
