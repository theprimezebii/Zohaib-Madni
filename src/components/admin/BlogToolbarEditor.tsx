"use client";

import { useRef, useState } from "react";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Code,
  TerminalSquare,
  Link2,
  Image as ImageIcon,
  Upload,
  Loader2,
  Quote,
  Eye,
  Pencil,
  Table,
} from "lucide-react";
import { BlogContentRenderer } from "@/components/public/BlogContentRenderer";

interface BlogToolbarEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function BlogToolbarEditor({
  value,
  onChange,
  placeholder = "Write your briefing or writeup...",
}: BlogToolbarEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImg, setUploadingImg] = useState(false);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Image upload failed.");
        return;
      }
      const el = textareaRef.current;
      const start = el ? el.selectionStart : value.length;
      const end = el ? el.selectionEnd : value.length;
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      const md = `\n![${alt}](${data.url})\n`;
      const next = value.slice(0, start) + md + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        if (el) {
          el.focus();
          const pos = start + md.length;
          el.setSelectionRange(pos, pos);
        }
      });
    } catch {
      alert("Network error while uploading image.");
    } finally {
      setUploadingImg(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function wrapSelection(before: string, after: string, fallbackText: string) {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallbackText;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function insertLinePrefix(prefix: string, fallbackText: string) {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallbackText;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const needsNewline = start > lineStart && value.slice(lineStart, start).trim().length > 0;
    const block = (needsNewline ? "\n" : "") + prefix + selected;
    const next = value.slice(0, start) + block + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + (needsNewline ? 1 : 0) + prefix.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  }


  function insertTable() {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const template = "\n| Column 1 | Column 2 | Column 3 |\n| --- | --- | --- |\n| Value 1 | Value 2 | Value 3 |\n| Value 4 | Value 5 | Value 6 |\n";
    const next = value.slice(0, start) + template + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 3, start + 11);
    });
  }
  function insertCopyBlock() {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || "nmap -sV -sC target.local";
    const block = `\n\`\`\`bash\n${selected}\n\`\`\`\n`;
    const next = value.slice(0, start) + block + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const innerStart = start + 9;
      el.setSelectionRange(innerStart, innerStart + selected.length);
    });
  }

  const btnCls =
    "inline-flex items-center gap-1 border border-slate-300 bg-white px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-200 dark:hover:border-[#ff4d00] dark:hover:text-[#ff4d00]";

  return (
    <div className="border border-slate-300 bg-white dark:border-slate-700 dark:bg-[#0b1120]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-slate-100 px-2 py-1.5 dark:border-slate-700 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            title="Heading 2"
            onClick={() => insertLinePrefix("## ", "Section Heading")}
            className={btnCls}
          >
            <Heading2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Heading 3"
            onClick={() => insertLinePrefix("### ", "Subheading")}
            className={btnCls}
          >
            <Heading3 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Bold"
            onClick={() => wrapSelection("**", "**", "bold text")}
            className={btnCls}
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Italic"
            onClick={() => wrapSelection("*", "*", "italic text")}
            className={btnCls}
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Inline Code"
            onClick={() => wrapSelection("`", "`", "command")}
            className={btnCls}
          >
            <Code className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Bullet List"
            onClick={() => insertLinePrefix("- ", "List item")}
            className={btnCls}
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Numbered List"
            onClick={() => insertLinePrefix("1. ", "Step one")}
            className={btnCls}
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Quote"
            onClick={() => insertLinePrefix("> ", "Key note or quote")}
            className={btnCls}
          >
            <Quote className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Link"
            onClick={() => wrapSelection("[", "](https://example.com)", "link label")}
            className={btnCls}
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Image from URL"
            onClick={() => wrapSelection("![", "](https://example.com/image.png)", "Caption")}
            className={btnCls}
          >
            <ImageIcon className="h-3.5 w-3.5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingImg}
            title="Upload Image from Laptop"
            onClick={() => fileInputRef.current?.click()}
            className={btnCls}
          >
            {uploadingImg ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            Upload Img
          </button>
          <button
            type="button"
            title="One-Click Copy Terminal Block"
            onClick={insertCopyBlock}
            className="inline-flex items-center gap-1 border border-[#ff4d00] bg-[#ff4d00]/10 px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#ff4d00] transition hover:bg-[#ff4d00] hover:text-white"
          >
            <TerminalSquare className="h-3.5 w-3.5" />
            Copy Box
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPreview(false)}
            className={`inline-flex items-center gap-1 border px-2 py-1 font-mono text-[10px] font-bold uppercase transition ${
              !preview
                ? "border-[#0f172a] bg-[#0f172a] text-white dark:border-[#ff4d00] dark:bg-[#ff4d00]"
                : "border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-300"
            }`}
          >
            <Pencil className="h-3 w-3" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setPreview(true)}
            className={`inline-flex items-center gap-1 border px-2 py-1 font-mono text-[10px] font-bold uppercase transition ${
              preview
                ? "border-[#0f172a] bg-[#0f172a] text-white dark:border-[#ff4d00] dark:bg-[#ff4d00]"
                : "border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-300"
            }`}
          >
            <Eye className="h-3 w-3" />
            Preview
          </button>
        </div>
      </div>

      {/* Editor / Live Preview */}
      {preview ? (
        <div className="min-h-[240px] max-h-[520px] overflow-y-auto px-4 py-4">
          {value.trim() ? (
            <BlogContentRenderer content={value} />
          ) : (
            <p className="font-mono text-xs text-slate-400">Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          required
          rows={10}
          minLength={20}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-slate-50 px-3 py-2 font-mono text-sm text-[#0f172a] outline-none focus:bg-white dark:bg-[#0b1120] dark:text-white dark:focus:bg-[#0b1120]"
        />
      )}
    </div>
  );
}
