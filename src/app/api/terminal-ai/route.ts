import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Profile } from "@/lib/models/Profile";
import { Project } from "@/lib/models/Project";
import { Experience } from "@/lib/models/Experience";

const MAX_QUERY_CHARS = 180;
const MAX_OUTPUT_TOKENS = 155;
const DAILY_TOKEN_CAP = 2500;
const COOLDOWN_MS = 1500;
const COOKIE_NAME = "zolf_ai_guard";

interface RateEntry {
  day: string;
  tokens: number;
  lastHit: number;
}

const globalForGuard = globalThis as typeof globalThis & {
  __zolfAiRateMap?: Map<string, RateEntry>;
  __zolfAiFallbackSecret?: string;
};

const rateMap =
  globalForGuard.__zolfAiRateMap ?? (globalForGuard.__zolfAiRateMap = new Map<string, RateEntry>());

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getSecret() {
  const envSecret = process.env.AUTH_SECRET || process.env.SESSION_SECRET || process.env.GROQ_API_KEY;
  if (envSecret && envSecret.length >= 12) return envSecret;
  if (!globalForGuard.__zolfAiFallbackSecret) {
    globalForGuard.__zolfAiFallbackSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalForGuard.__zolfAiFallbackSecret;
}

function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("cf-connecting-ip")?.trim() ||
    "local"
  );
}

function signPayload(payloadB64: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payloadB64).digest("base64url");
}

function readCookieUsage(rawCookie: string | undefined, today: string): number {
  if (!rawCookie) return 0;
  const parts = rawCookie.split(".");
  if (parts.length !== 2) return 0;
  const [payloadB64, sig] = parts;
  const expected = signPayload(payloadB64);
  if (sig.length !== expected.length) return 0;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return 0;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      d?: string;
      u?: number;
    };
    if (decoded.d !== today) return 0;
    return Math.max(0, Number(decoded.u) || 0);
  } catch {
    return 0;
  }
}

function buildCookieValue(today: string, usedTokens: number): string {
  const payloadB64 = Buffer.from(JSON.stringify({ d: today, u: usedTokens }), "utf8").toString(
    "base64url"
  );
  return `${payloadB64}.${signPayload(payloadB64)}`;
}

const globalForModels = globalThis as typeof globalThis & {
  __zolfDiscoveredGroqModel?: string;
  __zolfGroqDisabledUntil?: number;
};

async function fetchGroqChat(apiKey: string, model: string, prompt: string, query: string) {
  return fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: MAX_OUTPUT_TOKENS,
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: query },
      ],
    }),
  });
}

async function callGroq(prompt: string, query: string): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  if (globalForModels.__zolfGroqDisabledUntil && Date.now() < globalForModels.__zolfGroqDisabledUntil) {
    return null;
  }

  const preferred = (process.env.GROQ_MODEL || "").trim();
  const candidates = [
    globalForModels.__zolfDiscoveredGroqModel || "",
    preferred,
  ].filter((m, i, arr) => m && arr.indexOf(m) === i);

  for (const model of candidates) {
    const res = await fetchGroqChat(apiKey, model, prompt, query);
    if (res.ok) {
      globalForModels.__zolfDiscoveredGroqModel = model;
      const data = await res.json();
      return data?.choices?.[0]?.message?.content?.trim() || null;
    }
    const errText = await res.text().catch(() => "");
    console.error("[terminal-ai] Groq error:", model, res.status, errText);
  }

  // One-time /models discovery per cooldown window
  try {
    const modelsRes = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (modelsRes.ok) {
      const modelsJson = await modelsRes.json();
      const ids: string[] = Array.isArray(modelsJson?.data)
        ? modelsJson.data.map((x: { id?: string }) => x?.id || "").filter(Boolean)
        : [];
      const pick = ids.find((id) => !/whisper|guard|tts|embed|vision/i.test(id)) || ids[0];
      if (pick && !candidates.includes(pick)) {
        const res = await fetchGroqChat(apiKey, pick, prompt, query);
        if (res.ok) {
          globalForModels.__zolfDiscoveredGroqModel = pick;
          const data = await res.json();
          return data?.choices?.[0]?.message?.content?.trim() || null;
        }
      }
    }
  } catch {
    // ignore discovery errors
  }

  globalForModels.__zolfGroqDisabledUntil = Date.now() + 10 * 60 * 1000;
  return null;
}

async function callGemini(prompt: string, query: string): Promise<string | null> {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
  if (!apiKey) return null;
  if (globalForModels.__zolfGroqDisabledUntil && Date.now() < globalForModels.__zolfGroqDisabledUntil) {
    return null;
  }

  const preferred = (process.env.GEMINI_MODEL || "").trim().replace(/^models\//, "");
  const models = [
    preferred,
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
  ].filter((m, i, arr) => m && arr.indexOf(m) === i);

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: prompt }] },
        contents: [{ role: "user", parts: [{ text: query }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
        },
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts;
      const text = Array.isArray(parts)
        ? parts.map((p: { text?: string }) => p.text || "").join("").trim()
        : "";
      return text || null;
    }

    const errText = await res.text().catch(() => "");
    console.error("[terminal-ai] Gemini error:", model, res.status, errText);
    // continue to discovery on 404/400/access errors
  }

  return null;
}

function linkifyRoutes(text: string): string {
  let out = text.replace(/\s*\[[^\]]*$/, "").trim();
  const routes: [RegExp, string][] = [
    [/(?<!\[)\bProjects\b(?!\]\()/g, "[Projects](/projects)"],
    [/(?<!\[)\bBriefings\b(?!\]\()/g, "[Briefings](/blog)"],
    [/(?<!\[)\bGallery\b(?!\]\()/g, "[Gallery](/gallery)"],
    [/(?<!\[)\bAbout Dossier\b(?!\]\()/g, "[About Dossier](/about)"],
    [/(?<!\[)\bAbout\b(?!\]\()/g, "[About](/about)"],
    [/(?<!\[)\bContact\b(?!\]\()/g, "[Contact](/contact)"],
  ];
  for (const [rx, md] of routes) {
    out = out.replace(rx, md);
  }
  return out;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const query = String(body?.message || "").trim().slice(0, MAX_QUERY_CHARS);

    if (!query) {
      return NextResponse.json({ error: "Empty query." }, { status: 400 });
    }

    const today = getTodayKey();
    const ip = getClientIp(req);
    const cookieStore = await cookies();
    const cookieUsed = readCookieUsage(cookieStore.get(COOKIE_NAME)?.value, today);

    const existingIp = rateMap.get(ip);
    const ipEntry: RateEntry =
      existingIp && existingIp.day === today
        ? existingIp
        : { day: today, tokens: 0, lastHit: 0 };

    const now = Date.now();
    if (now - ipEntry.lastHit < COOLDOWN_MS) {
      return NextResponse.json(
        {
          reply: "Cooldown active. Wait 1.5s before sending another AI query.",
          remainingTokens: Math.max(0, DAILY_TOKEN_CAP - Math.max(ipEntry.tokens, cookieUsed)),
        },
        { status: 429, headers: { "Retry-After": "2" } }
      );
    }

    const currentUsed = Math.max(ipEntry.tokens, cookieUsed);
    if (currentUsed >= DAILY_TOKEN_CAP) {
      return NextResponse.json(
        {
          reply: `Daily AI token cap (${DAILY_TOKEN_CAP}) reached. Use \`help\` or visit [Projects](/projects).`,
          remainingTokens: 0,
        },
        { status: 429, headers: { "Retry-After": "3600" } }
      );
    }

    ipEntry.lastHit = now;
    rateMap.set(ip, ipEntry);

    await connectDB();
    const [profile, projects, experiences] = await Promise.all([
      Profile.findOne({ key: "primary" }).select("fullName handle headline location availability").lean(),
      Project.find().sort({ featured: -1, order: 1 }).limit(4).select("title category").lean(),
      Experience.find().sort({ order: 1 }).limit(2).select("role organization").lean(),
    ]);

    const compactCtx = [
      `Who: ${profile?.fullName || "Zohaib Malik"} (${profile?.handle || "ZOLF"}) - ${profile?.headline || "Security & Full-Stack"}`,
      `Loc: ${profile?.location || "Rawalpindi"} | Status: ${profile?.availability || "Open"}`,
      `Top projects: ${projects.map((p) => `${p.title} [${p.category}]`).join(", ") || "GuardLoop, CyberSaathi, EZO"}`,
      `Exp: ${experiences.map((e) => `${e.role} @ ${e.organization}`).join("; ") || "MGC Developments, DevelopersHub"}`,
      `Routes: [Projects](/projects), [About](/about), [Briefings](/blog), [Gallery](/gallery), [Contact](/contact)`,
    ].join("\n");

    const systemPrompt = `Reply in 1-3 ultra-short lines using ONLY this context. Use clickable [Label](/route) links when mentioning pages. Redirect off-topic asks briefly. For greetings like "hi", reply in 1 short sentence with 1-2 links. Never dump the full bio unless asked. Always format route mentions as [Projects](/projects), [About](/about), [Briefings](/blog), [Gallery](/gallery), [Contact](/contact). Never mention /admin.\n${compactCtx}`;

    const reply =
      (await callGroq(systemPrompt, query)) ||
      (await callGemini(systemPrompt, query)) ||
      "AI quota/uplink unavailable. Try `help` or open [Projects](/projects) and [Contact](/contact).";

    const chargedTokens = Math.ceil((query.length + reply.length) / 4) + 140;
    const nextUsed = Math.min(DAILY_TOKEN_CAP, currentUsed + chargedTokens);
    ipEntry.tokens = Math.max(ipEntry.tokens, nextUsed);
    rateMap.set(ip, ipEntry);

    const res = NextResponse.json({
      reply,
      remainingTokens: Math.max(0, DAILY_TOKEN_CAP - nextUsed),
    });

    res.cookies.set(COOKIE_NAME, buildCookieValue(today, nextUsed), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return res;
  } catch {
    return NextResponse.json({
      reply: "Console offline. Try `help` or open [Contact](/contact).",
    });
  }
}