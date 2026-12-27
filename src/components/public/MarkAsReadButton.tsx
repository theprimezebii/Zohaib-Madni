"use client";

import { useState } from "react";
import { Check, BookOpenCheck } from "lucide-react";

export function MarkAsReadButton({
  slug,
  path,
}: {
  slug: string;
  path: string;
}) {
  const [marked, setMarked] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleMarkRead = async () => {
    if (marked || loading) return;
    setLoading(true);
    try {
      await fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: "BLOG_READ",
          targetKey: slug.trim().toLowerCase(),
          path,
        }),
        keepalive: true,
      });
      setMarked(true);
    } catch {
      // ignore network error
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-slate-200 pt-6 dark:border-slate-700">
      <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
        {marked ? "DISPATCH LOGGED AS READ" : "FINISHED READING THIS BRIEFING?"}
      </div>

      <button
        type="button"
        onClick={handleMarkRead}
        disabled={marked || loading}
        className={`inline-flex items-center gap-2 border-2 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest transition ${
          marked
            ? "cursor-default border-[var(--zolf-accent)] bg-[var(--zolf-accent)] text-white"
            : "border-[#0f172a] bg-white text-[#0f172a] hover:border-[var(--zolf-accent)] hover:bg-[var(--zolf-accent)] hover:text-white dark:border-slate-600 dark:bg-[#0b1120] dark:text-slate-100"
        }`}
      >
        {marked ? (
          <>
            <Check className="h-3.5 w-3.5" />
            Marked as Read
          </>
        ) : (
          <>
            <BookOpenCheck className="h-3.5 w-3.5" />
            {loading ? "Logging..." : "Mark as Read"}
          </>
        )}
      </button>
    </div>
  );
}