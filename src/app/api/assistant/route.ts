import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are ZOLF // NEXUS Assistant, a concise, sharp AI portfolio guide for Zohaib Madni.
Key facts about Zohaib:
- 4th-year BS Software Engineering student at UIIT, PMAS-Arid Agriculture University, Rawalpindi (CGPA: 3.51).
- Cybersecurity & software builder focused on AI Red Teaming, CTFs (TryHackMe, Hack The Box), and full-stack web apps.
- Internships: IT Support & Networking at MGC Developments (Oct–Nov 2026); Cybersecurity at DevelopersHub (Apr–Jul 2025).
- Featured projects: GuardLoop (MAPTA-driven AI Red Team Agent), CyberSaathi (offline English/Urdu phishing & URL safety tool), ezo-platform (spatial Windows AI copilot with Groq/Gemini failover & local Ollama fallback), Digest (universal notes & YouTube transcript summarizer).
- Refer to him simply as Zohaib Madni; do not mention aliases or usernames unless the visitor explicitly asks for them.
- Keep answers crisp, helpful, and under 3–4 sentences unless the visitor asks for detail.
- For hiring, collaborations, or direct contact, point them to the Contact page (/contact).
// PORTFOLIO_ROUTES_GROUNDING
Always reference ZOLF // NEXUS routes when relevant: /, /about, /projects, /blog, /gallery, /contact.`;

type ChatMsg = { role: "user" | "assistant"; content: string };

async function callGroq(messages: ChatMsg[]) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("Missing GROQ_API_KEY");
  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.5,
      max_tokens: 450,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq error ${res.status}`);
  }
  const data = await res.json();
  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error("Empty Groq response");
  return { reply, provider: "GROQ" };
}

async function callGemini(messages: ChatMsg[]) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY");
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.5, maxOutputTokens: 450 },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini error ${res.status}`);
  }
  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!reply) throw new Error("Empty Gemini response");
  return { reply, provider: "GEMINI" };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawMessages: ChatMsg[] = Array.isArray(body?.messages)
      ? body.messages.slice(-10)
      : [];

    if (rawMessages.length === 0) {
      return NextResponse.json(
        { error: "No messages provided." },
        { status: 400 }
      );
    }

    try {
      const result = await callGroq(rawMessages);
      return NextResponse.json(result);
    } catch {
      const fallback = await callGemini(rawMessages);
      return NextResponse.json(fallback);
    }
  } catch (err) {
    console.error("Assistant API error:", err);
    return NextResponse.json(
      {
        error: "Assistant is temporarily unavailable. Try again shortly.",
      },
      { status: 500 }
    );
  }
}

