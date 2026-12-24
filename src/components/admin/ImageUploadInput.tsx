"use client";

import { useRef, useState } from "react";
import { Upload, Loader2, X } from "lucide-react";

interface ImageUploadInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export function ImageUploadInput({
  value,
  onChange,
  placeholder = "https://... or upload from laptop",
  required = false,
  className = "",
}: ImageUploadInputProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Upload failed.");
        return;
      }
      onChange(data.url);
    } catch {
      setErr("Network error while uploading.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="inline-flex shrink-0 items-center gap-1.5 border-2 border-[#0f172a] bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] disabled:opacity-50 dark:border-slate-600 dark:bg-[#0f172a] dark:text-white dark:hover:border-[#ff4d00] dark:hover:text-[#ff4d00]"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Uploading
            </>
          ) : (
            <>
              <Upload className="h-3.5 w-3.5" />
              Upload
            </>
          )}
        </button>
        {value && (
          <button
            type="button"
            title="Clear image"
            onClick={() => onChange("")}
            className="inline-flex shrink-0 items-center border border-slate-300 bg-white p-2 text-slate-500 transition hover:border-red-500 hover:text-red-500 dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-400"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {err && <p className="font-mono text-[11px] text-red-500">{err}</p>}

      {value && /\.pdf(\?|$)/i.test(value) ? (
        <div className="inline-flex items-center gap-3 border border-slate-300 bg-slate-100 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0b1120]">
          <span className="bg-[#ff4d00] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">PDF</span>
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#0f172a] underline hover:text-[#ff4d00] dark:text-slate-200"
          >
            Open PDF Document
          </a>
        </div>
      ) : value ? (
        <div className="inline-block overflow-hidden border border-slate-300 bg-slate-100 p-1 dark:border-slate-700 dark:bg-[#0b1120]">
          <img
            src={value}
            alt="Preview"
            className="h-20 w-auto max-w-[240px] object-contain"
          />
        </div>
      ) : null}
    </div>
  );
}