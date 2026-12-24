"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, Pencil, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAdminUI } from "@/components/admin/AdminUIProvider";
import { clampInt } from "@/lib/validation/cms";

interface SkillItem {
  _id: string;
  name: string;
  category: string;
  level: number;
  order?: number;
}

const CATEGORIES = ["Security", "Systems", "Engineering"] as const;

export default function AdminSkillsPage() {
  const { toast, confirm } = useAdminUI();
  const [items, setItems] = useState<SkillItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Security");
  const [level, setLevel] = useState(85);
  const [order, setOrder] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/skills", { cache: "no-store" });
    if (res.ok) setItems(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setCategory("Security");
    setLevel(85);
    setOrder(items.length + 1);
  }

  function startEdit(item: SkillItem) {
    setEditingId(item._id);
    setName(item.name || "");
    const matched = CATEGORIES.find((c) => c.toLowerCase() === String(item.category || "").toLowerCase());
    setCategory(matched || "Security");
    setLevel(clampInt(item.level ?? 80, 0, 100, 80));
    setOrder(clampInt(item.order ?? 1, 0, 999, 1));
    setError(null);
    setNotice(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const nameClean = name.trim();
    const safeLevel = clampInt(level, 0, 100, 80);
    const safeOrder = clampInt(order, 0, 999, 1);

    if (nameClean.length < 2 || nameClean.length > 80) {
      setError("Skill name must be 2-80 characters."); toast(String("Skill name must be 2-80 characters."), "error");
      return;
    }

    setSaving(true);
    try {
      const payload = { name: nameClean, category, level: safeLevel, order: safeOrder };
      const url = editingId ? `/api/skills/${editingId}` : "/api/skills";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Failed to save skill."); toast(String(data?.error || "Failed to save skill."), "error");
        return;
      }
      setNotice(editingId ? "Skill updated." : "Skill added."); toast(String(editingId ? "Skill updated." : "Skill added."), "success");
      resetForm();
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const ok = await confirm({
      title: "Delete Skill?",
      description: "This skill will be permanently deleted from MongoDB.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    setError(null);
    const res = await fetch(`/api/skills/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) resetForm();
      setNotice("Skill deleted."); toast(String("Skill deleted."), "success");
      await load();
    } else {
      setError("Could not delete skill."); toast(String("Could not delete skill."), "error");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff4d00]">
          CMS // Skills
        </p>
        <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          Manage Skills Matrix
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
            Skill Name ({name.length}/80)
          </label>
          <input
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Wireshark / tshark"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Domain Category
          </label>
          <select
            value={category}
            onChange={(e) =>
              setCategory(
                CATEGORIES.includes(e.target.value as (typeof CATEGORIES)[number])
                  ? (e.target.value as (typeof CATEGORIES)[number])
                  : "Security"
              )
            }
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Tier Score (85+ = CORE, &lt;85 = PROFICIENT): {level}
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={level}
            onChange={(e) => setLevel(clampInt(e.target.value, 0, 100, 80))}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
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

        <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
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
            {saving ? "Saving..." : editingId ? "Update Skill" : "Add Skill"}
          </button>
        </div>
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item._id}
            className="flex items-center justify-between gap-4 border-2 border-[#0f172a] bg-white p-4 dark:border-slate-700 dark:bg-[#111827]"
          >
            <div>
              <p className="font-mono text-[10px] font-bold uppercase text-[#ff4d00]">
                {item.category} · {item.level >= 85 ? "CORE" : "PROFICIENT"}
              </p>
              <h2 className="text-base font-bold text-[#0f172a] dark:text-white">{item.name}</h2>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="border border-slate-300 p-2 text-slate-700 transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:text-slate-200"
                aria-label={`Edit ${item.name}`}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                className="border border-slate-300 p-2 text-red-500 transition hover:border-red-500 hover:bg-red-500/10 dark:border-slate-700"
                aria-label={`Delete ${item.name}`}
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



