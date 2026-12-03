// Tests for the signed passport record: the public copy must match what the app
// fingerprints, and the live check must report each outcome honestly.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { loadTs } from "./_loadTs.mjs";

const publicFile = (id) => readFileSync(new URL(`../public/passport/${id}.json`, import.meta.url), "utf8");

test("the public record file is exactly the canonical record (run npm run passport:record if this fails)", async () => {
  const m = await loadTs("lib/passportRecord");
  assert.equal(publicFile(m.PASSPORT_ID), m.canonicalJson(m.PASSPORT_RECORD));
});

test("the fingerprint is the SHA-256 of the public file, so anyone can recompute it", async () => {
  const m = await loadTs("lib/passportRecord");
  const expected = "0x" + createHash("sha256").update(publicFile(m.PASSPORT_ID)).digest("hex");
  assert.equal(await m.fingerprint(), expected);
});

test("canonical JSON ignores key order", async () => {
  const m = await loadTs("lib/passportRecord");
  assert.equal(m.canonicalJson({ b: 1, a: { d: [2, 1], c: "x" } }), m.canonicalJson({ a: { c: "x", d: [2, 1] }, b: 1 }));
});

test("the record is labelled as demonstration data and holds no owner data", async () => {
  const m = await loadTs("lib/passportRecord");
  const json = m.canonicalJson(m.PASSPORT_RECORD);
  assert.equal(m.PASSPORT_RECORD.status, "demonstration");
  assert.match(m.PASSPORT_RECORD.disclaimer, /not been independently verified/);
  for (const field of ["ownedSince", "timesWorn", "condition", "moment"]) assert.ok(!json.includes(field), `record contains ${field}`);
});

function fakeFetch(body, ok = true) {
  return async () => ({ ok, json: async () => body });
}
const attestation = (hash, extra = {}) => ({
  data: { attestation: { id: "0xabc", attester: "0xPublisher", revoked: false, time: 1761200000, decodedDataJson: JSON.stringify([{ name: "recordHash", value: { value: hash } }]), ...extra } },
});

test("before publishing, the check says unpublished and makes no request", async () => {
  const m = await loadTs("lib/passportRecord");
  m.ATTESTATION.attestationUid = null;
  let called = false;
  const r = await m.checkRecord(async () => { called = true; });
  assert.equal(r.state, "unpublished");
  assert.equal(called, false);
});

test("after publishing, the check reports match, mismatch, revoked and unreachable", async () => {
  const m = await loadTs("lib/passportRecord");
  m.ATTESTATION.attestationUid = "0xabc";
  m.ATTESTATION.publisherAddress = null;
  const hash = await m.fingerprint();
  assert.equal((await m.checkRecord(fakeFetch(attestation(hash.toUpperCase().replace("0X", "0x"))))).state, "match");
  assert.equal((await m.checkRecord(fakeFetch(attestation("0x" + "0".repeat(64))))).state, "mismatch");
  assert.equal((await m.checkRecord(fakeFetch(attestation(hash, { revoked: true })))).state, "revoked");
  assert.equal((await m.checkRecord(fakeFetch({}, false))).state, "unreachable");
  assert.equal((await m.checkRecord(async () => { throw new Error("offline"); })).state, "unreachable");
});

test("a record published by a different wallet does not count as a match", async () => {
  const m = await loadTs("lib/passportRecord");
  m.ATTESTATION.attestationUid = "0xabc";
  m.ATTESTATION.publisherAddress = "0xRealPublisher";
  const hash = await m.fingerprint();
  assert.equal((await m.checkRecord(fakeFetch(attestation(hash)))).state, "mismatch");
  assert.equal((await m.checkRecord(fakeFetch(attestation(hash, { attester: "0xrealpublisher" })))).state, "match");
});

test("audit and compliance claims are in the record with honest statuses", async () => {
  const m = await loadTs("lib/passportRecord");
  const rec = m.PASSPORT_RECORD;
  assert.ok(rec.ethicalAudit.results.length >= 3);
  for (const r of rec.ethicalAudit.results) assert.equal(r.status, "pending_verification");
  assert.equal(rec.ethicalAudit.citedReference.status, "cited_not_checked");
  assert.equal(rec.chemicalCompliance.reach.status, "not_available");
  assert.equal(rec.chemicalCompliance.economicOperator.status, "not_available");
});

test("copy that repeats record facts agrees with the record", async () => {
  const m = await loadTs("lib/passportRecord");
  const copy = readFileSync(new URL("../src/lib/i18n.tsx", import.meta.url), "utf8");
  assert.ok(copy.includes(m.ETHICAL_AUDIT.citedReference.id), "audit note cites a different reference");
  assert.ok(copy.includes(`${m.JOURNEY.distanceKm.toLocaleString("en-US")} km from farm`), "journey copy shows a different distance");
  assert.equal(m.JOURNEY.legsKm.reduce((a, b) => a + b, 0), m.JOURNEY.distanceKm, "journey legs don't add up to the total");
  assert.ok(copy.includes(`vs ${m.IMPACT.co2CategoryAverageKg}kg avg`), "CO2 copy shows a different category average");
});

test("impact figures agree with each other", async () => {
  const m = await loadTs("lib/passportRecord");
  const expected = (m.IMPACT.co2CategoryAverageKg * m.IMPACT.co2VsCategoryPercent) / 100;
  assert.ok(Math.abs(m.IMPACT.co2SavedKg - expected) <= 0.1, `CO2 saved (${m.IMPACT.co2SavedKg}) should be ${expected.toFixed(1)}`);
  assert.ok(!m.PASSPORT_RECORD.product.certificationsCited.includes("GOTS"), "GOTS is for organic fibres, not recycled wool");
});

test("the lifespan reads the same on every screen", () => {
  const copy = readFileSync(new URL("../src/lib/i18n.tsx", import.meta.url), "utf8");
  const pick = (key) => copy.match(new RegExp(`  ${key}: \\{ en: "([^"]+)", fr: "([^"]+)", pt: "([^"]+)"`)).slice(1);
  assert.deepEqual(pick("env_metric_service_value"), pick("lifespan_value"));
});

test("the live record is published on Base by the Worn With Care wallet", async () => {
  const m = await loadTs("lib/passportRecord");
  assert.match(m.ATTESTATION.attestationUid, /^0x[0-9a-f]{64}$/);
  assert.match(m.ATTESTATION.schemaUid, /^0x[0-9a-f]{64}$/);
  assert.equal(m.ATTESTATION.publisherAddress.toLowerCase(), "0x3b0bcb07591c8aa3777706497025fc0d2e02ecf9");
  assert.equal(await m.fingerprint(), "0x7fd479cf936cd2f698114ecc51bbcc5fe75a7eaede962975e912ce58cdc0cd0b");
});
