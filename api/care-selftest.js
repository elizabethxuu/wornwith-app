// TEMPORARY diagnostic for a preview deployment only; never merged.
import { buildPrompt } from "./care-check.js";
import { SELFTEST_JPEG } from "./_lib/selftestImage.js";
const VARIANTS = {
  a: ["gemini-flash-latest", { thinkingConfig: { thinkingBudget: 0 } }],
  b: ["gemini-flash-latest", { thinkingConfig: { thinkingLevel: "minimal" } }],
  c: ["gemini-flash-lite-latest", {}],
  d: ["gemini-flash-latest", { thinkingConfig: { thinkingLevel: "low" } }],
};
export default async function handler(req, res) {
  const [model, extra] = VARIANTS[req.query.v] || VARIANTS.a;
  const t = Date.now();
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ parts: [{ inline_data: { mime_type: "image/jpeg", data: SELFTEST_JPEG } }, { text: buildPrompt("en") }] }],
        generationConfig: { maxOutputTokens: 2048, temperature: 0.3, responseMimeType: "application/json", ...extra },
      }),
      signal: AbortSignal.timeout(40000),
    });
    const body = await r.text();
    let ver = ""; try { ver = JSON.parse(body).modelVersion; } catch {}
    res.status(200).json({ v: req.query.v, model, ver, status: r.status, ms: Date.now() - t, body: body.slice(0, 500) });
  } catch (e) { res.status(200).json({ v: req.query.v, model, ms: Date.now() - t, error: e.message }); }
}
