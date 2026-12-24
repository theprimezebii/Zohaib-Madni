"use client";

import { ImageUploadInput } from "@/components/admin/ImageUploadInput";
import { useAdminUI } from "@/components/admin/AdminUIProvider";

import { useEffect, useState, type FormEvent } from "react";
import {
  Plus,
  Trash2,
  Pencil,
  X,
  Star,
  AlertCircle,
  CheckCircle2,
  Images,
  Tag,
  FolderOpen,
  Layers,
} from "lucide-react";
import {
  normalizeSafeUrl,
  isValidDateInput,
  parseCsvTags,
  clampInt,
} from "@/lib/validation/cms";

interface TaxOption {
  _id: string;
  name: string;
  isCustom: boolean;
}

type TaxKind = "category" | "event" | "subevent";

interface GalleryRecord {
  _id: string;
  title: string;
  caption: string;
  imageUrl: string;
  category: string;
  eventName?: string;
  subEvent?: string;
  eventDate: string;
  location: string;
  tags: string[];
  featured: boolean;
  order: number;
}

const EMPTY_FORM = {
  title: "",
  imageUrl: "",
  category: "EVENTS",
  eventName: "",
  subEvent: "",
  eventDate: "",
  location: "",
  tags: "",
  caption: "",
  featured: false,
  order: 0,
};

export default function AdminGalleryPage() {
  const { toast, confirm } = useAdminUI();
  const [items, setItems] = useState<GalleryRecord[]>([]);
  const [categories, setCategories] = useState<TaxOption[]>([]);
  const [events, setEvents] = useState<TaxOption[]>([]);
  const [subEvents, setSubEvents] = useState<TaxOption[]>([]);

  const [taxTab, setTaxTab] = useState<TaxKind>("category");
  const [newTaxName, setNewTaxName] = useState("");
  const [addingTax, setAddingTax] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function loadTaxonomy() {
    const [catRes, evRes, subRes] = await Promise.all([
      fetch("/api/categories?scope=gallery&kind=category", { cache: "no-store" }),
      fetch("/api/categories?scope=gallery&kind=event", { cache: "no-store" }),
      fetch("/api/categories?scope=gallery&kind=subevent", { cache: "no-store" }),
    ]);
    if (catRes.ok) setCategories(await catRes.json());
    if (evRes.ok) setEvents(await evRes.json());
    if (subRes.ok) setSubEvents(await subRes.json());
  }

  async function loadItems() {
    setLoading(true);
    try {
      const res = await fetch("/api/gallery", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTaxonomy();
    loadItems();
  }, []);

  async function handleAddTax(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const raw = newTaxName.trim();
    const clean = taxTab === "category" ? raw.toUpperCase() : raw;
    if (clean.length < 2 || clean.length > 60) {
      setError("Name must be between 2 and 60 characters."); toast(String("Name must be between 2 and 60 characters."), "error");
      return;
    }

    setAddingTax(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope: "gallery", kind: taxTab, name: clean }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Could not save item."); toast(String(data?.error || "Could not save item."), "error");
        return;
      }
      setNewTaxName("");
      await loadTaxonomy();

      if (taxTab === "category") setForm((p) => ({ ...p, category: clean }));
      if (taxTab === "event") setForm((p) => ({ ...p, eventName: clean }));
      if (taxTab === "subevent") setForm((p) => ({ ...p, subEvent: clean }));

      setNotice(`Added "${clean}" permanently to the ${taxTab} dropdown.`); toast(String(`Added "${clean}" permanently to the ${taxTab} dropdown.`), "success");
    } finally {
      setAddingTax(false);
    }
  }

  async function handleDeleteTax(opt: TaxOption, kind: TaxKind) {
    const ok = await confirm({
      title: "Delete Taxonomy Option?",
      description: "This category/tag option will be permanently deleted.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    if (!opt.isCustom) return;
    setError(null);
    const res = await fetch(`/api/categories?id=${encodeURIComponent(opt._id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadTaxonomy();
      if (kind === "category" && form.category === opt.name) {
        setForm((p) => ({ ...p, category: "EVENTS" }));
      }
      if (kind === "event" && form.eventName === opt.name) {
        setForm((p) => ({ ...p, eventName: "" }));
      }
      if (kind === "subevent" && form.subEvent === opt.name) {
        setForm((p) => ({ ...p, subEvent: "" }));
      }
      setNotice(`Removed "${opt.name}".`); toast(String(`Removed "${opt.name}".`), "success");
    } else {
      setError("Could not delete item."); toast(String("Could not delete item."), "error");
    }
  }

  function startEdit(item: GalleryRecord) {
    setEditingId(item._id);
    setForm({
      title: item.title || "",
      imageUrl: item.imageUrl || "",
      category: item.category || "EVENTS",
      eventName: item.eventName || "",
      subEvent: item.subEvent || "",
      eventDate: item.eventDate || "",
      location: item.location || "",
      tags: Array.isArray(item.tags) ? item.tags.join(", ") : "",
      caption: item.caption || "",
      featured: Boolean(item.featured),
      order: clampInt(item.order ?? 0, 0, 999, 0),
    });
    setError(null);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: items.length + 1 });
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const titleClean = form.title.trim();
    const catClean = form.category.trim().toUpperCase();
    const eventClean = form.eventName.trim();
    const subClean = form.subEvent.trim();
    const locClean = form.location.trim();
    const capClean = form.caption.trim();
    const urlCheck = normalizeSafeUrl(form.imageUrl);
    const tagList = parseCsvTags(form.tags, 10, 28);
    const safeOrder = clampInt(form.order, 0, 999, 0);

    if (titleClean.length < 2 || titleClean.length > 100) {
      setError("Title must be between 2 and 100 characters."); toast(String("Title must be between 2 and 100 characters."), "error");
      return;
    }
    if (!urlCheck.ok || !urlCheck.value) {
      setError(urlCheck.error || "Enter a valid image URL (https://...)."); toast(String(urlCheck.error || "Enter a valid image URL (https://...)."), "error");
      return;
    }
    if (catClean.length < 2 || catClean.length > 40) {
      setError("Select or create a valid category."); toast(String("Select or create a valid category."), "error");
      return;
    }
    if (form.eventDate && !isValidDateInput(form.eventDate)) {
      setError("Event Date must be a valid YYYY-MM calendar selection."); toast(String("Event Date must be a valid YYYY-MM calendar selection."), "error");
      return;
    }
    if (capClean.length > 320) {
      setError("Caption cannot exceed 320 characters."); toast(String("Caption cannot exceed 320 characters."), "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: titleClean,
        imageUrl: urlCheck.value,
        category: catClean,
        eventName: eventClean,
        subEvent: subClean,
        eventDate: form.eventDate,
        location: locClean,
        tags: tagList,
        caption: capClean,
        featured: form.featured,
        order: safeOrder,
      };
      const url = editingId ? `/api/gallery/${editingId}` : "/api/gallery";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Failed to save gallery item."); toast(String(data?.error || "Failed to save gallery item."), "error");
        return;
      }
      setNotice(
        editingId
          ? "Gallery item updated and synced to /gallery."
          : "Gallery item added and synced to /gallery."
      ); toast(String(
        editingId
          ? "Gallery item updated and synced to /gallery."
          : "Gallery item added and synced to /gallery."
      ), "success");
      resetForm();
      await loadItems();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const ok = await confirm({
      title: "Delete Gallery Item?",
      description: "This gallery item will be permanently deleted from MongoDB.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    setError(null);
    const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) resetForm();
      setNotice("Gallery item deleted."); toast(String("Gallery item deleted."), "success");
      await loadItems();
    } else {
      setError("Could not delete gallery item."); toast(String("Could not delete gallery item."), "error");
    }
  }

  const activeList =
    taxTab === "category" ? categories : taxTab === "event" ? events : subEvents;

  const taxPlaceholder =
    taxTab === "category"
      ? "New category (e.g. WORKSHOPS)"
      : taxTab === "event"
        ? "New event album (e.g. AI Hackathon 2026)"
        : "New sub-event (e.g. Day 03, Awards)";

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff4d00]">
          CMS // Gallery
        </p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          <Images className="h-6 w-6 text-[#ff4d00]" />
          Manage Field Gallery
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

      {/* Permanent 3-Tab Taxonomy Manager */}
      <div className="space-y-4 border-2 border-[#0f172a] bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setTaxTab("category")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
              taxTab === "category"
                ? "bg-[#ff4d00] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#0b1120] dark:text-slate-300"
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setTaxTab("event")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
              taxTab === "event"
                ? "bg-[#ff4d00] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#0b1120] dark:text-slate-300"
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Event Albums ({events.length})
          </button>
          <button
            type="button"
            onClick={() => setTaxTab("subevent")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
              taxTab === "subevent"
                ? "bg-[#ff4d00] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#0b1120] dark:text-slate-300"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Sub-Events ({subEvents.length})
          </button>
        </div>

        <form onSubmit={handleAddTax} className="flex flex-wrap gap-2">
          <input
            maxLength={60}
            value={newTaxName}
            onChange={(e) => setNewTaxName(e.target.value)}
            placeholder={taxPlaceholder}
            className="min-w-[240px] flex-1 border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
          <button
            type="submit"
            disabled={addingTax}
            className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-[#ff4d00] px-4 py-2 font-mono text-xs font-bold uppercase text-white transition hover:bg-[#0f172a] disabled:opacity-50 dark:border-slate-600"
          >
            <Plus className="h-3.5 w-3.5" />
            {addingTax ? "Saving..." : `Add ${taxTab === "event" ? "Event" : taxTab === "subevent" ? "Sub-Event" : "Category"}`}
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {activeList.length === 0 ? (
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              No saved items yet â€” add one above and it will stay in the dropdown permanently.
            </p>
          ) : (
            activeList.map((opt) => (
              <span
                key={opt._id}
                className="inline-flex items-center gap-1.5 border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#0f172a] dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-200"
              >
                {opt.name}
                {opt.isCustom && (
                  <button
                    type="button"
                    onClick={() => handleDeleteTax(opt, taxTab)}
                    className="text-red-500 hover:text-red-400"
                    title={`Delete ${opt.name}`}
                    aria-label={`Delete ${opt.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            ))
          )}
        </div>
      </div>

      {/* Add / Edit Gallery Item Form */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-4 border-2 border-[#0f172a] bg-white p-6 dark:border-slate-700 dark:bg-[#111827] sm:grid-cols-2"
      >
        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Title ({form.title.length}/100)
          </label>
          <input
            required
            maxLength={100}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Opening Keynote Hall"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Image URL (https://...)
          </label>
                    <ImageUploadInput
            required
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
            placeholder="https://images.unsplash.com/... or upload"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Category (permanent dropdown)
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm uppercase text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          >
            {categories.map((cat) => (
              <option key={cat._id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Event / Album Name (permanent dropdown)
          </label>
          <select
            value={form.eventName}
            onChange={(e) => setForm({ ...form, eventName: e.target.value })}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          >
            <option value="">â€” No Event Album â€”</option>
            {events.map((ev) => (
              <option key={ev._id} value={ev.name}>
                {ev.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Sub-Event / Subcategory (permanent dropdown)
          </label>
          <select
            value={form.subEvent}
            onChange={(e) => setForm({ ...form, subEvent: e.target.value })}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          >
            <option value="">â€” None â€”</option>
            {subEvents.map((sub) => (
              <option key={sub._id} value={sub.name}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Event Month (optional)
          </label>
          <input
            type="month"
            min="1970-01"
            max="2100-12"
            value={form.eventDate}
            onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Location (optional)
          </label>
          <input
            maxLength={80}
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="Rawalpindi, Pakistan"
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
            value={form.order}
            onChange={(e) =>
              setForm({ ...form, order: clampInt(e.target.value, 0, 999, 0) })
            }
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Tags (comma-separated, max 10)
          </label>
          <input
            maxLength={200}
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="Hackathon, Day 01, Keynote"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Caption ({form.caption.length}/320)
          </label>
          <textarea
            rows={2}
            maxLength={320}
            value={form.caption}
            onChange={(e) => setForm({ ...form, caption: e.target.value })}
            placeholder="Short description for lightbox and featured cards..."
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <label className="flex items-center gap-2 font-mono text-xs font-bold text-[#0f172a] dark:text-slate-200">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            className="accent-[#ff4d00]"
          />
          Featured (Top 3 shown on /gallery)
        </label>

        <div className="flex flex-wrap justify-end gap-2">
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
            {saving ? "Saving..." : editingId ? "Update Item" : "Add Item"}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="font-mono text-xs uppercase text-slate-500 dark:text-slate-400">
          Loading gallery records...
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between overflow-hidden border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827]"
            >
              <div className="relative flex aspect-[16/10] items-center justify-center bg-slate-100 p-2 dark:bg-[#0b1120]">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="max-h-full max-w-full object-contain"
                />
                {item.featured && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 bg-[#ff4d00] px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                    <Star className="h-2.5 w-2.5" />
                    FEATURED
                  </span>
                )}
              </div>
              <div className="flex items-start justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="truncate font-mono text-[10px] font-bold uppercase text-[#ff4d00]">
                    {item.category}
                    {item.eventName ? ` Â· ${item.eventName}` : ""}
                    {item.subEvent ? ` / ${item.subEvent}` : ""}
                  </p>
                  <h2 className="truncate text-sm font-bold text-[#0f172a] dark:text-white">
                    {item.title}
                  </h2>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="border border-slate-300 p-1.5 text-slate-700 transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:text-slate-200"
                    aria-label={`Edit ${item.title}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    className="border border-slate-300 p-1.5 text-red-500 transition hover:border-red-500 hover:bg-red-500/10 dark:border-slate-700"
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}



