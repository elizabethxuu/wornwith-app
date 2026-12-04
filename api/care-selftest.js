// TEMPORARY diagnostic for a preview deployment only; never merged.
import { askGemini, buildPrompt, parseAnswer, buildTagPrompt, parseTag } from "./care-check.js";
import { SELFTEST_JPEG } from "./_lib/selftestImage.js";
export default async function handler(req, res) {
  const out = {};
  for (const [mode, prompt, parse] of [["care", buildPrompt("en"), parseAnswer], ["tag", buildTagPrompt("en"), parseTag]]) {
    const t = Date.now();
    try { const raw = await askGemini(prompt, SELFTEST_JPEG, "image/jpeg"); out[mode] = { ms: Date.now() - t, answer: parse(raw) }; }
    catch (e) { out[mode] = { ms: Date.now() - t, error: e.message, status: e.status }; }
  }
  res.status(200).json(out);
}
