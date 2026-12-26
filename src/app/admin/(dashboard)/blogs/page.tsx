"use client";

import { ImageUploadInput } from "@/components/admin/ImageUploadInput";

import { BlogToolbarEditor } from "@/components/admin/BlogToolbarEditor";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus, Trash2, Eye, EyeOff, Pencil, X, AlertCircle, CheckCircle2, ChevronDown, FolderOpen, ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";
import { useAdminUI } from "@/components/admin/AdminUIProvider";
import { normalizeSlug, normalizeSafeUrl, parseCsvTags, isValidDateInput } from "@/lib/validation/cms";
import { TaxonomyManager, type TaxOption } from "@/components/admin/TaxonomyManager";

interface BlogItem {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  category: string;
  folderPath?: string;
  folderOrders?: Record<string, number>;
  tags: string[];
  readTime: string;
  published: boolean;
  publishedAt?: string | null;
}

function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}


function getFolderOrderKey(folderPath?: string): string {
  return String(folderPath || "")
    .split("/")
    .map((s) => s.trim().toLowerCase().replace(/\s+/g, "-"))
    .filter(Boolean)
    .join("/");
}

function getPostFolderOrder(item: { folderOrders?: Record<string, number> | Map<string, number> | null }, key: string): number | null {
  if (!key || !item.folderOrders) return null;
  if (item.folderOrders instanceof Map) {
    const val = item.folderOrders.get(key);
    return typeof val === "number" && Number.isFinite(val) ? val : null;
  }
  const val = item.folderOrders[key];
  return typeof val === "number" && Number.isFinite(val) ? val : null;
}

function getNextFolderOrder(items: Array<{ _id?: string; folderOrders?: Record<string, number> | Map<string, number> | null }>, key: string): number {
  if (!key) return 1;
  const used = new Set<number>();
  for (const it of items) {
    const n = getPostFolderOrder(it, key);
    if (n != null && n >= 1) used.add(Math.trunc(n));
  }
  let candidate = 1;
  while (used.has(candidate)) candidate += 1;
  return candidate;
}

export default function AdminBlogsPage() {
  const { toast, confirm } = useAdminUI();
  const [items, setItems] = useState<BlogItem[]>([]);
  const [categories, setCategories] = useState<TaxOption[]>([]);
  const [folders, setFolders] = useState<TaxOption[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("WRITEUPS");
  const [folderPath, setFolderPath] = useState("");
  const [folderOrders, setFolderOrders] = useState<Record<string, number>>({});
  const [coverImage, setCoverImage] = useState("");
  const [publishedAt, setPublishedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [published, setPublished] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [openFolderKey, setOpenFolderKey] = useState<string | null>(null);
  const [folderSortDirs, setFolderSortDirs] = useState<Record<string, "DESC" | "ASC">>({});

  async function loadTaxonomy() {
    const [cRes, fRes] = await Promise.all([
      fetch("/api/categories?scope=blogs&kind=category", { cache: "no-store" }),
      fetch("/api/categories?scope=blogs&kind=subevent", { cache: "no-store" }),
    ]);
    if (cRes.ok) setCategories(await cRes.json());
    if (fRes.ok) setFolders(await fRes.json());
  }

  async function load() {
    const res = await fetch("/api/blogs?all=1", { cache: "no-store" });
    if (res.ok) setItems(await res.json());
  }

  useEffect(() => {
    loadTaxonomy();
    load();
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory(categories[0]?.name || "WRITEUPS");
    setFolderPath("");
    setFolderOrders({});
    setCoverImage("");
    setPublishedAt(new Date().toISOString().slice(0, 10));
    setExcerpt("");
    setContent("");
    setTags("");
    setPublished(true);
  }

  function startEdit(item: BlogItem) {
    setEditingId(item._id);
    setTitle(item.title || "");
    setSlug(item.slug || "");
    setCategory(item.category || "WRITEUPS");
    setFolderPath(item.folderPath || "");
    setFolderOrders(item.folderOrders && typeof item.folderOrders === "object" ? item.folderOrders : {});
    setCoverImage(item.coverImage || "");
    setPublishedAt(
      item.publishedAt
        ? new Date(item.publishedAt).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10)
    );
    setExcerpt(item.excerpt || "");
    setContent(item.content || "");
    setTags(Array.isArray(item.tags) ? item.tags.join(", ") : "");
    setPublished(Boolean(item.published));
    setError(null);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (duplicateFolderOrderConflict) {
      setError(`Order #${activeFolderOrder} is already taken in this folder by "${duplicateFolderOrderConflict.title}".`);
      return;
    }
    setError(null);
    setNotice(null);

    const cleanTitle = title.trim();
    const cleanSlug = normalizeSlug(slug || cleanTitle);
    const cleanExcerpt = excerpt.trim();
    const cleanContent = content.trim();
    const coverCheck = normalizeSafeUrl(coverImage);

    if (cleanTitle.length < 3 || cleanTitle.length > 120) {
      setError("Title must be between 3 and 120 characters."); toast(String("Title must be between 3 and 120 characters."), "error");
      return;
    }
    if (!cleanSlug) {
      setError("Slug must contain at least one letter or number."); toast(String("Slug must contain at least one letter or number."), "error");
      return;
    }
    if (publishedAt && !isValidDateInput(publishedAt)) {
      setError("Publish date must be a valid YYYY-MM-DD calendar date."); toast(String("Publish date must be a valid YYYY-MM-DD calendar date."), "error");
      return;
    }
    if (!coverCheck.ok) {
      setError(coverCheck.error || "Invalid cover image URL."); toast(String(coverCheck.error || "Invalid cover image URL."), "error");
      return;
    }
    if (cleanExcerpt.length < 10 || cleanExcerpt.length > 300) {
      setError("Excerpt must be between 10 and 300 characters."); toast(String("Excerpt must be between 10 and 300 characters."), "error");
      return;
    }
    if (cleanContent.length < 20) {
      setError("Content must be at least 20 characters."); toast(String("Content must be at least 20 characters."), "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: cleanTitle,
        slug: cleanSlug,
        category: category.trim().toUpperCase(),
        folderPath: folderPath.trim(),
        folderOrders,
        coverImage: coverCheck.value,
        excerpt: cleanExcerpt,
        content: cleanContent,
        tags: parseCsvTags(tags, 10, 28),
        readTime: estimateReadTime(cleanContent),
        published,
        publishedAt: publishedAt ? new Date(`${publishedAt}T00:00:00Z`).toISOString() : null,
        seoTitle: cleanTitle,
        seoDescription: cleanExcerpt,
      };
      const url = editingId ? `/api/blogs/${editingId}` : "/api/blogs";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Failed to save briefing."); toast(String(data?.error || "Failed to save briefing."), "error");
        return;
      }
      setNotice(editingId ? "Briefing updated." : "Briefing published."); toast(String(editingId ? "Briefing updated." : "Briefing published."), "success");
      resetForm();
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(item: BlogItem) {
    const res = await fetch(`/api/blogs/${item._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !item.published }),
    });
    if (res.ok) {
      toast(!item.published ? "Blog post published." : "Blog post moved to draft.", "info");
      await load();
    } else {
      toast("Failed to update publish status.", "error");
    }
  }

  async function handleDelete(id: string) {
    const ok = await confirm({
      title: "Delete Blog Post?",
      description: "This will permanently remove this blog post. This action cannot be undone.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    const res = await fetch(`/api/blogs/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) resetForm();
      toast("Blog post deleted permanently.", "success");
      await load();
    } else {
      toast("Could not delete blog post.", "error");
    }
  }

  const activeFolderKey = getFolderOrderKey(folderPath);
  const activeFolderOrder = activeFolderKey ? getPostFolderOrder({ folderOrders }, activeFolderKey) : null;
  const duplicateFolderOrderConflict = activeFolderKey && activeFolderOrder != null
    ? items.find((it) => it._id !== editingId && getPostFolderOrder(it, activeFolderKey) === activeFolderOrder)
    : null;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff4d00]">
          CMS // Briefings &amp; Writeups
        </p>
        <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          Manage Blogs &amp; Nested Writeups
        </h1>
      </div>

      {/* OUTSIDE Managers - never nested inside the blog form */}
      <div className="grid gap-4 lg:grid-cols-2">
        <TaxonomyManager
          scope="blogs"
          kind="category"
          title="Blog Categories (Permanent)"
          placeholder="e.g. WRITEUPS, SOC NOTES"
          options={categories}
          onRefresh={loadTaxonomy}
          onSelect={(val) => setCategory(val)}
        />
        <TaxonomyManager
          scope="blogs"
          kind="subevent"
          title="Nested Folder Paths (Use / for unlimited depth)"
          placeholder="e.g. Writeups / TryHackMe / Advent of Cyber 2026"
          options={folders}
          onRefresh={loadTaxonomy}
          onSelect={(val) => setFolderPath(val)}
        />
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
            Title ({title.length}/120)
          </label>
          <input
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Day 01 - Prompt Injection Triage"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Slug (auto-normalized)
          </label>
          <input
            maxLength={80}
            value={slug}
            onChange={(e) => setSlug(normalizeSlug(e.target.value))}
            placeholder={normalizeSlug(title) || "auto-slug"}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm uppercase text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          >
            {categories.map((c) => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Nested Folder Path (breadcrumb)
          </label>
          <select
            value={folderPath}
            onChange={(e) => {
              const nextPath = e.target.value;
              setFolderPath(nextPath);
              if (!editingId && nextPath.trim()) {
                const k = getFolderOrderKey(nextPath);
                if (k) {
                  const nextNum = getNextFolderOrder(items, k);
                  setFolderOrders((prev) => ({
                    ...(prev ?? {}),
                    [k]: prev?.[k] != null ? prev[k] : nextNum,
                  }));
                }
              }
            }}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          >
            <option value="">- Top Level (No Folder) -</option>
            {folders.map((f) => (
              <option key={f._id} value={f.name}>
                {f.name.replace(/\s*\/\s*/g, " > ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Order in Selected Folder (optional)
          </label>
          <input
            type="number"
            disabled={!folderPath.trim()}
            value={(() => {
              const k = folderPath.trim().toLowerCase().split("/").map((s) => s.trim().replace(/\s+/g, "-")).filter(Boolean).join("/");
              return k && (folderOrders ?? {})[k] != null ? String((folderOrders ?? {})[k]) : "";
            })()}
            onChange={(e) => {
              const k = folderPath.trim().toLowerCase().split("/").map((s) => s.trim().replace(/\s+/g, "-")).filter(Boolean).join("/");
              if (!k) return;
              const raw = e.target.value.trim();
              setFolderOrders((prev: Record<string, number>) => {
                const next = { ...(prev ?? {}) };
                if (raw === "") {
                  delete next[k];
                } else {
                  next[k] = Number(raw);
                }
                return next;
              });
            }}
            placeholder={folderPath.trim() ? "1, 2, 3..." : "Select a folder first"}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-[#0f172a] outline-none focus:border-[#ff4d00] disabled:opacity-50 dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Publish Date
          </label>
          <input
            type="date"
            min="1970-01-01"
            max="2100-12-31"
            value={publishedAt}
            onChange={(e) => setPublishedAt(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Cover Image URL (optional)
          </label>
                    <ImageUploadInput
            value={coverImage}
            onChange={setCoverImage}
            placeholder="https://example.com/cover.png or upload"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Tags (comma-separated)
          </label>
          <input
            maxLength={200}
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="TryHackMe, AoC 2026, SOC"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Excerpt ({excerpt.length}/300)
          </label>
          <textarea
            required
            rows={2}
            minLength={10}
            maxLength={300}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Short summary for cards..."
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Content - Est. {estimateReadTime(content)}
          </label>
          <BlogToolbarEditor value={content} onChange={setContent} placeholder="Write your briefing or writeup..." />
        </div>

        <label className="flex items-center gap-2 font-mono text-xs font-bold text-[#0f172a] dark:text-slate-200">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="accent-[#ff4d00]"
          />
          Publish Immediately
        </label>

      <div className="sticky bottom-4 z-40 flex flex-wrap items-center justify-between gap-3 border-2 border-[#0f172a] bg-white/95 px-4 py-3 shadow-[6px_6px_0_#0f172a] backdrop-blur-md dark:border-slate-700 dark:bg-[#0f172a]/95 dark:shadow-[6px_6px_0_#ff4d00]">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {editingId ? "Editing Briefing" : "New Briefing Draft"}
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
            {saving ? "Saving..." : editingId ? "Update Briefing" : "Publish Briefing"}
          </button>
        </div>
      </div>
      </form>

      <div className="space-y-3">
        {(() => {
          const groupMap = new Map<string, { key: string; label: string; posts: BlogItem[] }>();
          for (const item of items) {
            const k = getFolderOrderKey(item.folderPath) || "__root__";
            const label = item.folderPath
              ? item.folderPath.replace(/\s*\/\s*/g, " > ")
              : "Top Level (No Folder)";
            const existing = groupMap.get(k);
            if (existing) {
              existing.posts.push(item);
            } else {
              groupMap.set(k, { key: k, label, posts: [item] });
            }
          }
          const groups = Array.from(groupMap.values()).sort((a, b) => {
            if (a.key === "__root__") return -1;
            if (b.key === "__root__") return 1;
            return a.label.localeCompare(b.label);
          });

          return groups.map((group) => {
            const isOpen = openFolderKey === group.key;
            const sortDir = folderSortDirs[group.key] || "DESC";
            const sortedPosts = [...group.posts].sort((a, b) => {
              const dir = sortDir === "DESC" ? -1 : 1;
              if (group.key !== "__root__") {
                const ordA = getPostFolderOrder(a, group.key);
                const ordB = getPostFolderOrder(b, group.key);
                if (ordA != null && ordB != null && ordA !== ordB) {
                  return (ordA - ordB) * dir;
                }
                if (ordA != null && ordB == null) return -1;
                if (ordA == null && ordB != null) return 1;
              }
              const tA = new Date(a.publishedAt || 0).getTime();
              const tB = new Date(b.publishedAt || 0).getTime();
              if (tA !== tB) return (tA - tB) * dir;
              return a.title.localeCompare(b.title);
            });

            return (
              <div
                key={group.key}
                className="overflow-hidden border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3 dark:bg-[#0b1120]">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenFolderKey((prev) => (prev === group.key ? null : group.key))
                    }
                    className="flex flex-1 items-center gap-2.5 text-left"
                  >
                    <FolderOpen className="h-4 w-4 shrink-0 text-[#ff4d00]" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0f172a] dark:text-white">
                      {group.label}
                    </span>
                    <span className="bg-[#0f172a] px-2 py-0.5 font-mono text-[10px] font-bold text-white dark:bg-slate-800">
                      {group.posts.length}
                    </span>
                    <ChevronDown
                      className={`ml-auto h-4 w-4 text-slate-500 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#ff4d00]" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFolderSortDirs((prev) => ({
                          ...prev,
                          [group.key]: sortDir === "DESC" ? "ASC" : "DESC",
                        }));
                      }}
                      className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200"
                    >
                      {sortDir === "DESC" ? (
                        <>
                          <ArrowDownWideNarrow className="h-3.5 w-3.5 text-[#ff4d00]" />
                          <span>High - Low</span>
                        </>
                      ) : (
                        <>
                          <ArrowUpNarrowWide className="h-3.5 w-3.5 text-[#ff4d00]" />
                          <span>Low - High</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {isOpen && (
                  <div className="divide-y divide-slate-200 border-t-2 border-[#0f172a] dark:divide-slate-800 dark:border-slate-700">
                    {sortedPosts.map((item) => {
                      const ord =
                        group.key !== "__root__"
                          ? getPostFolderOrder(item, group.key)
                          : null;
                      return (
                        <div
                          key={item._id}
                          className="flex items-start justify-between gap-4 p-4"
                        >
                          <div>
                            <p className="font-mono text-[10px] font-bold uppercase text-[#ff4d00]">
                              {ord != null ? `#${ord} | ` : ""}
                              {item.category}
                              {" | "}
                              <span
                                className={
                                  item.published
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-slate-400"
                                }
                              >
                                {item.published ? "PUBLISHED" : "DRAFT"}
                              </span>
                            </p>
                            <h2 className="text-base font-bold text-[#0f172a] dark:text-white">
                              {item.title}
                            </h2>
                            {item.excerpt && (
                              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                {item.excerpt}
                              </p>
                            )}
                          </div>
                          <div className="flex shrink-0 gap-2">
                            <button
                              type="button"
                              onClick={() => togglePublish(item)}
                              className="border border-slate-300 p-2 text-slate-700 transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:text-slate-200"
                              title={item.published ? "Unpublish" : "Publish"}
                            >
                              {item.published ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              className="border border-slate-300 p-2 text-slate-700 transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:text-slate-200"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item._id)}
                              className="border border-slate-300 p-2 text-red-500 transition hover:border-red-500 hover:bg-red-500/10 dark:border-slate-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          });
        })()}
      </div>
    </div>
  );
}