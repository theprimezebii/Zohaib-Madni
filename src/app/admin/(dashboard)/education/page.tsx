"use client";

import { useEffect, useState } from "react";
import { GraduationCap, Pencil, Trash2, X, Plus } from "lucide-react";
import { ImageUploadInput } from "@/components/admin/ImageUploadInput";

interface EducationItem {
  _id: string;
  degree: string;
  institution: string;
  period: string;
  grade: string;
  summary: string;
  highlights: string[];
  imageUrl?: string;
  order: number;
}

export default function AdminEducationPage() {
  const [items, setItems] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [degree, setDegree] = useState("");
  const [institution, setInstitution] = useState("");
  const [period, setPeriod] = useState("");
  const [grade, setGrade] = useState("");
  const [summary, setSummary] = useState("");
  const [highlights, setHighlights] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [order, setOrder] = useState(0);
  const [saving, setSaving] = useState(false);

  async function loadItems() {
    setLoading(true);
    try {
      const res = await fetch("/api/education");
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
    setDegree("");
    setInstitution("");
    setPeriod("");
    setGrade("");
    setSummary("");
    setHighlights("");
    setImageUrl("");
    setOrder(items.length + 1);
  }

  function startEdit(item: EducationItem) {
    setEditingId(item._id);
    setDegree(item.degree || "");
    setInstitution(item.institution || "");
    setPeriod(item.period || "");
    setGrade(item.grade || "");
    setSummary(item.summary || "");
    setHighlights(Array.isArray(item.highlights) ? item.highlights.join("\n") : "");
    setImageUrl(item.imageUrl || "");
    setOrder(Number(item.order) || 0);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        degree: degree.trim(),
        institution: institution.trim(),
        period: period.trim(),
        grade: grade.trim(),
        summary: summary.trim(),
        highlights: highlights
          .split("\n")
          .map((h) => h.trim())
          .filter(Boolean),
        imageUrl: imageUrl.trim(),
        order: Number(order) || 0,
      };
      const url = editingId ? `/api/education/${editingId}` : "/api/education";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        resetForm();
        await loadItems();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this education entry?")) return;
    const res = await fetch(`/api/education/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) resetForm();
      await loadItems();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff4d00]">
          CMS // Education
        </p>
        <h1 className="flex items-center gap-2 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          <GraduationCap className="h-6 w-6 text-[#ff4d00]" />
          Manage Academic Foundation
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 border-2 border-[#0f172a] bg-white p-6 shadow-[6px_6px_0_#0f172a] dark:border-slate-700 dark:bg-[#111827] dark:shadow-[6px_6px_0_#ff4d00] sm:grid-cols-2"
      >
        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
            Degree / Program
          </label>
          <input
            required
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            placeholder="BS Software Engineering"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
            Institution
          </label>
          <input
            required
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="UIIT, PMAS-Arid Agriculture University, Rawalpindi"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
            Period
          </label>
          <input
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder="2023 – 2027"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
            Grade / CGPA
          </label>
          <input
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            placeholder="CGPA: 3.51 / 4.00"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
            Summary
          </label>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
            Highlights (one per line)
          </label>
          <textarea
            rows={3}
            value={highlights}
            onChange={(e) => setHighlights(e.target.value)}
            placeholder="Final Year Project: GuardLoop"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
            Campus / Transcript Image (optional — URL or Laptop Upload)
          </label>
          <ImageUploadInput
            value={imageUrl}
            onChange={setImageUrl}
            placeholder="https://... or upload image"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
            Display Order
          </label>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(Number(e.target.value) || 0)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div className="flex items-end justify-end gap-2">
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 border border-slate-400 px-4 py-2 font-mono text-xs font-bold uppercase dark:border-slate-600 dark:text-white"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-[#ff4d00] px-5 py-2 font-mono text-xs font-bold uppercase text-white shadow-[4px_4px_0_#0f172a] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Saving..." : editingId ? "Update Education" : "Add Education"}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {loading ? (
          <p className="font-mono text-xs text-slate-500">Loading...</p>
        ) : items.length === 0 ? (
          <p className="border-2 border-dashed border-slate-300 p-6 font-mono text-xs text-slate-500 dark:border-slate-700">
            No education records in MongoDB yet. The public /about page shows the 2 fallback entries until you add your first record here.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item._id}
              className="flex flex-wrap items-center justify-between gap-4 border-2 border-[#0f172a] bg-white p-4 dark:border-slate-700 dark:bg-[#111827]"
            >
              <div>
                <p className="font-mono text-[10px] font-bold uppercase text-[#ff4d00]">
                  {item.period || "EDUCATION"} {item.grade ? `· ${item.grade}` : ""}
                </p>
                <h3 className="text-base font-black text-[#0f172a] dark:text-white">
                  {item.degree}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.institution}
                </p>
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