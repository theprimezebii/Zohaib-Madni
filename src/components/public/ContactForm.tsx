"use client";

import { useState, type FormEvent } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject: subject || "Portfolio Inquiry", body }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          data.error?.fieldErrors
            ? "Please fill all required fields properly."
            : "Failed to send message."
        );
      }
      setStatus("sent");
      setName("");
      setEmail("");
      setSubject("");
      setBody("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bp-card space-y-5 p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#0f172a]">
            Name
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0f172a] placeholder-slate-400 outline-none transition focus:border-[#0f172a] focus:bg-white"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#0f172a]">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0f172a] placeholder-slate-400 outline-none transition focus:border-[#0f172a] focus:bg-white"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#0f172a]">
          Subject
        </label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Security role, project collaboration, or inquiry"
          className="w-full border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0f172a] placeholder-slate-400 outline-none transition focus:border-[#0f172a] focus:bg-white"
        />
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#0f172a]">
          Message
        </label>
        <textarea
          required
          minLength={10}
          rows={5}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tell me about the opportunity or project..."
          className="w-full border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0f172a] placeholder-slate-400 outline-none transition focus:border-[#0f172a] focus:bg-white"
        />
      </div>

      {status === "sent" && (
        <div className="flex items-center gap-2 border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Message received. I will respond shortly.
        </div>
      )}

      {status === "error" && (
        <div className="flex items-center gap-2 border border-red-600/30 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="bp-btn-primary inline-flex w-full items-center justify-center gap-2 px-6 py-3 font-mono text-xs font-bold uppercase tracking-widest disabled:opacity-60 sm:w-auto"
      >
        <Send className="h-4 w-4" />
        {status === "sending" ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}