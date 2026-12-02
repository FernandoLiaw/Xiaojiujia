"use client";
import { useState } from "react";

export default function RefreshButton({ onRefresh, style }) {
  const [spin, setSpin] = useState(false);
  async function click() {
    setSpin(true);
    try { await onRefresh(); } finally { setTimeout(() => setSpin(false), 500); }
  }
  return (
    <button type="button" className="refreshbtn" onClick={click} title="Refresh" aria-label="Refresh" style={style}>
      <svg className={spin ? "spin" : ""} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" />
      </svg>
    </button>
  );
}
