"use client";

import { useState, type ReactNode } from "react";
import { Copy, Check } from "lucide-react";

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  }

  return (
    <div className="my-5 overflow-hidden border-2 border-[#0f172a] bg-[#0b1120] dark:border-slate-700">
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#111827] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest">
        <span className="text-[#ff4d00]">{lang || "TERMINAL"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-200 transition hover:border-[#ff4d00] hover:text-[#ff4d00]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text: string): ReactNode[] {
  // Matches: **bold**, *italic*, `code`, [label](url), ![alt](url)
  const tokenRegex =
    /(!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    // Inline image
    const imgMatch = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      return (
        <figure key={idx} className="my-5 overflow-hidden border-2 border-[#0f172a] dark:border-slate-700">
          <img
            src={imgMatch[2]}
            alt={imgMatch[1] || "Blog visual"}
            className="w-full object-cover"
          />
          {imgMatch[1] && (
            <figcaption className="border-t border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-[#0b1120] dark:text-slate-400">
              {imgMatch[1]}
            </figcaption>
          )}
        </figure>
      );
    }

    // Link
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#ff4d00] underline decoration-[#ff4d00]/50 underline-offset-2 transition hover:decoration-[#ff4d00]"
        >
          {linkMatch[1]}
        </a>
      );
    }

    // Inline code
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[12px] font-bold text-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Bold
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-black text-[#0f172a] dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Italic
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic text-slate-700 dark:text-slate-200">
          {part.slice(1, -1)}
        </em>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

export function BlogContentRenderer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      blocks.push(<CodeBlock key={`code-${i}`} code={codeLines.join("\n")} lang={lang} />);
      i += 1;
      continue;
    }

    // Standalone image line
    const standaloneImg = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (standaloneImg) {
      blocks.push(
        <figure
          key={`img-${i}`}
          className="my-5 overflow-hidden border-2 border-[#0f172a] bg-slate-100 dark:border-slate-700 dark:bg-[#0b1120]"
        >
          <img
            src={standaloneImg[2]}
            alt={standaloneImg[1] || "Blog visual"}
            className="max-h-[460px] w-full object-contain"
          />
          {standaloneImg[1] && (
            <figcaption className="border-t border-slate-200 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
              {standaloneImg[1]}
            </figcaption>
          )}
        </figure>
      );
      i += 1;
      continue;
    }

    // Headings
    if (line.startsWith("### ")) {
      blocks.push(
        <h3 key={`h3-${i}`} className="mt-6 text-lg font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          {renderInline(line.slice(4))}
        </h3>
      );
      i += 1;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="mt-8 border-l-4 border-[#ff4d00] pl-3 text-xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white"
        >
          {renderInline(line.slice(3))}
        </h2>
      );
      i += 1;
      continue;
    }
    if (line.startsWith("# ")) {
      blocks.push(
        <h1 key={`h1-${i}`} className="mt-8 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          {renderInline(line.slice(2))}
        </h1>
      );
      i += 1;
      continue;
    }

    // Colored Callout / Blockquote
    if (line.trim().startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`q-${i}`}
          className="my-5 border-l-4 border-[#ff4d00] bg-[#ff4d00]/5 p-4 text-sm font-medium text-slate-800 dark:bg-[#ff4d00]/10 dark:text-slate-100"
        >
          {renderInline(quoteLines.join(" "))}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-4 list-disc space-y-1.5 pl-6 text-sm text-slate-700 marker:text-[#ff4d00] dark:text-slate-200">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-4 list-decimal space-y-1.5 pl-6 text-sm text-slate-700 marker:font-mono marker:font-bold marker:text-[#ff4d00] dark:text-slate-200">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      i += 1;
      continue;
    }

    // Standard paragraph
    blocks.push(
      <p key={`p-${i}`} className="my-3 text-sm leading-7 text-slate-700 dark:text-slate-200">
        {renderInline(line)}
      </p>
    );
    i += 1;
  }

  return <div className="space-y-1">{blocks}</div>;
}
