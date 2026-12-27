"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, User, X, Send, Sparkles, Loader2, CornerDownLeft } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "Who is Zohaib?",
  "Tell me about GuardLoop",
  "What is his tech stack?",
  "How can I hire him?",
];

function renderInline(text: string) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isInternal = href.startsWith("/");
      if (isInternal) {
        return (
          <Link
            key={idx}
            href={href}
            className="font-bold text-[var(--zolf-accent)] underline decoration-[var(--zolf-accent)]/40 underline-offset-2 transition hover:decoration-[var(--zolf-accent)]"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[var(--zolf-accent)] underline decoration-[var(--zolf-accent)]/40 underline-offset-2 transition hover:decoration-[var(--zolf-accent)]"
        >
          {label}
        </a>
      );
    }

    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (boldMatch) {
      return (
        <strong key={idx} className="font-black text-[#0f172a] dark:text-white">
          {boldMatch[1]}
        </strong>
      );
    }

    const codeMatch = part.match(/^`([^`]+)`$/);
    if (codeMatch) {
      return (
        <code
          key={idx}
          className="rounded-sm border border-[#0f172a]/15 bg-slate-200/70 px-1 py-0.5 font-mono text-[10px] font-bold text-[#0f172a] dark:border-slate-600 dark:bg-slate-800 dark:text-[#ff9c70]"
        >
          {codeMatch[1]}
        </code>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

function renderMessageContent(text: string) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`${keyPrefix}-ul`} className="my-1.5 space-y-1 pl-3.5">
        {listItems.map((item, i) => (
          <li
            key={i}
            className="relative pl-1.5 text-[11.5px] leading-relaxed before:absolute before:-left-2.5 before:top-2 before:h-1 before:w-1 before:bg-[var(--zolf-accent)]"
          >
            {renderInline(item)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }
    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
    } else {
      flushList(`p-${idx}`);
      blocks.push(
        <p key={`p-${idx}`} className="text-[11.5px] leading-relaxed">
          {renderInline(line)}
        </p>
      );
    }
  });
  flushList("end");

  return <div className="space-y-1.5">{blocks}</div>;
}

export function NexusAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Welcome to **ZOLF // NEXUS**. Ask me about Zohaib's projects, cybersecurity work, internships, or jump straight to [Contact](/contact).",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, open, loading]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape" && open) setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: Message[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.reply) {
        throw new Error(data?.error || "Request failed");
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Signal dropped. Please try again or reach out via [Contact](/contact).",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-[160] flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="mb-3 flex h-[480px] w-[360px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden border-2 border-[#0f172a] bg-white shadow-[7px_7px_0_#0f172a] dark:border-slate-700 dark:bg-[#0b1120] dark:shadow-[7px_7px_0_var(--zolf-accent)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-[#0f172a] bg-[#0f172a] px-4 py-3 text-white dark:border-slate-700">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-7 w-7 items-center justify-center border border-[var(--zolf-accent)] bg-[var(--zolf-accent)]/15 text-[var(--zolf-accent)]">
                  <Bot className="h-4 w-4" />
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-[#0f172a] bg-emerald-400" />
                </span>
                <div className="leading-none">
                  <p className="font-mono text-[11px] font-black uppercase tracking-[0.18em]">
                    NEXUS // AI
                  </p>
                  <p className="mt-1 font-mono text-[9px] font-bold uppercase tracking-widest text-slate-400">
                    PORTFOLIO GUIDE · CTRL+J
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="border border-slate-700 p-1.5 text-slate-300 transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3.5 overflow-y-auto bg-slate-50/70 p-4 dark:bg-[#090e1a]"
            >
              {messages.map((msg, i) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={i}
                    className={`flex items-start gap-2 ${
                      isUser ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border ${
                        isUser
                          ? "border-[var(--zolf-accent)] bg-[var(--zolf-accent)] text-white"
                          : "border-[#0f172a] bg-white text-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827]"
                      }`}
                    >
                      {isUser ? (
                        <User className="h-3 w-3" />
                      ) : (
                        <Bot className="h-3 w-3" />
                      )}
                    </span>

                    <div
                      className={`max-w-[82%] border-2 px-3 py-2.5 shadow-[3px_3px_0_rgba(15,23,42,0.08)] ${
                        isUser
                          ? "border-[#0f172a] bg-[var(--zolf-accent)] text-[11.5px] font-medium leading-relaxed text-white dark:border-[var(--zolf-accent)]"
                          : "border-[#0f172a] bg-white text-[#0f172a] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200"
                      }`}
                    >
                      {isUser ? msg.content : renderMessageContent(msg.content)}
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border border-[#0f172a] bg-white text-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827]">
                    <Bot className="h-3 w-3" />
                  </span>
                  <div className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-400">
                    <Loader2 className="h-3 w-3 animate-spin text-[var(--zolf-accent)]" />
                    Processing...
                  </div>
                </div>
              )}

              {messages.length === 1 && !loading && (
                <div className="space-y-1.5 pt-1 pl-8">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-400">
                    Quick Queries
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="border-2 border-[#0f172a]/20 bg-white px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-wider text-[#0f172a] transition hover:border-[var(--zolf-accent)] hover:bg-[var(--zolf-accent)] hover:text-white dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-[var(--zolf-accent)] dark:hover:bg-[var(--zolf-accent)]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 border-t-2 border-[#0f172a] bg-white p-2.5 dark:border-slate-700 dark:bg-[#111827]"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask anything..."
                  className="w-full border-2 border-[#0f172a] bg-slate-50 py-2 pl-3 pr-7 font-mono text-xs text-[#0f172a] outline-none transition focus:border-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white dark:focus:border-[var(--zolf-accent)]"
                />
                <CornerDownLeft className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
              </div>
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#0f172a] bg-[var(--zolf-accent)] text-white transition hover:bg-[var(--zolf-accent-hover)] disabled:opacity-40 dark:border-[var(--zolf-accent)]"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-right Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close AI Assistant" : "Open AI Assistant"}
        className="group inline-flex items-center gap-2 border-2 border-[#0f172a] bg-[#0f172a] px-4 py-2.5 font-mono text-[10px] font-black uppercase tracking-widest text-white shadow-[4px_4px_0_var(--zolf-accent)] transition hover:-translate-y-0.5 hover:border-[var(--zolf-accent)] hover:bg-[var(--zolf-accent)] hover:shadow-[4px_4px_0_#0f172a] dark:border-[var(--zolf-accent)] dark:bg-[#111827] dark:hover:bg-[var(--zolf-accent)]"
      >
        {open ? (
          <>
            <X className="h-4 w-4" />
            <span>Close</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-[var(--zolf-accent)] transition group-hover:text-white" />
            <span>Ask AI</span>
          </>
        )}
      </button>
    </div>
  );
}


