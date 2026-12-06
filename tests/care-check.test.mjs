// Tests for the photo care check endpoint: prompt, answer parsing, and that
// bad input is refused before anything reaches a provider.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import handler, { buildPrompt, parseAnswer } from "../api/care-check.js";

function fakeRes() {
  const r = { code: 0, body: null, headers: {} };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  return r;
}

test("the prompt describes this coat and asks for the visitor's language", () => {
  const p = buildPrompt("fr");
  assert.match(p, /70% recycled wool/);
  assert.match(p, /steam, never iron/);
  assert.match(p, /in French/);
  assert.match(p, /Answer ONLY with JSON/);
});

test("answers are parsed from JSON, even wrapped in prose, and trimmed to shape", () => {
  const a = parseAnswer('Here you go: {"issue":"pilling","title":"Light pilling","confidence":"high","what":"Friction lifts fibres.","steps":["Lay it flat","Brush down","x","y","z"],"avoid":["Razors"],"specialist":false} thanks');
  assert.equal(a.issue, "pilling");
  assert.equal(a.steps.length, 4);
  assert.equal(a.specialist, false);
});

test("unknown values are made safe, and unusable replies are rejected", () => {
  const a = parseAnswer('{"issue":"lava","title":"Hmm","confidence":"certain","what":"Unclear photo.","steps":"no","specialist":"yes"}');
  assert.equal(a.issue, "other");
  assert.equal(a.confidence, "low");
  assert.deepEqual(a.steps, []);
  assert.equal(a.specialist, false);
  assert.equal(parseAnswer("no json here"), null);
  assert.equal(parseAnswer('{"issue":"stain"}'), null);
});

test("a missing or oversized photo is refused without calling a provider", async () => {
  const r1 = fakeRes();
  await handler({ method: "POST", body: { mimeType: "image/jpeg" }, headers: {}, socket: {} }, r1);
  assert.equal(r1.code, 400);
  const r2 = fakeRes();
  await handler({ method: "POST", body: { imageBase64: "a".repeat(4_100_000), mimeType: "image/jpeg" }, headers: {}, socket: {} }, r2);
  assert.equal(r2.code, 400);
  const r3 = fakeRes();
  await handler({ method: "GET", headers: {}, socket: {} }, r3);
  assert.equal(r3.code, 405);
});

test("tag mode: prompt never guesses brands, and the parsed tag is safe", async () => {
  const { buildTagPrompt, parseTag } = await import("../api/care-check.js");
  assert.match(buildTagPrompt("pt"), /Never guess a brand/);
  assert.match(buildTagPrompt("pt"), /European Portuguese/);
  const tag = parseTag('{"name":"Cream cable-knit sweater","category":"knit","color":"cream","fabric":"wool","season":"winter","brand":"","note":"Fold, never hang.","garment":true}');
  assert.equal(tag.category, "knit");
  assert.equal(tag.brand, "");
  const odd = parseTag('{"name":"Thing","category":"spaceship","season":"monsoon"}');
  assert.equal(odd.category, "other");
  assert.equal(odd.season, "all-year");
  assert.equal(parseTag('{"garment":false,"name":""}').garment, false);
  assert.equal(parseTag("nope"), null);
});

test("label mode keeps only what is printed, and drops a bad barcode", async () => {
  const { parseLabel, buildLabelPrompt } = await import("../api/care-check.js");
  const a = parseLabel('{"label":true,"brand":"Example","composition":"100% cotton","madeIn":"Portugal","care":["Machine wash at 30°C","Do not tumble dry"],"category":"knit","size":"M","gtin":"12345"}');
  assert.equal(a.composition, "100% cotton");
  assert.equal(a.category, "knit");
  assert.equal(a.gtin, "");
  assert.equal(parseLabel('{"label":false}').label, false);
  assert.match(buildLabelPrompt("pt"), /European Portuguese/);
  assert.match(buildLabelPrompt("en"), /Never guess/);
});
