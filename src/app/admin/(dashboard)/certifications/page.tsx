"use client";
import { ImageUploadInput } from "@/components/admin/ImageUploadInput";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, Pencil, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAdminUI } from "@/components/admin/AdminUIProvider";
import { isValidDateInput, normalizeSafeUrl, clampInt } from "@/lib/validation/cms";

interface CertItem {
  _id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
  imageUrl?: string;
  category?: string;
  order?: number;
}

export default function AdminCertificationsPage() {
  const { toast, confirm } = useAdminUI();
  const [items, setItems] = useState<CertItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issueDate, setIssueDate] = useState("2026-11");
  const [credentialUrl, setCredentialUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [category, setCategory] = useState("Cybersecurity");
  const [order, setOrder] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/certifications", { cache: "no-store" });
    if (res.ok) setItems(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setIssuer("");
    setIssueDate("2026-11");
    setCredentialUrl("");
    setImageUrl("");
    setCategory("Cybersecurity");
    setOrder(items.length + 1);
  }

  function startEdit(item: CertItem) {
    setEditingId(item._id);
    setTitle(item.title || "");
    setIssuer(item.issuer || "");
    setIssueDate(/^\d{4}-\d{2}/.test(item.issueDate || "") ? item.issueDate.slice(0, 7) : "2026-01");
    setCredentialUrl(item.credentialUrl || "");
    setImageUrl(item.imageUrl || "");
    setCategory(item.category || "Cybersecurity");
    setOrder(clampInt(item.order ?? 1, 0, 999, 1));
    setError(null);
    setNotice(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const titleClean = title.trim();
    const issuerClean = issuer.trim();
    const catClean = category.trim() || "Cybersecurity";
    const urlCheck = normalizeSafeUrl(credentialUrl);

    if (titleClean.length < 3 || titleClean.length > 140) {
      setError("Title must be 3-140 characters."); toast(String("Title must be 3-140 characters."), "error");
      return;
    }
    if (issuerClean.length < 2 || issuerClean.length > 100) {
      setError("Issuer must be 2-100 characters."); toast(String("Issuer must be 2-100 characters."), "error");
      return;
    }
    if (!isValidDateInput(issueDate)) {
      setError("Issue date must be a valid YYYY-MM calendar selection."); toast(String("Issue date must be a valid YYYY-MM calendar selection."), "error");
      return;
    }
    if (!urlCheck.ok) {
      setError(urlCheck.error || "Invalid credential URL."); toast(String(urlCheck.error || "Invalid credential URL."), "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: titleClean,
        issuer: issuerClean,
        issueDate,
        credentialUrl: urlCheck.value,
        imageUrl: imageUrl.trim(),
        category: catClean,
        order: clampInt(order, 0, 999, 1),
      };
      const url = editingId ? `/api/certifications/${editingId}` : "/api/certifications";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Failed to save certification."); toast(String(data?.error || "Failed to save certification."), "error");
        return;
      }
      setNotice(editingId ? "Certification updated." : "Certification added."); toast(String(editingId ? "Certification updated." : "Certification added."), "success");
      resetForm();
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const ok = await confirm({
      title: "Delete Certification?",
      description: "This certification will be permanently deleted from MongoDB.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    setError(null);
    const res = await fetch(`/api/certifications/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) resetForm();
      setNotice("Certification deleted."); toast(String("Certification deleted."), "success");
      await load();
    } else {
      setError("Could not delete certification."); toast(String("Could not delete certification."), "error");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff4d00]">
          CMS // Certifications
        </p>
        <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          Manage Certifications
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
            Title ({title.length}/140)
          </label>
          <input
            required
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Cisco Network Technician Career Path"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Issuer ({issuer.length}/100)
          </label>
          <input
            required
            maxLength={100}
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            placeholder="Cisco Networking Academy"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Issue Month
          </label>
          <input
            type="month"
            required
            min="1970-01"
            max="2100-12"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Category
          </label>
          <input
            maxLength={40}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Cybersecurity"
            className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
            Credential URL (https://...)
          </label>
          <input
            type="url"
            maxLength={240}
            value={credentialUrl}
            onChange={(e) => setCredentialUrl(e.target.value)}
            placeholder="https://credly.com/..."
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
            Certificate Image (optional — URL or Laptop Upload)
          </label>
          <ImageUploadInput
            value={imageUrl}
            onChange={setImageUrl}
            placeholder="https://... or upload certificate scan"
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
            {saving ? "Saving..." : editingId ? "Update Certification" : "Add Certification"}
          </button>
        </div>
      </form>

      <div className="grid gap-3">
        {items.map((item) => (
          <div
            key={item._id}
            className="flex items-start justify-between gap-4 border-2 border-[#0f172a] bg-white p-4 dark:border-slate-700 dark:bg-[#111827]"
          >
            <div>
              <p className="font-mono text-[10px] font-bold uppercase text-[#ff4d00]">
                {item.issuer} · {item.issueDate} · {item.category || "Cybersecurity"}
              </p>
              <h2 className="text-base font-bold text-[#0f172a] dark:text-white">{item.title}</h2>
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

