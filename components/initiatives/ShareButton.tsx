"use client";

import { useState } from "react";

export function ShareButton() {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus("Link copied");
    } catch {
      setStatus("Copy the address from your browser bar");
    }
  }

  return (
    <div className="row">
      <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>
        Copy link to share
      </button>
      <span role="status" className="small muted">
        {status}
      </span>
    </div>
  );
}
