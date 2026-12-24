"use client";

import { useState, type FormEvent } from "react";
import { Plus, X, Tag, FolderTree } from "lucide-react";

export interface TaxOption {
  _id: string;
  name: string;
  isCustom: boolean;
}

export function TaxonomyManager({
  scope,
  kind,
  title,
  placeholder,
  options,
  onRefresh,
  onSelect,
}: {
  scope: "gallery" | "projects" | "blogs";
  kind: "category" | "event" | "subevent";
  title: string;
  placeholder: string;
  options: TaxOption[];
  onRefresh: () => Promise<void>;
  onSelect?: (name: string) => void;
}) {
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setErr("");
    const raw = newName.trim();
    const clean = kind === "category" ? raw.toUpperCase() : raw;
    if (clean.length < 2 || clean.length > 120) {
      setErr("Enter 2 to 120 characters.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope, kind, name: clean }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErr(data?.error || "Failed to save.");
        return;
      }
      setNewName("");
      await onRefresh();
      if (onSelect) onSelect(clean);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(opt: TaxOption) {
    if (!opt.isCustom) return;
    const res = await fetch(`/api/categories?id=${encodeURIComponent(opt._id)}`, {
      method: "DELETE",
    });
    if (res.ok) await onRefresh();
  }

  return (
    <div className="space-y-3 border-2 border-[#0f172a] bg-white p-4 dark:border-slate-700 dark:bg-[#111827]">
      <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0f172a] dark:text-slate-100">
        {kind === "subevent" ? (
          <FolderTree className="h-3.5 w-3.5 text-[#ff4d00]" />
        ) : (
          <Tag className="h-3.5 w-3.5 text-[#ff4d00]" />
        )}
        {title}
      </p>

      <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
        <input
          maxLength={120}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={placeholder}
          className="min-w-[220px] flex-1 border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-[#ff4d00] px-4 py-2 font-mono text-xs font-bold uppercase text-white transition hover:bg-[#0f172a] disabled:opacity-50 dark:border-slate-600"
        >
          <Plus className="h-3.5 w-3.5" />
          {saving ? "Adding..." : "Add Permanently"}
        </button>
      </form>

      {err && <p className="font-mono text-[11px] text-red-500">{err}</p>}

      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <span
            key={opt._id}
            className="inline-flex items-center gap-1.5 border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#0f172a] dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-200"
          >
            {opt.name}
            {opt.isCustom && (
              <button
                type="button"
                onClick={() => handleDelete(opt)}
                className="text-red-500 hover:text-red-400"
                title={`Delete ${opt.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}