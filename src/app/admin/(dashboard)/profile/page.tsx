"use client";

import { PUBLIC_NAV, SOCIAL_CHANNELS } from "@/lib/config/site";

import { useEffect, useState } from "react";
import { Save, CheckCircle2, AlertTriangle, Terminal, ExternalLink } from "lucide-react";
import { useAdminUI } from "@/components/admin/AdminUIProvider";
import Link from "next/link";

interface UnitCardForm {
  code: string;
  tag: string;
  title: string;
  description: string;
  skills: string;
}

const DEFAULT_UNITS: UnitCardForm[] = [
  {
    code: "UNIT // 01",
    tag: "SEC",
    title: "Red Teaming & SOC Ops",
    description:
      "Reconnaissance, packet analysis, vulnerability assessments, and MITRE ATT&CK aligned defense.",
    skills: "Nmap, Burp, Wireshark",
  },
  {
    code: "UNIT // 02",
    tag: "AI / RAG",
    title: "MAPTA Agents & Local LLMs",
    description:
      "Multi-agent planning pipelines backed by ChromaDB vector playbooks and offline Ollama inference.",
    skills: "MAPTA, ChromaDB, Ollama",
  },
  {
    code: "UNIT // 03",
    tag: "FULL-STACK",
    title: "Next.js, Python & MongoDB",
    description:
      "Production web platforms, FastAPI telemetry consoles, and fast SEO-first architectures.",
    skills: "Next.js, FastAPI, MongoDB",
  },
];

export default function AdminProfilePage() {
  const { toast, confirm } = useAdminUI();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    brandTitle: "",
    handle: "",
    headline: "",
    subheadline: "",
    bio: "",
    location: "",
    email: "",
    availability: "",
    ctaPrimaryLabel: "Explore Work",
    ctaPrimaryHref: "/projects",
    ctaSecondaryLabel: "Dossier / Resume",
    ctaSecondaryHref: "/about",
    githubUrl: "",
    linkedinUrl: "",
    twitterUrl: "",
    resumeUrl: "",
    seoTitle: "",
    seoDescription: "",
    seoKeywords: "",
  });

  const [units, setUnits] = useState<UnitCardForm[]>(DEFAULT_UNITS);
  const [navLinks, setNavLinks] = useState<{ code: string; label: string; href: string }[]>(PUBLIC_NAV);
  const [socialChannels, setSocialChannels] = useState<{ code: string; label: string; sub: string; href: string }[]>(SOCIAL_CHANNELS);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (res.ok) {
          const d = await res.json();
          setForm({
            fullName: d.fullName || "",
            brandTitle: d.brandTitle || "",
            handle: d.handle || "",
            headline: d.headline || "",
            subheadline: d.subheadline || "",
            bio: d.bio || "",
            location: d.location || "",
            email: d.email || "",
            availability: d.availability || "",
            ctaPrimaryLabel: d.ctaPrimaryLabel || "Explore Work",
            ctaPrimaryHref: d.ctaPrimaryHref || "/projects",
            ctaSecondaryLabel: d.ctaSecondaryLabel || "Dossier / Resume",
            ctaSecondaryHref: d.ctaSecondaryHref || "/about",
            githubUrl: d.githubUrl || "",
            linkedinUrl: d.linkedinUrl || "",
            twitterUrl: d.twitterUrl || "",
            resumeUrl: d.resumeUrl || "",
            seoTitle: d.seoTitle || "",
            seoDescription: d.seoDescription || "",
            seoKeywords: Array.isArray(d.seoKeywords) ? d.seoKeywords.join(", ") : "",
          });

          if (Array.isArray(d.navLinks) && d.navLinks.length > 0) {
            setNavLinks(d.navLinks);
          } else {
            setNavLinks(PUBLIC_NAV);
          }
          if (Array.isArray(d.socialChannels) && d.socialChannels.length > 0) {
            setSocialChannels(d.socialChannels);
          } else {
            setSocialChannels(SOCIAL_CHANNELS);
          }
          if (Array.isArray(d.unitCards) && d.unitCards.length > 0) {
            setUnits(
              d.unitCards.slice(0, 3).map((u: { code?: string; tag?: string; title?: string; description?: string; skills?: string[] }, i: number) => ({
                code: u.code || `UNIT // 0${i + 1}`,
                tag: u.tag || "",
                title: u.title || "",
                description: u.description || "",
                skills: Array.isArray(u.skills) ? u.skills.join(", ") : "",
              }))
            );
          }
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function updateUnit(idx: number, field: keyof UnitCardForm, value: string) {
    setUnits((prev) =>
      prev.map((u, i) => (i === idx ? { ...u, [field]: value } : u))
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      const payload = {
        ...form,
        seoKeywords: form.seoKeywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        navLinks: navLinks.filter((n) => n.label.trim() && n.href.trim()),
        socialChannels: socialChannels.filter((c) => c.label.trim() && c.href.trim()),
        unitCards: units.map((u) => ({
          code: u.code.trim(),
          tag: u.tag.trim(),
          title: u.title.trim(),
          description: u.description.trim(),
          skills: u.skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        })),
      };

      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setStatus({ type: "err", msg: err.error || "Failed to save profile." });
        return;
      }

      setStatus({ type: "ok", msg: "Saved! Public Overview (/) updated live." });
    } catch {
      setStatus({ type: "err", msg: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="font-mono text-xs text-slate-500">Loading profile...</p>;
  }

  const inputCls =
    "w-full border-2 border-[#0f172a] bg-slate-50 px-3 py-2 font-mono text-xs text-[#0f172a] transition focus:border-[#ff4d00] focus:bg-white focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:focus:border-[#ff4d00] dark:focus:bg-slate-950";
  const labelCls =
    "mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#0f172a] pb-4 dark:border-slate-700">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#ff4d00]">
            <Terminal className="h-3.5 w-3.5" />
            ADMIN // PROFILE &amp; HOME HERO
          </p>
          <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
            Edit Public Overview
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-600 dark:bg-[#0f172a] dark:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview /
          </Link>

        </div>
      </div>

      {status && (
        <div
          className={`flex items-center gap-2 border-2 px-4 py-3 font-mono text-xs font-bold ${
            status.type === "ok"
              ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
              : "border-red-600 bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
          }`}
        >
          {status.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertTriangle className="h-4 w-4" />
          )}
          {status.msg}
        </div>
      )}

      {/* 01 / Identity & Hero Copy */}
      <section className="space-y-4 border-2 border-[#0f172a] bg-white p-6 shadow-[5px_5px_0_#0f172a] dark:border-slate-700 dark:bg-[#0f172a] dark:shadow-[5px_5px_0_#ff4d00]">
        <h2 className="border-b-2 border-[#0f172a] pb-2 font-mono text-xs font-black uppercase tracking-[0.2em] text-[#0f172a] dark:border-slate-700 dark:text-white">
          <span className="mr-2 text-[#ff4d00]">01 /</span>Identity &amp; Hero Copy
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Full Name *</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Brand Title *</label>
            <input
              type="text"
              required
              value={form.brandTitle}
              onChange={(e) => setForm({ ...form, brandTitle: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Handle (Telemetry Bar)</label>
            <input
              type="text"
              value={form.handle}
              onChange={(e) => setForm({ ...form, handle: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Availability Status</label>
            <input
              type="text"
              value={form.availability}
              onChange={(e) => setForm({ ...form, availability: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Eyebrow / Headline *</label>
            <input
              type="text"
              required
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Subheadline (Hero Paragraph)</label>
            <textarea
              rows={2}
              value={form.subheadline}
              onChange={(e) => setForm({ ...form, subheadline: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Full Bio (About Page)</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </section>

      {/* 02 / Hero Buttons */}
      <section className="space-y-4 border-2 border-[#0f172a] bg-white p-6 dark:border-slate-700 dark:bg-[#0f172a]">
        <h2 className="border-b-2 border-[#0f172a] pb-2 font-mono text-xs font-black uppercase tracking-[0.2em] text-[#0f172a] dark:border-slate-700 dark:text-white">
          <span className="mr-2 text-[#ff4d00]">02 /</span>Hero CTA Buttons
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Primary Button Label</label>
            <input
              type="text"
              value={form.ctaPrimaryLabel}
              onChange={(e) => setForm({ ...form, ctaPrimaryLabel: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Primary Button Link</label>
            <input
              type="text"
              value={form.ctaPrimaryHref}
              onChange={(e) => setForm({ ...form, ctaPrimaryHref: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Secondary Button Label</label>
            <input
              type="text"
              value={form.ctaSecondaryLabel}
              onChange={(e) => setForm({ ...form, ctaSecondaryLabel: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Secondary Button Link</label>
            <input
              type="text"
              value={form.ctaSecondaryHref}
              onChange={(e) => setForm({ ...form, ctaSecondaryHref: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </section>

      {/* 03 / The 3 Capability Unit Cards */}
      <section className="space-y-4 border-2 border-[#0f172a] bg-white p-6 dark:border-slate-700 dark:bg-[#0f172a]">
        <h2 className="border-b-2 border-[#0f172a] pb-2 font-mono text-xs font-black uppercase tracking-[0.2em] text-[#0f172a] dark:border-slate-700 dark:text-white">
          <span className="mr-2 text-[#ff4d00]">03 /</span>Hero Capability Cards (UNIT 01–03)
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {units.map((u, idx) => (
            <div
              key={idx}
              className="space-y-3 border-2 border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Code</label>
                  <input
                    type="text"
                    value={u.code}
                    onChange={(e) => updateUnit(idx, "code", e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tag</label>
                  <input
                    type="text"
                    value={u.tag}
                    onChange={(e) => updateUnit(idx, "tag", e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Title</label>
                <input
                  type="text"
                  value={u.title}
                  onChange={(e) => updateUnit(idx, "title", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <textarea
                  rows={2}
                  value={u.description}
                  onChange={(e) => updateUnit(idx, "description", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Skills (comma separated)</label>
                <input
                  type="text"
                  value={u.skills}
                  onChange={(e) => updateUnit(idx, "skills", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 04 / Contact & Socials */}
      <section className="space-y-4 border-2 border-[#0f172a] bg-white p-6 dark:border-slate-700 dark:bg-[#0f172a]">
        <h2 className="border-b-2 border-[#0f172a] pb-2 font-mono text-xs font-black uppercase tracking-[0.2em] text-[#0f172a] dark:border-slate-700 dark:text-white">
          <span className="mr-2 text-[#ff4d00]">04 /</span>Contact, Socials &amp; SEO
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>GitHub URL</label>
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Twitter / X URL</label>
            <input
              type="url"
              value={form.twitterUrl}
              onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Resume URL</label>
            <input
              type="url"
              value={form.resumeUrl}
              onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>SEO Title</label>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>SEO Keywords (comma separated)</label>
            <input
              type="text"
              value={form.seoKeywords}
              onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>SEO Description</label>
            <textarea
              rows={2}
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </section>
    
      {/* Header Navigation Links (Dynamic) */}
      <div className="space-y-4 border-2 border-[#0f172a] bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <h2 className="font-mono text-xs font-black uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
              Header &amp; Directory Links
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Leave empty to use default site routes.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setNavLinks((prev) => [
                ...prev,
                { code: String(prev.length).padStart(2, "0"), label: "", href: "/" },
              ])
            }
            className="border-2 border-[#0f172a] bg-[#0f172a] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white transition hover:border-[#ff4d00] hover:bg-[#ff4d00]"
          >
            + Add Link
          </button>
        </div>

        <div className="space-y-2.5">
          {navLinks.map((link, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-12">
              <input
                type="text"
                placeholder="00"
                value={link.code}
                onChange={(e) =>
                  setNavLinks((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, code: e.target.value } : item))
                  )
                }
                className="border-2 border-[#0f172a] bg-slate-50 px-2.5 py-2 font-mono text-xs sm:col-span-2 dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
              />
              <input
                type="text"
                placeholder="Label (e.g. Overview)"
                value={link.label}
                onChange={(e) =>
                  setNavLinks((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                  )
                }
                className="border-2 border-[#0f172a] bg-slate-50 px-2.5 py-2 font-mono text-xs sm:col-span-4 dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
              />
              <input
                type="text"
                placeholder="/path"
                value={link.href}
                onChange={(e) =>
                  setNavLinks((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, href: e.target.value } : item))
                  )
                }
                className="border-2 border-[#0f172a] bg-slate-50 px-2.5 py-2 font-mono text-xs sm:col-span-4 dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
              />
              <button
                type="button"
                onClick={() => setNavLinks((prev) => prev.filter((_, i) => i !== idx))}
                className="border-2 border-red-600 px-2.5 py-2 font-mono text-[10px] font-bold uppercase text-red-600 transition hover:bg-red-600 hover:text-white sm:col-span-2"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Footer External Channels (Dynamic) */}
      <div className="space-y-4 border-2 border-[#0f172a] bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <h2 className="font-mono text-xs font-black uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
              Footer External Channels
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Add or edit GitHub, LinkedIn, TryHackMe, HTB, or any new link.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setSocialChannels((prev) => [
                ...prev,
                {
                  code: `CH-${String(prev.length + 1).padStart(2, "0")}`,
                  label: "",
                  sub: "",
                  href: "https://",
                },
              ])
            }
            className="border-2 border-[#0f172a] bg-[#0f172a] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white transition hover:border-[#ff4d00] hover:bg-[#ff4d00]"
          >
            + Add Channel
          </button>
        </div>

        <div className="space-y-2.5">
          {socialChannels.map((ch, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-12">
              <input
                type="text"
                placeholder="CH-01"
                value={ch.code}
                onChange={(e) =>
                  setSocialChannels((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, code: e.target.value } : item))
                  )
                }
                className="border-2 border-[#0f172a] bg-slate-50 px-2.5 py-2 font-mono text-xs sm:col-span-2 dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
              />
              <input
                type="text"
                placeholder="Label (GitHub)"
                value={ch.label}
                onChange={(e) =>
                  setSocialChannels((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                  )
                }
                className="border-2 border-[#0f172a] bg-slate-50 px-2.5 py-2 font-mono text-xs sm:col-span-2 dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
              />
              <input
                type="text"
                placeholder="@handle"
                value={ch.sub}
                onChange={(e) =>
                  setSocialChannels((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, sub: e.target.value } : item))
                  )
                }
                className="border-2 border-[#0f172a] bg-slate-50 px-2.5 py-2 font-mono text-xs sm:col-span-3 dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
              />
              <input
                type="text"
                placeholder="https://..."
                value={ch.href}
                onChange={(e) =>
                  setSocialChannels((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, href: e.target.value } : item))
                  )
                }
                className="border-2 border-[#0f172a] bg-slate-50 px-2.5 py-2 font-mono text-xs sm:col-span-3 dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
              />
              <button
                type="button"
                onClick={() => setSocialChannels((prev) => prev.filter((_, i) => i !== idx))}
                className="border-2 border-red-600 px-2.5 py-2 font-mono text-[10px] font-bold uppercase text-red-600 transition hover:bg-red-600 hover:text-white sm:col-span-2"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    
      {/* Bottom Save Action Bar */}
      <div className="sticky bottom-4 z-40 flex flex-wrap items-center justify-between gap-3 border-2 border-[#0f172a] bg-white/95 px-4 py-3 shadow-[6px_6px_0_#0f172a] backdrop-blur-md dark:border-slate-700 dark:bg-[#0f172a]/95 dark:shadow-[6px_6px_0_#ff4d00]">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Profile &amp; Navigation Editor</span>
        <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-white px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-600 dark:bg-[#0f172a] dark:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Preview /
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-[#ff4d00] px-6 py-2.5 font-mono text-xs font-black uppercase tracking-widest text-white shadow-[4px_4px_0_#0f172a] transition hover:-translate-y-0.5 hover:bg-[#0f172a] disabled:opacity-50 dark:border-slate-600 dark:shadow-[4px_4px_0_#ffffff] dark:hover:bg-white dark:hover:text-[#0f172a]"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
      </div>
    </form>
  );
}







