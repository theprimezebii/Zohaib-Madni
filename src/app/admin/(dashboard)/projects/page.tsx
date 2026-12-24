"use client";
import { ImageUploadInput } from "@/components/admin/ImageUploadInput";
import { useAdminUI } from "@/components/admin/AdminUIProvider";

import { useEffect, useState, type FormEvent } from "react";
import {
  Plus,
  Trash2,
  Pencil,
  X,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  GitBranch,
} from "lucide-react";
import {
  normalizeSlug,
  normalizeSafeUrl,
  parseCsvTags,
  clampInt,
} from "@/lib/validation/cms";
import { CategoryDropdownBar } from "@/components/admin/CategoryDropdownBar";

interface ProjectItem {
  _id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description?: string;
  status: string;
  featured: boolean;
  techStack: string[];
  liveUrl?: string;
  repoUrl?: string;
  coverImage?: string;
  order?: number;
}

const ALLOWED_STATUSES = ["Live", "Active", "Archived"] as const;

export default function AdminProjectsPage() {
  const { toast, confirm } = useAdminUI();
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Cybersecurity");
  const [status, setStatus] = useState<(typeof ALLOWED_STATUSES)[number]>("Live");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [order, setOrder] = useState(1);
  const [featured, setFeatured] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/projects", { cache: "no-store" });
    if (res.ok) setItems(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("Cybersecurity");
    setStatus("Live");
    setSummary("");
    setDescription("");
    setTechStack("");
    setLiveUrl("");
    setRepoUrl("");
    setCoverImage("");
    setOrder(items.length + 1);
    setFeatured(false);
  }

  function startEdit(item: ProjectItem) {
    setEditingId(item._id);
    setTitle(item.title || "");
    setSlug(item.slug || "");
    setCategory(item.category || "Cybersecurity");
    const matchedStatus = ALLOWED_STATUSES.find(
      (s) => s.toLowerCase() === String(item.status || "").toLowerCase()
    );
    setStatus(matchedStatus || "Live");
    setSummary(item.summary || "");
    setDescription(item.description || "");
    setTechStack(Array.isArray(item.techStack) ? item.techStack.join(", ") : "");
    setLiveUrl(item.liveUrl || "");
    setRepoUrl(item.repoUrl || "");
    setCoverImage(item.coverImage || "");
    setOrder(clampInt(item.order ?? 1, 0, 999, 1));
    setFeatured(Boolean(item.featured));
    setError(null);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const cleanTitle = title.trim();
    const cleanCategory = category.trim();
    const cleanSummary = summary.trim();
    const cleanDescription = description.trim();
    const cleanSlug = normalizeSlug(slug || cleanTitle);
    const stackList = parseCsvTags(techStack, 12, 30);
    const liveCheck = normalizeSafeUrl(liveUrl);
    const repoCheck = normalizeSafeUrl(repoUrl);
    const safeOrder = clampInt(order, 0, 999, items.length + 1);

    if (cleanTitle.length < 2 || cleanTitle.length > 100) {
      setError("Title must be between 2 and 100 characters."); toast(String("Title must be between 2 and 100 characters."), "error");
      return;
    }
    if (!cleanSlug) {
      setError("Slug must contain at least one letter or number."); toast(String("Slug must contain at least one letter or number."), "error");
      return;
    }
    if (cleanCategory.length < 2 || cleanCategory.length > 40) {
      setError("Category must be between 2 and 40 characters."); toast(String("Category must be between 2 and 40 characters."), "error");
      return;
    }
    if (cleanSummary.length < 10 || cleanSummary.length > 320) {
      setError("Summary must be between 10 and 320 characters."); toast(String("Summary must be between 10 and 320 characters."), "error");
      return;
    }
    if (cleanDescription.length > 2000) {
      setError("Description cannot exceed 2000 characters."); toast(String("Description cannot exceed 2000 characters."), "error");
      return;
    }
    if (stackList.length === 0) {
      setError("Add at least one tech stack item (comma-separated)."); toast(String("Add at least one tech stack item (comma-separated)."), "error");
      return;
    }
    if (!liveCheck.ok) {
      setError(liveCheck.error || "Invalid Live URL."); toast(String(liveCheck.error || "Invalid Live URL."), "error");
      return;
    }
    if (!repoCheck.ok) {
      setError(repoCheck.error || "Invalid GitHub / Repo URL."); toast(String(repoCheck.error || "Invalid GitHub / Repo URL."), "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: cleanTitle,
        slug: cleanSlug,
        category: cleanCategory,
        summary: cleanSummary,
        description: cleanDescription,
        techStack: stackList,
        liveUrl: liveCheck.value,
        repoUrl: repoCheck.value,
        coverImage: coverImage.trim(),
        featured,
        status,
        order: safeOrder,
      };

      const url = editingId ? `/api/projects/${editingId}` : "/api/projects";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Failed to save project."); toast(String(data?.error || "Failed to save project."), "error");
        return;
      }
      setNotice(
        editingId
          ? "Project updated and synced to /projects."
          : "Project saved and synced to /projects."
      ); toast(String(
        editingId
          ? "Project updated and synced to /projects."
          : "Project saved and synced to /projects."
      ), "success");
      resetForm();
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const ok = await confirm({
      title: "Delete Project?",
      description: "This will permanently remove this project. This action cannot be undone.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    setError(null);
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) resetForm();
      setNotice("Project removed."); toast(String("Project removed."), "success");
      toast("Project deleted permanently.", "success");
      await load();
    } else {
      setError("Could not delete project."); toast(String("Could not delete project."), "error");
      toast("Could not delete project.", "error");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff4d00]">
          CMS // Projects
        </p>
        <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          Manage Projects
        </h1>
      </div>

      {error && (
        <div className="flex items-center gap-2 border-2 border-red-500 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-600 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 border-2 border-emerald-500 bg-emerald-500/10 px-4 py-3 font-mono text-xs text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 border-2 border-[#0f172a] bg-white p-6 dark:border-slate-700 dark:bg-[#111827] sm:grid-cols-2"
      >
        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Title ({title.length}/100)
          </label>
          <input
            required
            maxLength={100}
            placeholder="Project title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Slug (auto-normalized)
          </label>
          <input
            maxLength={80}
            placeholder={normalizeSlug(title) || "auto-slug"}
            value={slug}
            onChange={(e) => setSlug(normalizeSlug(e.target.value))}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <CategoryDropdownBar scope="projects" value={category} onChange={setCategory} />

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Status
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(
                ALLOWED_STATUSES.includes(e.target.value as (typeof ALLOWED_STATUSES)[number])
                  ? (e.target.value as (typeof ALLOWED_STATUSES)[number])
                  : "Live"
              )
            }
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          >
            {ALLOWED_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Live URL (optional, https://...)
          </label>
          <input
            type="url"
            maxLength={240}
            placeholder="https://example.com"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            GitHub / Code URL (optional)
          </label>
          <input
            type="url"
            maxLength={240}
            placeholder="https://github.com/username/repo"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Tech Stack (comma-separated, max 12)
          </label>
          <input
            required
            maxLength={240}
            placeholder="Next.js, TypeScript, MongoDB"
            value={techStack}
            onChange={(e) => setTechStack(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Display Order (0-999)
          </label>
          <input
            type="number"
            min={0}
            max={999}
            value={order}
            onChange={(e) => setOrder(clampInt(e.target.value, 0, 999, 1))}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Summary ({summary.length}/320)
          </label>
          <textarea
            required
            rows={2}
            minLength={10}
            maxLength={320}
            placeholder="Short summary (10-320 chars)"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Architecture &amp; Notes / Description ({description.length}/2000)
          </label>
          <textarea
            rows={4}
            maxLength={2000}
            placeholder="Detailed architecture, workflow, or implementation notes shown on /projects/[slug]..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Cover Image (URL or Laptop Upload)
          </label>
          <ImageUploadInput
            value={coverImage}
            onChange={setCoverImage}
            placeholder="https://... or upload cover image"
          />
        </div>

        <label className="flex items-center gap-2 font-mono text-xs font-bold text-[#0f172a] dark:text-slate-200">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="accent-[#ff4d00]"
          />
          Featured Project
        </label>

      <div className="sticky bottom-4 z-40 flex flex-wrap items-center justify-between gap-3 border-2 border-[#0f172a] bg-white/95 px-4 py-3 shadow-[6px_6px_0_#0f172a] backdrop-blur-md dark:border-slate-700 dark:bg-[#0f172a]/95 dark:shadow-[6px_6px_0_#ff4d00]">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {editingId ? "Editing Project" : "New Project Draft"}
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 border border-slate-400 px-4 py-2 font-mono text-xs font-bold uppercase text-slate-700 dark:border-slate-600 dark:text-slate-200"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-[#ff4d00] px-4 py-2 font-mono text-xs font-bold uppercase text-white transition hover:bg-[#0f172a] disabled:opacity-50 dark:border-slate-600"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Saving..." : editingId ? "Update Project" : "Add Project"}
          </button>
        </div>
      </div>
      </form>

      <div className="grid gap-3">
        {items.map((item) => (
          <div
            key={item._id}
            className="flex items-start justify-between gap-4 border-2 border-[#0f172a] bg-white p-4 dark:border-slate-700 dark:bg-[#111827]"
          >
            <div className="space-y-1">
              <p className="font-mono text-[10px] font-bold uppercase text-[#ff4d00]">
                {item.category} · {item.status} {item.featured ? "· FEATURED" : ""}
              </p>
              <h2 className="text-base font-bold text-[#0f172a] dark:text-white">{item.title}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">{item.summary}</p>
              {(item.liveUrl || item.repoUrl) && (
                <div className="flex flex-wrap gap-3 pt-1 font-mono text-[10px] uppercase">
                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Live
                    </a>
                  )}
                  {item.repoUrl && (
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 hover:underline dark:text-slate-300"
                    >
                      <GitBranch className="h-3 w-3 text-[#ff4d00]" />
                      Code
                    </a>
                  )}
                </div>
              )}
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="border border-slate-300 p-2 text-slate-700 transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:text-slate-200"
                aria-label={`Edit ${item.title}`}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                className="border border-slate-300 p-2 text-red-500 transition hover:border-red-500 hover:bg-red-500/10 dark:border-slate-700"
                aria-label={`Delete ${item.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


