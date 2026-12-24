"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Briefcase, Pencil, Trash2, X, Plus } from "lucide-react";
import { ImageUploadInput } from "@/components/admin/ImageUploadInput";
import { useAdminUI } from "@/components/admin/AdminUIProvider";

interface ExpItem {
  _id: string;
  organization: string;
  role: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  summary?: string;
  description?: string;
  highlights?: string[];
  imageUrl?: string;
  order: number;
}

export default function AdminExperiencePage() {
  const { toast, confirm } = useAdminUI();
  const [items, setItems] = useState<ExpItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [organization, setOrganization] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("2026-01");
  const [endDate, setEndDate] = useState("2026-02");
  const [current, setCurrent] = useState(false);
  const [summary, setSummary] = useState("");
  const [highlights, setHighlights] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [order, setOrder] = useState(1);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadItems() {
    setLoading(true);
    try {
      const res = await fetch("/api/experience");
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  function resetForm() {
    setEditingId(null);
    setOrganization("");
    setRole("");
    setLocation("");
    setStartDate("2026-01");
    setEndDate("2026-02");
    setCurrent(false);
    setSummary("");
    setHighlights("");
    setImageUrl("");
    setOrder(items.length + 1);
    setError(null);
  }

  function startEdit(item: ExpItem) {
    setEditingId(item._id);
    setOrganization(item.organization || "");
    setRole(item.role || "");
    setLocation(item.location || "");
    setStartDate(item.startDate || "");
    setEndDate(item.endDate || "");
    setCurrent(Boolean(item.current));
    setSummary(item.summary || item.description || "");
    setHighlights(Array.isArray(item.highlights) ? item.highlights.join("\n") : "");
    setImageUrl(item.imageUrl || "");
    setOrder(Number(item.order) || 1);
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const orgClean = organization.trim();
    const roleClean = role.trim();
    if (!orgClean || !roleClean || !startDate.trim()) {
      setError("Organization, Role, and Start Month are required.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        organization: orgClean,
        role: roleClean,
        location: location.trim(),
        startDate: startDate.trim(),
        endDate: current ? "" : endDate.trim(),
        current,
        summary: summary.trim(),
        highlights: highlights
          .split("\n")
          .map((h) => h.trim())
          .filter(Boolean),
        imageUrl: imageUrl.trim(),
        order: Number(order) || 0,
      };

      const url = editingId ? `/api/experience/${editingId}` : "/api/experience";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        const msg = d.error || "Failed to save experience.";
        setError(msg);
        toast(msg, "error");
        return;
      }

      toast(editingId ? "Experience updated." : "Experience added.", "success");
      resetForm();
      await loadItems();
    } catch {
      setError("Network error while saving.");
      toast("Network error while saving.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const ok = await confirm({
      title: "Delete Experience Entry?",
      description: "This experience entry will be permanently deleted from MongoDB.",
      confirmLabel: "Delete",
    });
    if (!ok) return;

    const res = await fetch(`/api/experience/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Experience deleted.", "success");
      if (editingId === id) resetForm();
      await loadItems();
    } else {
      toast("Failed to delete experience.", "error");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff4d00]">
          CMS // Experience
        </p>
        <h1 className="flex items-center gap-2 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          <Briefcase className="h-6 w-6 text-[#ff4d00]" />
          Manage Experience
        </h1>
      </div>

      {error && (
        <div className="border-2 border-red-500 bg-red-50 px-4 py-2 font-mono text-xs font-bold text-red-700 dark:bg-red-950/40 dark:text-red-400">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 border-2 border-[#0f172a] bg-white p-6 shadow-[6px_6px_0_#0f172a] dark:border-slate-700 dark:bg-[#111827] dark:shadow-[6px_6px_0_#ff4d00] sm:grid-cols-2"
      >
        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Organization ({organization.length}/100)
          </label>
          <input
            required
            maxLength={100}
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="MGC Developments"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Role ({role.length}/100)
          </label>
          <input
            required
            maxLength={100}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="IT Support & Networking Intern"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Start Month
          </label>
          <input
            required
            type="month"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            End Month
          </label>
          <input
            type="month"
            disabled={current}
            value={current ? "" : endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] disabled:opacity-50 dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Location (optional)
          </label>
          <input
            maxLength={120}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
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
            value={order}
            onChange={(e) => setOrder(Number(e.target.value) || 0)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <label className="flex items-center gap-2 font-mono text-xs font-bold text-[#0f172a] dark:text-slate-200 sm:col-span-2">
          <input
            type="checkbox"
            checked={current}
            onChange={(e) => setCurrent(e.target.checked)}
            className="accent-[#ff4d00]"
          />
          Currently Active Role
        </label>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Summary ({summary.length}/600)
          </label>
          <textarea
            rows={3}
            maxLength={600}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Key responsibilities, labs, or deliverables..."
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Highlights / Bullet Points (one per line)
          </label>
          <textarea
            rows={4}
            value={highlights}
            onChange={(e) => setHighlights(e.target.value)}
            placeholder={"Hardware, software, laptop, and printer troubleshooting\nLAN cabling support and internet connectivity diagnostics"}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Detail View Image (optional — URL or Laptop Upload)
          </label>
          <ImageUploadInput
            value={imageUrl}
            onChange={setImageUrl}
            placeholder="https://... or upload image"
          />
        </div>

        <div className="sticky bottom-4 z-40 flex flex-wrap items-center justify-between gap-3 border-2 border-[#0f172a] bg-white/95 px-4 py-3 shadow-[6px_6px_0_#0f172a] backdrop-blur-md dark:border-slate-700 dark:bg-[#0f172a]/95 dark:shadow-[6px_6px_0_#ff4d00] sm:col-span-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {editingId ? "Editing Experience" : "New Experience Entry"}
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
              className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-[#ff4d00] px-5 py-2 font-mono text-xs font-bold uppercase text-white shadow-[4px_4px_0_#0f172a] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {saving ? "Saving..." : editingId ? "Update Experience" : "Add Experience"}
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        {loading ? (
          <p className="font-mono text-xs text-slate-500">Loading...</p>
        ) : items.length === 0 ? (
          <p className="border-2 border-dashed border-slate-300 p-6 font-mono text-xs text-slate-500 dark:border-slate-700">
            No experience records in MongoDB yet. The Experience section on /about is hidden until you add one.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item._id}
              className="flex flex-wrap items-center justify-between gap-4 border-2 border-[#0f172a] bg-white p-4 dark:border-slate-700 dark:bg-[#111827]"
            >
              <div className="flex items-center gap-3">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.role}
                    className="h-12 w-12 shrink-0 border border-slate-300 object-cover dark:border-slate-700"
                  />
                )}
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase text-[#ff4d00]">
                    {item.organization} · {item.startDate} – {item.current ? "PRESENT" : item.endDate || "DONE"}
                  </p>
                  <h3 className="text-base font-black text-[#0f172a] dark:text-white">
                    {item.role}
                  </h3>
                  {item.location && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.location}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="border border-slate-300 p-2 text-slate-600 hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:text-slate-300"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="border border-slate-300 p-2 text-slate-600 hover:border-red-500 hover:text-red-500 dark:border-slate-700 dark:text-slate-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}