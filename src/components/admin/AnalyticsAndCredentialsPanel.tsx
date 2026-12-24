"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Activity, BookOpen, Globe, KeyRound, Users } from "lucide-react";

interface PageViewRow {
  path: string;
  views: number;
}

interface BlogReadRow {
  slug: string;
  title: string;
  category: string;
  published: boolean;
  reads: number;
}

interface SummaryResponse {
  totalUniqueVisits: number;
  totalPageViews: number;
  totalBlogReads: number;
  perPage: PageViewRow[];
  perBlog: BlogReadRow[];
}

export function AnalyticsAndCredentialsPanel() {
  const [summary, setSummary] = useState<SummaryResponse>({
    totalUniqueVisits: 0,
    totalPageViews: 0,
    totalBlogReads: 0,
    perPage: [],
    perBlog: [],
  });
  const [loadingStats, setLoadingStats] = useState(true);

  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingCreds, setSavingCreds] = useState(false);
  const [credMsg, setCredMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/analytics/summary", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: SummaryResponse | null) => {
        if (data) setSummary(data);
      })
      .finally(() => setLoadingStats(false));
  }, []);

  async function handleCredSubmit(e: FormEvent) {
    e.preventDefault();
    setSavingCreds(true);
    setCredMsg(null);
    try {
      const res = await fetch("/api/auth/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCredMsg({ type: "err", text: data?.error || "Update failed." });
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setCredMsg({ type: "ok", text: `Updated login email to ${data.email} and rotated password.` });
      }
    } catch {
      setCredMsg({ type: "err", text: "Network error while saving credentials." });
    } finally {
      setSavingCreds(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border-2 border-[#0f172a] bg-white p-4 dark:border-slate-700 dark:bg-[#111827]">
          <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <span>Unique Devices</span>
            <Users className="h-4 w-4 text-[#ff4d00]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-black text-[#0f172a] dark:text-white">
            {loadingStats ? "..." : summary.totalUniqueVisits}
          </p>
        </div>

        <div className="border-2 border-[#0f172a] bg-white p-4 dark:border-slate-700 dark:bg-[#111827]">
          <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <span>Total Page Views</span>
            <Globe className="h-4 w-4 text-[#ff4d00]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-black text-[#0f172a] dark:text-white">
            {loadingStats ? "..." : summary.totalPageViews}
          </p>
        </div>

        <div className="border-2 border-[#0f172a] bg-white p-4 dark:border-slate-700 dark:bg-[#111827]">
          <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <span>Total Blog Reads</span>
            <BookOpen className="h-4 w-4 text-[#ff4d00]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-black text-[#0f172a] dark:text-white">
            {loadingStats ? "..." : summary.totalBlogReads}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827]">
          <div className="flex items-center gap-2 border-b-2 border-[#0f172a] px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest dark:border-slate-700">
            <Activity className="h-4 w-4 text-[#ff4d00]" />
            <span>Views Per Page</span>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {summary.perPage.length === 0 ? (
              <div className="p-4 font-mono text-xs text-slate-500">No page views recorded yet.</div>
            ) : (
              summary.perPage.map((row) => (
                <div key={row.path} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <span className="truncate font-mono text-xs font-bold text-[#0f172a] dark:text-white">
                    {row.path}
                  </span>
                  <span className="shrink-0 border border-[#0f172a] px-2.5 py-1 font-mono text-xs font-bold text-[#ff4d00] dark:border-slate-600">
                    {row.views} VIEWS
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827]">
          <div className="flex items-center gap-2 border-b-2 border-[#0f172a] px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest dark:border-slate-700">
            <BookOpen className="h-4 w-4 text-[#ff4d00]" />
            <span>Reads Per Blog</span>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {summary.perBlog.length === 0 ? (
              <div className="p-4 font-mono text-xs text-slate-500">No blog reads recorded yet.</div>
            ) : (
              summary.perBlog.map((row) => (
                <div key={row.slug} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#0f172a] dark:text-white">{row.title}</p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      {row.category} · /blog/{row.slug}
                    </p>
                  </div>
                  <span className="shrink-0 border border-[#0f172a] px-2.5 py-1 font-mono text-xs font-bold text-[#ff4d00] dark:border-slate-600">
                    {row.reads} READS
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleCredSubmit}
        className="space-y-4 border-2 border-[#0f172a] bg-white p-5 dark:border-slate-700 dark:bg-[#111827]"
      >
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#0f172a] dark:text-white">
          <KeyRound className="h-4 w-4 text-[#ff4d00]" />
          <span>Edit Admin Login Email &amp; Password</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="New admin email"
            required
            className="border-2 border-[#0f172a] bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            required
            className="border-2 border-[#0f172a] bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (8+ chars)"
            minLength={8}
            required
            className="border-2 border-[#0f172a] bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        {credMsg && (
          <p
            className={`font-mono text-xs font-bold ${
              credMsg.type === "ok" ? "text-emerald-600" : "text-rose-500"
            }`}
          >
            {credMsg.text}
          </p>
        )}

        <button
          type="submit"
          disabled={savingCreds}
          className="border-2 border-[#0f172a] bg-[#ff4d00] px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#0f172a] disabled:opacity-60"
        >
          {savingCreds ? "Saving..." : "Update Credentials"}
        </button>
      </form>
    </div>
  );
}