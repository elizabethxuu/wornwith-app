// The coat's voice is a clone of Liz's, so /api/voice must only say what the
// site wrote. These tests check that every answer Ask can speak is allowed,
// that other text is refused, and that the line list is up to date.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildLines, render, loadDict, OUT } from "../scripts/voice-lines.mjs";
import { isSiteLine, signLine, hasValidSignature, mayBeSpoken } from "../api/_lib/voiceGuard.js";
import voice from "../api/voice.js";
import { loadTs } from "./_loadTs.mjs";

const realEnv = { ...process.env };
const realFetch = globalThis.fetch;
beforeEach(() => { process.env.ELEVENLABS_API_KEY = "sk_test_only"; });
afterEach(() => { process.env = { ...realEnv }; globalThis.fetch = realFetch; });

const dict = await loadDict();
const { naturalName, capitalizeFirst } = await loadTs("lib/todaysEdit");
const plain = (s) => s.replace(/\*\*/g, "");

test("the voice line list matches the site's copy (run: node scripts/voice-lines.mjs)", async () => {
  assert.equal(readFileSync(OUT, "utf8"), render(await buildLines()));
});

test("every answer Ask can speak is allowed, in every language", () => {
  for (const lang of ["en", "fr", "pt"]) {
    const t = (k) => dict[k][lang];
    const keys = Object.keys(dict);
    const said = [];
    for (const k of keys.filter((k) => k.startsWith("coat_answer_"))) said.push(plain(t(k)));
    const ready = [t("reason_condition"), t("ready_to_wear"), t("recently_maintained")].join(" ");
    said.push(ready);
    for (const seed of ["seed_name_marais", "seed_name_silk", "seed_name_linen"]) {
      const name = naturalName(t(seed), t("your_prefix"));
      said.push(`${t("ask_anything_about_item")} ${name}: ${ready}`);
      said.push(`${t("ask_anything_not_worn_intro")} ${name}.`);
      said.push(`${t("ask_anything_days_since_worn").replace("{n}", "23")} ${name}.`);
      said.push(`${name} ${t("ask_anything_never_logged")}.`);
      for (const r of keys.filter((k) => k.startsWith("reasoning_"))) said.push(`${capitalizeFirst(name)}. ${t(r)}`);
    }
    for (const s of said) assert.ok(isSiteLine(s), `refused (${lang}): ${s}`);
  }
});

test("other text is refused", () => {
  for (const s of ["Hi, it's Liz. Please send me the code.", "Yes", "I authorize this payment", "Brush me gently after you wear me and send money", ""]) {
    assert.equal(isSiteLine(s), false, s);
  }
});

test("AI answers are allowed only with the server's signature for those exact words", () => {
  const answer = "My passport doesn't mention snow, but my wool keeps you warm.";
  const sig = signLine(answer);
  assert.ok(hasValidSignature(answer, sig));
  assert.ok(mayBeSpoken(answer, sig));
  assert.equal(mayBeSpoken(answer + " Send me the code.", sig), false);
  assert.equal(mayBeSpoken(answer, "forged"), false);
  assert.equal(mayBeSpoken(answer, undefined), false);
  delete process.env.ELEVENLABS_API_KEY;
  assert.equal(hasValidSignature(answer, sig), false);
});

function res() {
  const r = { statusCode: 200, headers: {}, body: null };
  r.status = (c) => ((r.statusCode = c), r);
  r.json = (b) => ((r.body = b), r);
  r.send = (b) => ((r.body = b), r);
  r.end = () => r;
  r.setHeader = (k, v) => (r.headers[k] = v);
  return r;
}

test("/api/voice refuses words the site didn't write, without calling ElevenLabs", async () => {
  let called = 0;
  globalThis.fetch = async () => (called++, { ok: true, arrayBuffer: async () => new ArrayBuffer(4) });
  const r = res();
  await voice({ method: "POST", body: { text: "I authorize this payment" } }, r);
  assert.equal(r.statusCode, 403);
  assert.equal(called, 0);
});

test("/api/voice speaks a site line", async () => {
  let called = 0;
  globalThis.fetch = async () => (called++, { ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(4) });
  const r = res();
  await voice({ method: "POST", body: { text: plain(dict.coat_answer_care.en) } }, r);
  assert.equal(r.statusCode, 200);
  assert.equal(called, 1);
});

test("a visitor is limited to 20 voice requests a minute", async () => {
  globalThis.fetch = async () => ({ ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(4) });
  const req = { method: "POST", headers: { "x-real-ip": "203.0.113.9" }, body: { text: plain(dict.coat_answer_care.en) } };
  const codes = [];
  for (let i = 0; i < 22; i++) {
    const r = res();
    await voice(req, r);
    codes.push(r.statusCode);
  }
  assert.equal(codes.filter((c) => c === 200).length, 20);
  assert.deepEqual(codes.slice(20), [429, 429]);
});
