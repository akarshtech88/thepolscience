import React from "react";

export function AdminLogo() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "4px 0",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/shashank-avatar.png"
        alt="THE POLSCIENCE"
        width={48}
        height={48}
        style={{
          width: "48px",
          height: "48px",
          borderRadius: "9999px",
          objectFit: "cover",
          border: "2px solid #E2E8F0",
          backgroundColor: "#EFF6FF",
          flexShrink: 0,
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
        <span
          style={{
            fontSize: "17px",
            fontWeight: 700,
            letterSpacing: "0.09em",
            textTransform: "uppercase",
            color: "var(--theme-text, #0F2A56)",
          }}
        >
          THE POLSCIENCE
        </span>
        <span
          style={{
            fontSize: "12px",
            fontWeight: 500,
            opacity: 0.72,
            marginTop: "2px",
          }}
        >
          From the Desk of Shashank Tyagi
        </span>
      </div>
    </div>
  );
}
