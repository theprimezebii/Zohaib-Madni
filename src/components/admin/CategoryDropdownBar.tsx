"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, X, Tag } from "lucide-react";

interface CatOption {
  _id: string;
  name: string;
  isCustom: boolean;
}

export function CategoryDropdownBar({
  scope,
  value,
  onChange,
}: {
  scope: "gallery" | "projects" | "blogs";
  value: string;
  onChange: (nextVal: string) => void;
}) {
  const [options, setOptions] = useState<CatOption[]>([]);
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [openManager, setOpenManager] = useState(false);

  async function load() {
    const res = await fetch(`/api/categories?scope=${scope}&kind=category`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data: CatOption[] = await res.json();
      setOptions(data);
      if (data.length > 0 && !data.some((o) => o.name.toLowerCase() === value.toLowerCase())) {
        onChange(data[0].name);
      }
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope]);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    const clean = newName.trim().toUpperCase();
    if (clean.length < 2 || clean.length > 40) return;

    setAdding(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope, kind: "category", name: clean }),
      });
      if (res.ok) {
        setNewName("");
        await load();
        onChange(clean);
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(opt: CatOption) {
    if (!opt.isCustom) return;
    const res = await fetch(`/api/categories?id=${encodeURIComponent(opt._id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await load();
      if (value.toUpperCase() === opt.name && options.length > 1) {
        onChange(options[0].name);
      }
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
          Category (permanent dropdown)
        </label>
        <button
          type="button"
          onClick={() => setOpenManager((v) => !v)}
          className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[#ff4d00] hover:underline"
        >
          <Tag className="h-3 w-3" />
          {openManager ? "Close Manager" : "+ Manage Categories"}
        </button>
      </div>

      <select
        value={value.toUpperCase()}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm uppercase text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
      >
        {options.map((opt) => (
          <option key={opt._id} value={opt.name}>
            {opt.name}
          </option>
        ))}
      </select>

      {openManager && (
        <div className="space-y-2 border border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-[#0b1120]">
          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              maxLength={40}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New category name..."
              className="flex-1 border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs uppercase text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#111827] dark:text-white"
            />
            <button
              type="submit"
              disabled={adding}
              className="inline-flex items-center gap-1 bg-[#ff4d00] px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-white transition hover:bg-[#0f172a] disabled:opacity-50"
            >
              <Plus className="h-3 w-3" />
              {adding ? "..." : "Add"}
            </button>
          </form>
          <div className="flex flex-wrap gap-1.5">
            {options.map((opt) => (
              <span
                key={opt._id}
                className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0f172a] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200"
              >
                {opt.name}
                {opt.isCustom && (
                  <button
                    type="button"
                    onClick={() => handleDelete(opt)}
                    className="text-red-500 hover:text-red-400"
                    title={`Delete ${opt.name}`}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}