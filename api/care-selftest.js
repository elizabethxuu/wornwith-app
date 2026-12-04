// TEMPORARY diagnostic for a preview deployment only; never merged.
import { askGemini, buildPrompt, parseAnswer, buildTagPrompt, parseTag } from "./care-check.js";
import { SELFTEST_JPEG } from "./_lib/selftestImage.js";
export default async function handler(req, res) {
  const out = { hasGemini: !!process.env.GEMINI_API_KEY, model: process.env.GEMINI_VISION_MODEL || process.env.GEMINI_MODEL || "gemini-flash-latest" };
  for (const [mode, prompt, parse] of [["care", buildPrompt("en"), parseAnswer], ["tag", buildTagPrompt("en"), parseTag]]) {
    const t = Date.now();
    try {
      const raw = await askGemini(prompt, SELFTEST_JPEG, "image/jpeg");
      out[mode] = { ms: Date.now() - t, parsed: !!parse(raw), raw: raw.slice(0, 400) };
    } catch (e) { out[mode] = { ms: Date.now() - t, error: e.message, status: e.status, detail: e.detail }; }
  }
  res.status(200).json(out);
}
