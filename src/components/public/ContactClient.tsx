"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Mail,
  Copy,
  Check,
  Send,
  ArrowUpRight,
  MapPin,
  Clock,
  Terminal,
  ChevronDown,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const TOPICS = [
  "SOC / Cyber Role",
  "Project Collaboration",
  "Freelance / Audit",
  "General Inquiry",
] as const;

type Topic = (typeof TOPICS)[number];
type FieldErrors = {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
};

const DRAFT_KEY = "zolf_contact_draft_v1";
const NAME_MAX = 60;
const SUBJECT_MAX = 100;
const MESSAGE_MIN = 15;
const MESSAGE_MAX = 2000;

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const NAME_REGEX = /^[a-zA-Z\s'.-]{2,60}$/;

const DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gail.com": "gmail.com",
  "gail.co": "gmail.com",
  "gmil.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.om": "gmail.com",
  "outlok.com": "outlook.com",
  "outlook.co": "outlook.com",
  "hotmial.com": "hotmail.com",
  "hotmail.co": "hotmail.com",
  "yaho.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "iclod.com": "icloud.com",
};

interface ContactClientProps {
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  location: string;
}

export function ContactClient({
  email,
  githubUrl,
  linkedinUrl,
  location,
}: ContactClientProps) {
  const [topic, setTopic] = useState<Topic>("SOC / Cyber Role");
  const [topicOpen, setTopicOpen] = useState(false);

  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [receiptCopied, setReceiptCopied] = useState(false);
  const [status, setStatus] = useState<"IDLE" | "SENDING" | "SENT" | "ERROR">("IDLE");
  const [serverError, setServerError] = useState("");
  const [receiptId, setReceiptId] = useState("");
  const [pktTime, setPktTime] = useState("--:-- PKT");
  const [hydrated, setHydrated] = useState(false);

  const topicRef = useRef<HTMLDivElement>(null);

  // Restore saved draft from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.name) setName(d.name);
        if (d.senderEmail) setSenderEmail(d.senderEmail);
        if (d.subject) setSubject(d.subject);
        if (d.message) setMessage(d.message);
        if (TOPICS.includes(d.topic)) setTopic(d.topic);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  // Auto-save draft while typing
  useEffect(() => {
    if (!hydrated || status === "SENT") return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ topic, name, senderEmail, subject, message })
      );
    } catch {
      // ignore storage errors
    }
  }, [hydrated, status, topic, name, senderEmail, subject, message]);

  // Live PKT clock
  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date().toLocaleTimeString("en-GB", {
          timeZone: "Asia/Karachi",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
        setPktTime(`${now} PKT`);
      } catch {
        setPktTime("PKT (UTC+5)");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (topicRef.current && !topicRef.current.contains(e.target as Node)) {
        setTopicOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const emailSuggestion = useMemo(() => {
    const parts = senderEmail.trim().toLowerCase().split("@");
    if (parts.length !== 2) return null;
    const fix = DOMAIN_TYPOS[parts[1]];
    return fix ? `${parts[0]}@${fix}` : null;
  }, [senderEmail]);

  const errors: FieldErrors = useMemo(() => {
    const errs: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedSubject = subject.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName) {
      errs.name = "Name is required.";
    } else if (trimmedName.length < 2) {
      errs.name = "Enter at least 2 characters.";
    } else if (!NAME_REGEX.test(trimmedName)) {
      errs.name = "Use letters, spaces, hyphens, or apostrophes only.";
    }

    if (!trimmedEmail) {
      errs.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errs.email = "Enter a valid email (e.g., name@gmail.com).";
    } else if (emailSuggestion) {
      errs.email = `Possible typo in domain. Did you mean ${emailSuggestion}?`;
    }

    if (trimmedSubject.length > SUBJECT_MAX) {
      errs.subject = `Keep subject under ${SUBJECT_MAX} characters.`;
    }

    if (!trimmedMsg) {
      errs.message = "Message is required.";
    } else if (trimmedMsg.length < MESSAGE_MIN) {
      errs.message = `Write at least ${MESSAGE_MIN} characters (${MESSAGE_MIN - trimmedMsg.length} more needed).`;
    } else if (trimmedMsg.length > MESSAGE_MAX) {
      errs.message = `Message exceeds ${MESSAGE_MAX} character limit.`;
    }

    return errs;
  }, [name, senderEmail, subject, message, emailSuggestion]);

  const isFormValid =
    !errors.name && !errors.email && !errors.subject && !errors.message;

  const msgProgress = Math.min(100, (message.trim().length / MESSAGE_MIN) * 100);

  async function copyText(val: string, setter: (v: boolean) => void) {
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setter(true);
    setTimeout(() => setter(false), 1800);
  }

  function markTouched(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");

    if (honeypot.trim()) return;

    setTouched({ name: true, email: true, subject: true, message: true });

    if (!isFormValid) {
      const firstId = errors.name
        ? "contact-name"
        : errors.email
          ? "contact-email"
          : errors.subject
            ? "contact-subject"
            : "contact-message";
      document.getElementById(firstId)?.focus();
      return;
    }

    setStatus("SENDING");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: senderEmail.trim().toLowerCase(),
          subject: subject.trim() || `[${topic}] Inquiry from ${name.trim()}`,
          topic,
          message: message.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Dispatch failed. Use direct email on the left.");
      }

      setReceiptId(data?.receiptId || `MSG-${Date.now().toString(36).toUpperCase().slice(-6)}`);
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
      setStatus("SENT");
    } catch (err) {
      setStatus("ERROR");
      setServerError(
        err instanceof Error
          ? err.message
          : "Unable to send message right now. Please use direct email."
      );
    }
  }

  function resetForm() {
    setName("");
    setSenderEmail("");
    setSubject("");
    setMessage("");
    setTouched({});
    setServerError("");
    setReceiptId("");
    setStatus("IDLE");
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  }

  function inputClass(hasError: boolean) {
    return `w-full border px-3 py-2.5 font-mono text-xs text-[#0f172a] dark:text-white placeholder-slate-400 dark:text-white dark:placeholder-slate-500 outline-none transition ${
      hasError
        ? "border-[var(--zolf-accent)] bg-[var(--zolf-accent-soft)] focus:border-[var(--zolf-accent)]"
        : "border-slate-300 bg-slate-50 focus:border-[#0f172a] focus:bg-white dark:border-slate-700 dark:bg-[#0b1120] dark:focus:border-[var(--zolf-accent)] dark:focus:bg-[#0b1120]"
    }`;
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* Left: Direct Channels & Telemetry */}
{/* Right: Message Dispatch Form */}
      <section className="w-full">
        <div className="border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827] shadow-[8px_8px_0_var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827]">
          <div className="flex items-center justify-between border-b-2 border-[#0f172a] bg-[#0f172a] px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white">
            <span className="text-[var(--zolf-accent)]">TRANSMISSION // NEW INQUIRY</span>
            <span className="text-slate-400">DIRECT</span>
          </div>

          {status === "SENT" ? (
            <div className="space-y-5 p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-[#0f172a] bg-emerald-500 text-white">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 border border-slate-300 bg-slate-50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--zolf-accent)]">
                  <span>RECEIPT // {receiptId}</span>
                  <button
                    type="button"
                    onClick={() => copyText(receiptId, setReceiptCopied)}
                    className="text-[#0f172a] dark:text-white hover:text-[var(--zolf-accent)]"
                    aria-label="Copy receipt ID"
                  >
                    {receiptCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>
                <h2 className="text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
                  Transmission Saved
                </h2>
                <p className="mx-auto max-w-md text-sm text-slate-600">
                  Thanks, <span className="font-bold text-[#0f172a] dark:text-white">{name}</span>. Your message regarding{" "}
                  <span className="font-bold text-[#0f172a] dark:text-white">{topic}</span> has been received. I will reply to{" "}
                  <span className="font-mono text-xs text-[#0f172a] dark:text-white">{senderEmail}</span> shortly.
                </p>
              </div>
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#0f172a] dark:text-white transition hover:bg-[#0f172a] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5 sm:p-7">
              <input
                type="text"
                name="company_url"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              {/* Topic Selector */}
              <div className="space-y-2">
                <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Inquiry Topic
                </label>

                <div ref={topicRef} className="relative sm:hidden">
                  <button
                    type="button"
                    onClick={() => setTopicOpen((v) => !v)}
                    className="flex w-full items-center justify-between border-2 border-[#0f172a] bg-[#0f172a] px-3 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-white"
                  >
                    <span>{topic}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[var(--zolf-accent)] transition-transform ${
                        topicOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {topicOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.12 }}
                        className="absolute inset-x-0 z-40 mt-1 border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827] shadow-[4px_4px_0_var(--zolf-accent)]"
                      >
                        {TOPICS.map((t) => {
                          const active = topic === t;
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => {
                                setTopic(t);
                                setTopicOpen(false);
                              }}
                              className={`flex w-full items-center justify-between px-3 py-2.5 text-left font-mono text-[11px] font-bold uppercase tracking-wider ${
                                active ? "bg-slate-100 text-[var(--zolf-accent)] dark:bg-slate-800" : "text-[#0f172a] dark:text-white dark:text-slate-200"
                              }`}
                            >
                              <span>{t}</span>
                              {active && <Check className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="hidden flex-wrap gap-1.5 sm:flex">
                  {TOPICS.map((t) => {
                    const active = topic === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTopic(t)}
                        className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                          active
                            ? "bg-[#0f172a] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#0f172a] dark:text-white dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="contact-name"
                      className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500"
                    >
                      Name *
                    </label>
                    <span className="font-mono text-[9px] text-slate-400">
                      {name.trim().length}/{NAME_MAX}
                    </span>
                  </div>
                  <input
                    id="contact-name"
                    type="text"
                    maxLength={NAME_MAX}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => markTouched("name")}
                    placeholder="Your full name"
                    className={inputClass(Boolean(touched.name && errors.name))}
                  />
                  {touched.name && errors.name && (
                    <p className="flex items-center gap-1 font-mono text-[10px] font-bold text-[var(--zolf-accent)]">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    Email / Gmail *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    onBlur={() => markTouched("email")}
                    placeholder="you@gmail.com"
                    className={inputClass(Boolean(touched.email && errors.email))}
                  />
                  {touched.email && errors.email && (
                    <div className="space-y-1">
                      <p className="flex items-center gap-1 font-mono text-[10px] font-bold text-[var(--zolf-accent)]">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {errors.email}
                      </p>
                      {emailSuggestion && (
                        <button
                          type="button"
                          onClick={() => setSenderEmail(emailSuggestion)}
                          className="inline-flex items-center gap-1 border border-[#0f172a] bg-[#0f172a] px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-white transition hover:border-[var(--zolf-accent)] hover:bg-[var(--zolf-accent)] dark:border-slate-600 dark:bg-slate-800"
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          Fix to {emailSuggestion}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="contact-subject"
                    className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    Subject
                  </label>
                  <span className="font-mono text-[9px] text-slate-400">
                    {subject.trim().length}/{SUBJECT_MAX}
                  </span>
                </div>
                <input
                  id="contact-subject"
                  type="text"
                  maxLength={SUBJECT_MAX}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  onBlur={() => markTouched("subject")}
                  placeholder={`Optional — defaults to [${topic}]`}
                  className={inputClass(Boolean(touched.subject && errors.subject))}
                />
                {touched.subject && errors.subject && (
                  <p className="flex items-center gap-1 font-mono text-[10px] font-bold text-[var(--zolf-accent)]">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="contact-message"
                    className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    Message *
                  </label>
                  <span className="font-mono text-[9px] text-slate-400">
                    {message.trim().length}/{MESSAGE_MAX}
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  rows={5}
                  maxLength={MESSAGE_MAX}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onBlur={() => markTouched("message")}
                  placeholder="How can I help?"
                  className={`resize-y leading-relaxed ${inputClass(
                    Boolean(touched.message && errors.message)
                  )}`}
                />
                <div className="h-1 w-full bg-slate-200">
                  <div
                    className={`h-full transition-all duration-200 ${
                      !errors.message ? "bg-emerald-500" : "bg-[var(--zolf-accent)]"
                    }`}
                    style={{ width: `${msgProgress}%` }}
                  />
                </div>
                {touched.message && errors.message && (
                  <p className="flex items-center gap-1 font-mono text-[10px] font-bold text-[var(--zolf-accent)]">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.message}
                  </p>
                )}
              </div>

              {status === "ERROR" && serverError && (
                <div className="flex items-start gap-2.5 border-2 border-[var(--zolf-accent)] bg-[var(--zolf-accent-soft)] px-3.5 py-2.5 font-mono text-[11px] font-bold text-[#0f172a] dark:text-white">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zolf-accent)]" />
                  <span>{serverError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  
                </span>
                <button
                  type="submit"
                  disabled={status === "SENDING"}
                  className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#0f172a] bg-[#0f172a] px-6 py-3 font-mono text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[var(--zolf-accent)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:border-[var(--zolf-accent)] dark:bg-[var(--zolf-accent)] dark:hover:bg-[var(--zolf-accent-hover)]"
                >
                  <Send className="h-3.5 w-3.5" />
                  {status === "SENDING" ? "Dispatching..." : "Send Dispatch"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}







