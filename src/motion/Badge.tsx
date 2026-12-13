import React from "react";

export const Badge: React.FC<{label: string; lib: string}> = ({label, lib}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        top: 44,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        fontFamily:
          "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
      }}
    >
      <div
        style={{
          fontSize: 15,
          letterSpacing: 6,
          textTransform: "uppercase",
          color: "#67e8f9",
          opacity: 0.9,
        }}
      >
        JARVIS MotionKit
      </div>
      <div style={{fontSize: 40, fontWeight: 800, color: "#f8fafc", lineHeight: 1}}>
        {label}
      </div>
      <div style={{fontSize: 18, color: "#94a3b8", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"}}>
        {lib}
      </div>
    </div>
  );
};
