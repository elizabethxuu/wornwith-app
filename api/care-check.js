// Garment vision, two modes:
// - "care" (default): a visitor photographs a mark, pilling, a pulled thread
//   or a tear on the coat, and gets back what it most likely is and the
//   gentlest fix for this coat's fabric.
// - "tag": a visitor photographs a piece they own, and gets back a short name,
//   category, colour, likely fabric, season and brand (only if a label shows),
//   to fill in their wardrobe entry.
//
// Gemini (vision) first; Claude as the fallback when ANTHROPIC_API_KEY is set.
// The photo is sent to the provider for this one answer and is not stored.
// Visitors only ever see short, safe messages, never provider details.
import { overLimit } from "./_lib/rateLimit.js";

const MAX_IMAGE_BYTES = 3_000_000; // after base64 decoding; the app sends ~1024px JPEGs
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const LANGS = { en: "English", fr: "French", pt: "European Portuguese" };
const ISSUES = ["pilling", "stain", "snag", "tear", "moth", "shine", "crease", "felting", "fading", "lint", "none", "other"];

// What the coat is, so the advice fits this garment and not wool in general.
const COAT = `The garment is a black wool funnel-neck coat: 70% recycled wool, made in Portugal from Italian-spun yarn. Its care rules: brush gently after wearing; steam, never iron directly; hand wash only, in cool water at 30°C at most, and most days it needs no washing, just brushing and airing; fold or hang on a wide hanger, store with cedar, away from moths; it is made to be repaired, with loose stitches mended early and bigger tears or a worn lining taken to a tailor.`;

export function buildPrompt(lang) {
  return `You are the care adviser for one specific garment, writing for its owner. ${COAT}

Look at the photo. Decide what the owner is most likely showing: one of ${ISSUES.join(", ")}. If the photo is not of fabric at all, or too blurry to judge, say so with issue "other" and confidence "low".

Answer ONLY with JSON, no markdown, in this exact shape:
{"issue": string, "title": string, "confidence": "high"|"medium"|"low", "what": string, "steps": string[], "avoid": string[], "specialist": boolean}

- title: 2 to 5 words naming it, e.g. "Light pilling on the sleeve".
- what: one calm sentence on what it is and why it happens.
- steps: 2 to 4 short steps, gentlest first, each under 14 words, specific to this wool coat.
- avoid: 1 or 2 short things not to do.
- specialist: true only if a tailor or specialist cleaner is the right call.
- Never claim certainty you don't have; never mention brands, prices or products to buy.
- Write title, what, steps and avoid in ${LANGS[lang] || "English"}. Quiet, editorial tone, like a luxury house atelier note.`;
}

const CATEGORIES = ["coat", "jacket", "knit", "shirt", "top", "dress", "skirt", "trousers", "jeans", "shoes", "bag", "accessory", "other"];
const SEASONS = ["spring", "summer", "autumn", "winter", "all-year"];

export function buildTagPrompt(lang) {
  return `You help someone catalogue a garment they own for their personal wardrobe. Look at the photo.

Answer ONLY with JSON, no markdown, in this exact shape:
{"name": string, "category": string, "color": string, "fabric": string, "season": string, "brand": string, "note": string, "garment": boolean}

- garment: false if the photo shows no clothing, shoes or accessory.
- name: 2 to 4 words a stylist would use, e.g. "Cream cable-knit sweater".
- category: one of ${CATEGORIES.join(", ")}.
- color: one or two words. fabric: your best guess from the texture, e.g. "wool", "silk", "denim"; "" if unsure.
- season: one of ${SEASONS.join(", ")}.
- brand: ONLY if a label, logo or tag is clearly readable in the photo; otherwise "". Never guess a brand.
- note: one short line on how it's best worn or cared for.
- Write name, color, fabric and note in ${LANGS[lang] || "English"}.`;
}

// "label": a photo of a garment's care label (or hang tag), read into the
// start of a passport. Only what is printed is kept: nothing is guessed.
export function buildLabelPrompt(lang) {
  return `Read this photo of a clothing care label, size label or hang tag. Report ONLY what is printed on it. Never guess or add anything that is not visible.

Answer ONLY with JSON, no markdown, in this exact shape:
{"label": boolean, "brand": string, "composition": string, "madeIn": string, "care": string[], "category": string, "size": string, "gtin": string}

- label: false if the photo shows no label or tag.
- brand: the brand name only if printed; otherwise "".
- composition: the fibre content exactly as printed, e.g. "100% cotton" or "70% wool, 30% polyamide"; "" if absent.
- madeIn: the country after "Made in", in ${LANGS[lang] || "English"}; "" if absent.
- care: one short plain instruction per printed care symbol or line, in ${LANGS[lang] || "English"}, e.g. "Machine wash at 30°C", "Do not tumble dry". At most 6.
- category: your best reading of the garment type from the label wording, one of ${CATEGORIES.join(", ")}; "other" if unclear.
- size: as printed, or "".
- gtin: the barcode digits only if a barcode number is printed (8, 12, 13 or 14 digits); otherwise "".`;
}

export function parseLabel(text) {
  const j = firstObject(text);
  if (!j) return null;
  const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const gtin = str(j.gtin, 14).replace(/\D/g, "");
  const out = {
    label: j.label !== false,
    brand: str(j.brand, 40),
    composition: str(j.composition, 80),
    madeIn: str(j.madeIn, 40),
    care: Array.isArray(j.care) ? j.care.map((c) => str(c, 60)).filter(Boolean).slice(0, 6) : [],
    category: CATEGORIES.includes(j.category) ? j.category : "other",
    size: str(j.size, 12),
    gtin: [8, 12, 13, 14].includes(gtin.length) ? gtin : "",
  };
  return out.label ? out : { ...out, label: false };
}

// Finds the answer object in a reply, whether the model sent an object,
// an array holding one, or text around it.
function firstObject(text) {
  const raw = String(text || "").trim();
  try {
    const j = JSON.parse(raw);
    const o = Array.isArray(j) ? j[0] : j;
    if (o && typeof o === "object") return o;
  } catch { /* fall through */ }
  const start = raw.indexOf("{");
  if (start < 0) return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < raw.length; i++) {
    const ch = raw[i];
    if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) {
      try { return JSON.parse(raw.slice(start, i + 1)); } catch { return null; }
    }
  }
  return null;
}

export function parseTag(text) {
  const j = firstObject(text);
  if (!j) return null;
  const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const tag = {
    garment: j.garment !== false,
    name: str(j.name, 48),
    category: CATEGORIES.includes(j.category) ? j.category : "other",
    color: str(j.color, 24),
    fabric: str(j.fabric, 24),
    season: SEASONS.includes(j.season) ? j.season : "all-year",
    brand: str(j.brand, 32),
    note: str(j.note, 120),
  };
  return tag.name || !tag.garment ? tag : null;
}

// Pulls the JSON out of a reply and keeps only well-formed fields.
export function parseAnswer(text) {
  const j = firstObject(text);
  if (!j) return null;
  const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const list = (v, n) => (Array.isArray(v) ? v.map((s) => str(s, 140)).filter(Boolean).slice(0, n) : []);
  const answer = {
    issue: ISSUES.includes(j.issue) ? j.issue : "other",
    title: str(j.title, 60),
    confidence: ["high", "medium", "low"].includes(j.confidence) ? j.confidence : "low",
    what: str(j.what, 260),
    steps: list(j.steps, 4),
    avoid: list(j.avoid, 2),
    specialist: j.specialist === true,
  };
  return answer.title && answer.what ? answer : null;
}

// Reading a photo with the full Flash model can take longer than a visitor
// will wait (it reasons at length first), so the light model answers first:
// about two seconds. The full model is the backup if the light one fails.
// Google sometimes answers "busy" (503); a second try a moment later
// usually gets through, so the light model gets two tries.
const LITE = process.env.GEMINI_VISION_MODEL || "gemini-flash-lite-latest";
const VISION_MODELS = [
  [LITE, {}, 14000],
  [LITE, {}, 14000],
  ["gemini-flash-latest", { thinkingConfig: { thinkingLevel: "low" } }, 22000],
];

export async function askGemini(prompt, data, mimeType) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw Object.assign(new Error("no gemini"), { status: 501 });
  let lastErr;
  for (const [i, [model, extra, ms]] of VISION_MODELS.entries()) {
    if (i > 0 && lastErr?.status === 503) await new Promise((r) => setTimeout(r, 700));
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ inline_data: { mime_type: mimeType, data } }, { text: prompt }] }],
          generationConfig: { maxOutputTokens: 2048, temperature: 0.3, responseMimeType: "application/json", ...extra },
        }),
        signal: AbortSignal.timeout(ms),
      });
      if (!res.ok) throw Object.assign(new Error("gemini"), { status: res.status });
      const json = await res.json();
      const text = (json.candidates?.[0]?.content?.parts ?? []).filter((p) => typeof p.text === "string" && !p.thought).map((p) => p.text).join("");
      if (text) return text;
      lastErr = Object.assign(new Error("gemini empty"), { status: 502 });
    } catch (err) {
      lastErr = err;
      console.warn("[care-check] gemini model failed", { model, status: err.status ?? err.name });
    }
  }
  throw lastErr;
}

export async function askClaude(prompt, data, mimeType) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw Object.assign(new Error("no anthropic"), { status: 501 });
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-haiku-4-5-20251001",
      max_tokens: 700,
      messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: mimeType, data } }, { type: "text", text: prompt }] }],
    }),
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw Object.assign(new Error("anthropic"), { status: res.status });
  const json = await res.json();
  return (json.content ?? []).filter((b) => b.type === "text").map((b) => b.text).join("");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }
  if (overLimit(req, res, "care-check", 8)) return;

  const { imageBase64, mimeType, lang } = req.body || {};
  if (typeof imageBase64 !== "string" || !TYPES.has(mimeType) || imageBase64.length * 0.75 > MAX_IMAGE_BYTES) {
    return res.status(400).json({ success: false, error: "That photo couldn't be read." });
  }
  const mode = req.body?.mode;
  const l = lang in LANGS ? lang : "en";
  const prompt = mode === "tag" ? buildTagPrompt(l) : mode === "label" ? buildLabelPrompt(l) : buildPrompt(l);
  const parse = mode === "tag" ? parseTag : mode === "label" ? parseLabel : parseAnswer;

  let lastStatus;
  for (const [name, ask] of [["gemini", askGemini], ["anthropic", askClaude]]) {
    try {
      const answer = parse(await ask(prompt, imageBase64, mimeType));
      if (answer) return res.status(200).json({ success: true, answer });
      lastStatus = 502;
    } catch (err) {
      lastStatus = err.status;
      if (err.status !== 501) console.warn(`[care-check] ${name} failed`, { status: err.status ?? "none" });
    }
  }
  const busy = lastStatus === 429;
  return res.status(busy ? 429 : 502).json({ success: false, error: busy ? "Busy right now. Try again in a moment." : "The care check is unavailable right now." });
}
