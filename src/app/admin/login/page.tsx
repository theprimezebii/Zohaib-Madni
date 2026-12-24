"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Terminal,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter both email and password to authenticate.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid credentials. Access denied.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while contacting auth endpoint.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-[#0f172a] transition-colors dark:bg-[#020617] dark:text-slate-100">
      {/* Subtle Blueprint Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-50 dark:opacity-15"
        style={{
          backgroundImage:
            "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative w-full max-w-md space-y-4">
        {/* Top Row: Back + Theme Toggle */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-500 transition hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Site
          </Link>
          <ThemeToggle />
        </div>

        {/* Main Schematic Login Card */}
        <div className="relative border-2 border-[#0f172a] bg-white shadow-[8px_8px_0_#0f172a] dark:border-slate-600 dark:bg-[#0f172a] dark:shadow-[8px_8px_0_#ff4d00]">
          {/* Blueprint Corner Registration Ticks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[3px] -top-[3px] h-3 w-3 border-l-4 border-t-4 border-[#ff4d00]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[3px] -top-[3px] h-3 w-3 border-r-4 border-t-4 border-[#ff4d00]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[3px] -left-[3px] h-3 w-3 border-b-4 border-l-4 border-[#ff4d00]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[3px] -right-[3px] h-3 w-3 border-b-4 border-r-4 border-[#ff4d00]"
          />

          {/* Top Bar */}
          <div className="flex items-center justify-between border-b-2 border-[#0f172a] bg-[#0f172a] px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white dark:border-slate-700 dark:bg-slate-950">
            <span className="inline-flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-[#ff4d00]" />
              ZOLF // NEXUS
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              AUTH GATE
            </span>
          </div>

          {/* Header */}
          <div className="border-b-2 border-[#0f172a] px-6 py-5 dark:border-slate-700">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#ff4d00]">
              Restricted Area // CMS
            </p>
            <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
              Admin Sign In
            </h1>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
            {error && (
              <div className="flex items-center gap-2.5 border-2 border-red-600 bg-red-50 px-3.5 py-2.5 font-mono text-[11px] font-semibold text-red-700 dark:border-red-500 dark:bg-red-950/60 dark:text-red-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400"
              >
                Operator Email
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full border-2 border-[#0f172a] bg-slate-50 py-2.5 pl-10 pr-3.5 font-mono text-xs text-[#0f172a] transition focus:border-[#ff4d00] focus:bg-white focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:focus:border-[#ff4d00] dark:focus:bg-slate-950"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400"
              >
                Passphrase
              </label>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full border-2 border-[#0f172a] bg-slate-50 py-2.5 pl-10 pr-10 font-mono text-xs text-[#0f172a] transition focus:border-[#ff4d00] focus:bg-white focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:focus:border-[#ff4d00] dark:focus:bg-slate-950"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 flex items-center justify-center text-slate-400 transition hover:text-[#0f172a] dark:hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group inline-flex w-full items-center justify-center gap-2 border-2 border-[#0f172a] bg-[#ff4d00] px-5 py-3 font-mono text-xs font-black uppercase tracking-widest text-white shadow-[4px_4px_0_#0f172a] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#0f172a] hover:shadow-[6px_6px_0_#ff4d00] disabled:opacity-60 dark:border-slate-600 dark:shadow-[4px_4px_0_#ffffff] dark:hover:bg-white dark:hover:text-[#0f172a]"
            >
              <span>{loading ? "Authenticating..." : "Enter Control Panel"}</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
          </form>

          {/* Footer Bar */}
          <div className="flex items-center justify-between border-t-2 border-[#0f172a] bg-slate-50 px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#ff4d00]" />
              Protected Session
            </span>
            <span className="text-slate-400 dark:text-slate-500">Encrypted Cookie</span>
          </div>
        </div>
      </div>
    </div>
  );
}