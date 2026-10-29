import { searchProducts } from "@/lib/catalog.js";
import { rateLimit } from "@/lib/auth.js";
import { money } from "@/lib/format.js";

export const runtime = "nodejs";

// Server-side only. The key never reaches the browser.
export async function POST(req) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return Response.json({ enabled: false, reply: "The AI assistant is not configured yet. You can browse the shop or request a quote and our team will help." });
  }
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!rateLimit(`ai:${ip}`, 12, 60_000)) return Response.json({ reply: "Too many requests; please wait a minute." }, { status: 429 });

  const { messages } = await req.json().catch(() => ({ messages: [] }));
  const clean = (Array.isArray(messages) ? messages : []).slice(-10)
    .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content || "").slice(0, 1500) }));
  if (!clean.length || clean[clean.length - 1].role !== "user") return Response.json({ reply: "Please ask a question." }, { status: 400 });

  // Ground answers in real catalogue rows relevant to the last question.
  const q = clean[clean.length - 1].content;
  const words = q.split(/\W+/).filter((w) => w.length > 2).slice(0, 4);
  const seen = new Map();
  for (const w of words.length ? words : [""]) for (const p of (await searchProducts({ q: w, pageSize: 6 })).items) seen.set(p.id, p);
  const catalog = [...seen.values()].slice(0, 10)
    .map((p) => `- ${p.name} (SKU ${p.sku}, ${p.category_name}): ${p.quote_only ? "price by quotation" : money(p.price)}; stock ${p.quote_only ? "n/a" : p.stock}; specs ${JSON.stringify(p.specs)}; warranty ${p.warranty}`).join("\n");

  const system = `You are the iCare Technology shopping assistant for a solar equipment store in Pakistan.
Answer ONLY using the catalogue facts below for products, prices, stock, specs, compatibility and warranty. If a fact is not listed, say you don't have it and suggest requesting a quote or contacting sales. Never invent prices, stock, specs or compatibility.
For system sizing or safety questions, give general guidance only and recommend a qualified engineer review. Do not submit orders or quotes yourself; point users to /quote/new or /cart.
Be concise.

CATALOGUE:
${catalog || "(no matching products found)"}`;

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5", max_tokens: 500, system, messages: clean }),
    });
    if (!r.ok) return Response.json({ reply: "The assistant is temporarily unavailable. Please try again or request a quote." }, { status: 502 });
    const data = await r.json();
    return Response.json({ enabled: true, reply: data.content?.map((c) => c.text).join("") || "Sorry, I could not answer that." });
  } catch {
    return Response.json({ reply: "The assistant is temporarily unavailable." }, { status: 502 });
  }
}
