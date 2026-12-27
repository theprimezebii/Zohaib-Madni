"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Terminal, CornerDownLeft, Loader2 } from "lucide-react";

interface Line {
  type: "cmd" | "out" | "ai" | "err";
  text: string;
}

const DAILY_TOKEN_BUDGET = 2500;
const MAX_INPUT_CHARS = 180;
const STORAGE_KEY = "zolf_terminal_budget_v1";

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function readBudget(): { day: string; used: number } {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { day: today, used: 0 };
    const parsed = JSON.parse(raw);
    if (parsed?.day !== today) return { day: today, used: 0 };
    return { day: today, used: Number(parsed.used) || 0 };
  } catch {
    return { day: today, used: 0 };
  }
}

function addBudgetTokens(tokens: number): number {
  const current = readBudget();
  const nextUsed = current.used + Math.max(1, tokens);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ day: current.day, used: nextUsed }));
  } catch {
    // ignore storage errors
  }
  return nextUsed;
}

const INITIAL_LINES: Line[] = [
  { type: "out", text: "ZOLF // NEXUS Console â€” Low-Token Mode (Groq -> Gemini Failover)" },
  { type: "out", text: "Type `help` (0 tokens) or ask a short question (capped per device/day)." },
];

const BUILTIN_COMMANDS: Record<string, string> = {
  help: "Commands: whoami, projects, about, blog, gallery, contact, clear. Short questions use AI.",
  whoami: "Zohaib Madni (ZOLF) â€” Security & Full-Stack. See [About](/about).",
  projects: "Builds at [Projects](/projects) â€” GuardLoop, CyberSaathi, EZO.",
  about: "Dossier & certs: [About](/about).",
  blog: "Notes: [Briefings](/blog).",
  gallery: "Shots: [Gallery](/gallery).",
  contact: "Reach out: [Contact](/contact).",
};

function renderWithLinks(text: string) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!match) return <span key={i}>{part}</span>;
    const [, label, href] = match;
    if (href.startsWith("/")) {
      return (
        <Link
          key={i}
          href={href}
          className="font-bold text-[var(--zolf-accent)] underline decoration-[var(--zolf-accent)]/60 underline-offset-2 hover:text-white"
        >
          {label}
        </Link>
      );
    }
    return (
      <a
        key={i}
        href={href}
        target="_blank"
        rel="noreferrer"
        className="font-bold text-[var(--zolf-accent)] underline decoration-[var(--zolf-accent)]/60 underline-offset-2 hover:text-white"
      >
        {label}
      </a>
    );
  });
}

export function HeroTerminal() {
  const [lines, setLines] = useState<Line[]>(INITIAL_LINES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [usedTokens, setUsedTokens] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastCallRef = useRef<number>(0);

  useEffect(() => {
    setUsedTokens(readBudget().used);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, loading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const raw = input.trim().slice(0, MAX_INPUT_CHARS);
    if (!raw || loading) return;

    setInput("");
    const cmd = raw.toLowerCase();

    if (cmd === "clear") {
      setLines(INITIAL_LINES);
      return;
    }

    setLines((prev) => [...prev, { type: "cmd", text: raw }]);

    if (BUILTIN_COMMANDS[cmd]) {
      setLines((prev) => [...prev, { type: "out", text: BUILTIN_COMMANDS[cmd] }]);
      return;
    }

    const currentBudget = readBudget();
    if (currentBudget.used >= DAILY_TOKEN_BUDGET) {
      setLines((prev) => [
        ...prev,
        {
          type: "err",
          text: `Device daily token cap (${DAILY_TOKEN_BUDGET}) reached. Use \`help\` or visit [Projects](/projects).`,
        },
      ]);
      return;
    }

    const now = Date.now();
    if (now - lastCallRef.current < 1500) {
      setLines((prev) => [...prev, { type: "err", text: "Cooldown: wait 1.5s between AI queries." }]);
      return;
    }
    lastCallRef.current = now;

    setLoading(true);
    try {
      const res = await fetch("/api/terminal-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: raw }),
      });
      const data = await res.json();
      const reply = String(data.reply || "No reply. Try `help`.");
      const estTokens = Math.ceil((raw.length + reply.length) / 4) + 140;
      setUsedTokens(addBudgetTokens(estTokens));
      setLines((prev) => [...prev, { type: "ai", text: reply }]);
    } catch {
      setLines((prev) => [
        ...prev,
        { type: "err", text: "Uplink error. Try `help` or [Contact](/contact)." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const remaining = Math.max(0, DAILY_TOKEN_BUDGET - usedTokens);

  return (
    <div className="flex flex-col bg-[#0b1120] font-mono text-xs text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-700 bg-slate-950 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span className="inline-flex items-center gap-2 text-white">
          <Terminal className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
          zolf@nexus:~$
        </span>
        <span className="text-emerald-400">â— {remaining} TOK LEFT</span>
      </div>

      <div ref={scrollRef} className="h-64 space-y-2.5 overflow-y-auto p-4 leading-relaxed">
        {lines.map((line, idx) => (
          <div key={idx} className="whitespace-pre-wrap break-words">
            {line.type === "cmd" && (
              <p className="text-white">
                <span className="mr-2 font-bold text-[var(--zolf-accent)]">$</span>
                {line.text}
              </p>
            )}
            {line.type === "out" && <p className="text-slate-300">{renderWithLinks(line.text)}</p>}
            {line.type === "ai" && (
              <div className="border-l-2 border-[var(--zolf-accent)] pl-3 text-slate-100">
                <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-widest text-[var(--zolf-accent)]">
                  AI // REPLY
                </span>
                {renderWithLinks(line.text)}
              </div>
            )}
            {line.type === "err" && <p className="text-red-400">{renderWithLinks(line.text)}</p>}
          </div>
        ))}

        {loading && (
          <div className="inline-flex items-center gap-2 text-[11px] text-[var(--zolf-accent)]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Routing query...</span>
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-slate-700 bg-slate-950 px-4 py-2.5"
      >
        <span className="font-bold text-[var(--zolf-accent)]">$</span>
        <input
          type="text"
          value={input}
          maxLength={MAX_INPUT_CHARS}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Short question or `help`..."
          className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1 border border-slate-600 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-200 transition hover:border-[var(--zolf-accent)] hover:bg-[var(--zolf-accent)] hover:text-white disabled:opacity-40"
        >
          <CornerDownLeft className="h-3 w-3" />
          Run
        </button>
      </form>
    </div>
  );
}
