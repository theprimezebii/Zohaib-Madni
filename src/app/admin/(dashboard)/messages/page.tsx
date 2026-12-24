"use client";

import { useEffect, useState } from "react";
import { Mail, MailOpen, Trash2, CheckCheck } from "lucide-react";
import { useAdminUI } from "@/components/admin/AdminUIProvider";

interface MsgItem {
  _id: string;
  name: string;
  email: string;
  subject: string;
  body?: string;
  message?: string;
  topic?: string;
  read: boolean;
  createdAt?: string;
}

export default function AdminMessagesPage() {
  const { toast, confirm } = useAdminUI();
  const [items, setItems] = useState<MsgItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/contact", { cache: "no-store" });
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleRead(m: MsgItem) {
    try {
      const res = await fetch(`/api/contact/${m._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: !m.read }),
      });
      if (!res.ok) throw new Error();
      toast(!m.read ? "Message marked as read." : "Message marked as unread.", "info");
      load();
    } catch {
      toast("Failed to update message status.", "error");
    }
  }

  async function handleDelete(m: MsgItem) {
    const ok = await confirm({
      title: "Delete Message?",
      description: `This will permanently delete "${m.subject || "Portfolio Inquiry"}" from ${m.name}. This action cannot be undone.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/contact/${m._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast("Message deleted permanently.", "success");
      load();
    } catch {
      toast("Failed to delete message.", "error");
    }
  }

  const unread = items.filter((i) => !i.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff4d00]">
            CMS // Inbox
          </p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
            <Mail className="h-6 w-6 text-[#ff4d00]" />
            Messages
          </h1>
        </div>
        <span className="border-2 border-[#0f172a] bg-white px-3 py-1 font-mono text-xs font-bold uppercase text-[#0f172a] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200">
          {unread} Unread / {items.length} Total
        </span>
      </div>

      {loading ? (
        <p className="font-mono text-xs uppercase text-slate-500 dark:text-slate-400">
          Loading inbox...
        </p>
      ) : items.length === 0 ? (
        <div className="border-2 border-[#0f172a] bg-white p-8 text-center font-mono text-xs uppercase text-slate-500 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-400">
          No messages yet.
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((m) => (
            <div
              key={m._id}
              className={`space-y-3 border-2 p-5 ${
                m.read
                  ? "border-slate-300 bg-white dark:border-slate-800 dark:bg-[#111827]/70"
                  : "border-[#ff4d00] bg-white shadow-[4px_4px_0_#ff4d00] dark:bg-[#111827]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase text-[#ff4d00]">
                    {m.read ? "READ" : "NEW"}
                    {m.topic ? ` · ${m.topic}` : ""}
                    {m.createdAt ? ` · ${new Date(m.createdAt).toLocaleString()}` : ""}
                  </p>
                  <h2 className="text-base font-black text-[#0f172a] dark:text-white">
                    {m.subject || "Portfolio Inquiry"}
                  </h2>
                  <p className="font-mono text-xs text-slate-600 dark:text-slate-300">
                    {m.name} &lt;{m.email}&gt;
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(m)}
                    className="inline-flex items-center gap-1 border border-slate-300 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase text-slate-700 hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:text-slate-200"
                  >
                    {m.read ? (
                      <MailOpen className="h-3.5 w-3.5" />
                    ) : (
                      <CheckCheck className="h-3.5 w-3.5" />
                    )}
                    {m.read ? "Mark Unread" : "Mark Read"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m)}
                    className="border border-slate-300 p-1.5 text-red-500 hover:border-red-500 hover:bg-red-500/10 dark:border-slate-700"
                    aria-label="Delete message"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="whitespace-pre-wrap border-t border-slate-200 pt-3 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-200">
                {m.body || m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
