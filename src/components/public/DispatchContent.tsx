"use client";

import { useMemo, useState } from "react";
import {
  Copy,
  Check,
  ExternalLink,
  Link2,
  AlertTriangle,
  Terminal,
} from "lucide-react";

interface ExtractedLink {
  label: string;
  url: string;
}

function CopyLineButton({ text, label = "COPY" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for older browsers
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
        copied
          ? "border-[var(--zolf-accent)] bg-[var(--zolf-accent)] text-white"
          : "border-slate-600 bg-slate-800 text-slate-200 hover:border-[var(--zolf-accent)] hover:text-white"
      }`}
      aria-label="Copy to clipboard"
    >
      {copied ? <Check className="h-3 w-3"/> : <Copy className="h-3 w-3"/>}
      {copied ? "COPIED" : label}
    </button>
  );
}

function renderInline(text: string, linksOut?: ExtractedLink[]) {
  // Matches: [label](url), **bold**, *italic*, `code`, ==highlight==
  const regex =
    /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|==[^=]+==|`[^`]+`|\*[^*]+\*)/g;
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    if (!part) return null;

    // Link
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, url] = linkMatch;
      if (linksOut && !linksOut.some((l) => l.url === url)) {
        linksOut.push({ label, url });
      }
      return (
        <a
          key={idx}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-baseline gap-0.5 font-semibold text-[var(--zolf-accent)] underline decoration-[var(--zolf-accent)]/50 underline-offset-4 transition hover:text-[#0f172a] hover:decoration-[#0f172a]"
        >
          <span>{label}</span>
          <ExternalLink className="inline h-3 w-3 shrink-0"/>
        </a>
      );
    }

    // Admin Highlight ==text==
    if (part.startsWith("==") && part.endsWith("==")) {
      return (
        <mark
          key={idx}
          className="bg-[var(--zolf-accent)]/15 px-1.5 py-0.5 font-semibold text-[#0f172a] ring-1 ring-inset ring-[var(--zolf-accent)]/40"
        >
          {part.slice(2, -2)}
        </mark>
      );
    }

    // Bold
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-black text-[#0f172a]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Inline Code
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] font-bold text-[#0f172a]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Italic
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic text-slate-800">
          {part.slice(1, -1)}
        </em>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

type Block =
  | { type: "code"; lang: string; content: string }
  | { type: "heading"; level: number; text: string }
  | { type: "highlight"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "ul"; items: { text: string; children: string[] }[] }
  | { type: "ol"; items: string[] }
  | { type: "copyline"; text: string }
  | { type: "hr" }
  | { type: "paragraph"; text: string };

function parseMarkdown(raw: string): Block[] {
  const lines = (raw || "").replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced Code Block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim() || "CODE";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push({
        type: "code",
        lang: lang.toUpperCase(),
        content: codeLines.join("\n"),
      });
      continue;
    }

    // Explicit Admin Copy Line: [COPY] command here
    if (trimmed.startsWith("[COPY]")) {
      blocks.push({
        type: "copyline",
        text: trimmed.replace(/^[COPY]\s*/i, ""),
      });
      i++;
      continue;
    }

    // Horizontal Rule
    if (/^---+$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Headings
    const hMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (hMatch) {
      blocks.push({
        type: "heading",
        level: hMatch[1].length,
        text: hMatch[2],
      });
      i++;
      continue;
    }

    // Highlighted Callout (> or [!] or [HIGHLIGHT])
    if (
      trimmed.startsWith(">") ||
      trimmed.startsWith("[!]") ||
      trimmed.startsWith("[HIGHLIGHT]")
    ) {
      const clean = trimmed
        .replace(/^>\s?/, "")
        .replace(/^[!]\s?/, "")
        .replace(/^[HIGHLIGHT]\s?/i, "");
      blocks.push({ type: "highlight", text: clean });
      i++;
      continue;
    }

    // Table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      lines[i + 1].trim().match(/^\|?\s*[-:]+(\s*\|\s*[-:]+)+\s*\|?$/)
    ) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());

      const headers = parseRow(trimmed);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length) {
        const rowLine = lines[i].trim();
        if (!rowLine || !rowLine.includes("|")) break;
        const cells = parseRow(rowLine);
        while (cells.length < headers.length) cells.push("");
        rows.push(cells.slice(0, headers.length));
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // Unordered List (with 2+ space indented sub-bullets)
    if (/^[-*]\s+/.test(trimmed)) {
      const items: { text: string; children: string[] }[] = [];
      while (i < lines.length) {
        const rawLine = lines[i];
        const rawTrim = rawLine.trim();
        if (/^[-*]\s+/.test(rawLine) && !/^\s+[-*]\s+/.test(rawLine)) {
          items.push({
            text: rawTrim.replace(/^[-*]\s+/, ""),
            children: [],
          });
          i++;
        } else if (/^\s{2,}[-*]\s+/.test(rawLine) && items.length > 0) {
          items[items.length - 1].children.push(rawTrim.replace(/^[-*]\s+/, ""));
          i++;
        } else {
          break;
        }
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Ordered List
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Paragraph (join contiguous plain lines)
    const pLines: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith(">") &&
      !lines[i].trim().startsWith("[COPY]") &&
      !lines[i].trim().startsWith("[!]") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "paragraph", text: pLines.join(" ") });
  }

  return blocks;
}

export function DispatchContent({
  content,
  extraLinks = [],
}: {
  content: string;
  extraLinks?: ExtractedLink[];
}) {
  const { blocks, extractedLinks } = useMemo(() => {
    const parsed = parseMarkdown(content);
    const links: ExtractedLink[] = [...extraLinks];
    // Pre-scan markdown links so References section at the bottom is complete
    const linkScan = /\[([^\]]+)\]\(([^)]+)\)/g;
    let m: RegExpExecArray | null;
    while ((m = linkScan.exec(content || "")) !== null) {
      if (!links.some((l) => l.url === m![2])) {
        links.push({ label: m[1], url: m[2] });
      }
    }
    return { blocks: parsed, extractedLinks: links };
  }, [content, extraLinks]);

  return (
    <div className="space-y-6 text-slate-800">
      {blocks.map((block, idx) => {
        if (block.type === "code") {
          return (
            <div
              key={idx}
              className="overflow-hidden border-2 border-[#0f172a] bg-[#0f172a] shadow-[5px_5px_0_var(--zolf-accent)]"
            >
              <div className="flex items-center justify-between border-b border-slate-700 bg-[#0b1120] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span className="flex items-center gap-1.5 text-[var(--zolf-accent)]">
                  <Terminal className="h-3.5 w-3.5"/>
                  {block.lang}
                </span>
                <CopyLineButton label="COPY" text={block.content}/>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
                <code>{block.content}</code>
              </pre>
            </div>
          );
        }

        if (block.type === "copyline") {
          return (
            <div
              key={idx}
              className="flex flex-wrap items-center justify-between gap-3 border-2 border-[#0f172a] bg-[#0f172a] px-4 py-3 font-mono text-xs text-white"
            >
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-emerald-400">
                {block.text}
              </code>
              <CopyLineButton label="COPY" text={block.text}/>
            </div>
          );
        }

        if (block.type === "highlight") {
          return (
            <div
              key={idx}
              className="flex items-start gap-3 border-2 border-[#0f172a] border-l-[6px] border-l-[var(--zolf-accent)] bg-[var(--zolf-accent-soft)] p-4 text-sm leading-relaxed text-[#0f172a]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zolf-accent)]"/>
              <div className="min-w-0 flex-1">{renderInline(block.text)}</div>
            </div>
          );
        }

        if (block.type === "heading") {
          if (block.level === 1) {
            return (
              <h2
                key={idx}
                className="border-b-2 border-[#0f172a] pb-2 pt-4 text-2xl font-black uppercase tracking-tight text-[#0f172a]"
              >
                {renderInline(block.text)}
              </h2>
            );
          }
          if (block.level === 2) {
            return (
              <h3
                key={idx}
                className="flex items-center gap-2 pt-3 text-xl font-black uppercase tracking-tight text-[#0f172a]"
              >
                <span className="inline-block h-2.5 w-2.5 bg-[var(--zolf-accent)]" />
                {renderInline(block.text)}
              </h3>
            );
          }
          return (
            <h4
              key={idx}
              className="pt-2 font-mono text-sm font-bold uppercase tracking-wider text-[#0f172a]"
            >
              {renderInline(block.text)}
            </h4>
          );
        }

        if (block.type === "table") {
          return (
            <div
              key={idx}
              className="overflow-x-auto border-2 border-[#0f172a] bg-white shadow-[4px_4px_0_#0f172a]"
            >
              <table className="w-full min-w-[480px] border-collapse text-left font-mono text-xs">
                <thead className="border-b-2 border-[#0f172a] bg-[#0f172a] text-[10px] uppercase tracking-widest text-white">
                  <tr>
                    {block.headers.map((h, hi) => (
                      <th key={hi} className="px-4 py-3 font-bold">
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {block.rows.map((row, ri) => (
                    <tr key={ri} className="hover:bg-slate-50">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-4 py-3 font-sans text-xs text-slate-800">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={idx} className="space-y-2.5 border-l-2 border-slate-200 pl-4">
              {block.items.map((item, ii) => (
                <li key={ii} className="space-y-1.5 text-sm leading-relaxed">
                  <div className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-2 w-2 shrink-0 bg-[var(--zolf-accent)] ring-2 ring-[var(--zolf-accent)]/20"
                      aria-hidden="true"
                    />
                    <span className="flex-1 text-slate-800">{renderInline(item.text)}</span>
                  </div>
                  {item.children.length > 0 && (
                    <ul className="ml-4 space-y-1.5 border-l border-dashed border-slate-300 pl-3.5">
                      {item.children.map((child, ci) => (
                        <li key={ci} className="flex items-start gap-2 text-[13px] text-slate-600">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 border border-[#0f172a] bg-white"
                            aria-hidden="true"
                          />
                          <span className="flex-1">{renderInline(child)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={idx} className="space-y-2 pl-1">
              {block.items.map((item, ii) => (
                <li key={ii} className="flex items-start gap-2.5 text-sm leading-relaxed">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center bg-[#0f172a] font-mono text-[10px] font-bold text-[var(--zolf-accent)]">
                    {ii + 1}
                  </span>
                  <span className="flex-1">{renderInline(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === "hr") {
          return <hr key={idx} className="border-t-2 border-dashed border-slate-300" />;
        }

        return (
          <p key={idx} className="text-[15px] leading-relaxed text-slate-700">
            {renderInline(block.text)}
          </p>
        );
      })}

      {/* References & External Links Ledger at Bottom */}
      {extractedLinks.length > 0 && (
        <div className="mt-10 border-2 border-[#0f172a] bg-white shadow-[6px_6px_0_var(--zolf-accent)]">
          <div className="flex items-center justify-between border-b-2 border-[#0f172a] bg-[#0f172a] px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white">
            <span className="flex items-center gap-1.5 text-[var(--zolf-accent)]">
              <Link2 className="h-3.5 w-3.5"/>
              References & Links
            </span>
            <span className="text-slate-400">
              {String(extractedLinks.length).padStart(2, "0")} ITEMS
            </span>
          </div>
          <div className="divide-y divide-slate-200">
            {extractedLinks.map((link, i) => (
              <div
                key={i}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-slate-50"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#0f172a]">{link.label}</p>
                  <p className="truncate font-mono text-[10px] text-slate-500">
                    {link.url}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <CopyLineButton label="COPY URL" text={link.url}/>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border border-[#0f172a] bg-[#0f172a] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-white transition hover:bg-[var(--zolf-accent)] hover:border-[var(--zolf-accent)]"
                  >
                    Open
                    <ExternalLink className="h-3 w-3"/>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
