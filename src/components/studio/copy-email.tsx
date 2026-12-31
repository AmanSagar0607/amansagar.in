"use client";

import { useEffect, useState } from "react";
import { copyWithFeedback } from "@/lib/copy-with-feedback";

export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2000);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <>
      <button type="button" aria-label={`Copy email address ${email}`} onClick={async () => {
        try { await copyWithFeedback(email); setStatus("copied"); } catch { setStatus("copy failed"); }
      }} className="studio-email">{email}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg></button>
      <span role="status" className="studio-hand">{status}</span>
    </>
  );
}
