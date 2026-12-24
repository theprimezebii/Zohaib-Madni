const DATE_YM_OR_YMD = /^(\d{4})-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/;

export function normalizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function isValidDateInput(value: string, allowPresent = false): boolean {
  const v = value.trim();
  if (!v) return false;
  if (allowPresent && /^(present|current)$/i.test(v)) return true;
  if (!DATE_YM_OR_YMD.test(v)) return false;

  const [y, m, d] = v.split("-").map(Number);
  if (y < 1970 || y > 2100) return false;
  if (d !== undefined) {
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }
  return true;
}

export function normalizeSafeUrl(raw: string): { ok: boolean; value: string; error?: string } {
  const v = (raw || "").trim();
  if (!v) return { ok: true, value: "" };
  if (v.startsWith("/uploads/") || v.startsWith("/")) {
    return { ok: true, value: v };
  }
  const candidate = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false, value: v, error: "Only http://, https://, or /uploads/ URLs are allowed." };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return { ok: false, value: v, error: "Enter a valid URL (e.g. https://example.com or /uploads/...)." };
  }
}

export function clampInt(raw: unknown, min: number, max: number, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function parseCsvTags(raw: string, maxItems = 12, maxLen = 32): string[] {
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((t) => t.trim().slice(0, maxLen))
        .filter(Boolean)
    )
  ).slice(0, maxItems);
}