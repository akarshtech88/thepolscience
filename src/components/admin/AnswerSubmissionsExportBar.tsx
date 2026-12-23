"use client";

import React from "react";

export function AnswerSubmissionsExportBar() {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        marginBottom: "16px",
        padding: "12px 16px",
        borderRadius: "8px",
        border: "1px solid var(--theme-elevation-150)",
        background: "var(--theme-elevation-50)",
      }}
    >
      <div style={{ fontSize: "13px", color: "var(--theme-elevation-700)" }}>
        <strong>Student Evaluation Reports:</strong> Export actual scores,
        weak points (gaps), and improvement tips as CSV for Excel.
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        <a
          href="/api/admin/submissions/export"
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "6px 12px",
            borderRadius: "6px",
            fontSize: "12px",
            fontWeight: 600,
            textDecoration: "none",
            background: "var(--theme-elevation-800)",
            color: "var(--theme-elevation-50)",
          }}
        >
          Export All Evaluations CSV
        </a>
        <a
          href="/api/admin/submissions/export?manualReviewOnly=true"
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "6px 12px",
            borderRadius: "6px",
            fontSize: "12px",
            fontWeight: 600,
            textDecoration: "none",
            border: "1px solid var(--theme-elevation-300)",
            background: "var(--theme-bg)",
            color: "var(--theme-text)",
          }}
        >
          Export Manual Review CSV
        </a>
      </div>
    </div>
  );
}
