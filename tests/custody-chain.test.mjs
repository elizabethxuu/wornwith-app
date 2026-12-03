// Tests for the chain of custody on Base: each stop must match the record,
// be signed by the publisher, and point to the stop before it.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./_loadTs.mjs";

const UIDS = ["0x01", "0x02", "0x03", "0x04"];

async function setup() {
  const c = await loadTs("lib/custodyChain");
  const r = await loadTs("lib/passportRecord");
  const hash = await r.fingerprint();
  const publisher = r.ATTESTATION.publisherAddress;
  const row = (i, over = {}) => {
    const v = c.stageValues(i, hash);
    const fields = Object.entries(v).map(([name, value]) => ({ name, value: { value } }));
    return {
      id: UIDS[i],
      attester: publisher,
      revoked: false,
      time: 1796330000 + i,
      txid: `0xtx${i}`,
      refUID: i === 0 ? r.ATTESTATION.attestationUid : UIDS[i - 1],
      decodedDataJson: JSON.stringify(fields),
      ...over,
    };
  };
  const fetchRows = (rows) => async () => ({ ok: true, json: async () => ({ data: { attestations: rows } }) });
  return { c, row, fetchRows };
}

test("with nothing published, every stop is pending and no request is made", async () => {
  const { c } = await setup();
  let called = false;
  const r = await c.checkChain(async () => { called = true; }, [null, null, null, null]);
  assert.equal(called, false);
  assert.equal(r.linked, 0);
  assert.ok(r.stops.every((s) => s.state === "pending"));
});

test("four matching, correctly linked stops all verify", async () => {
  const { c, row, fetchRows } = await setup();
  const r = await c.checkChain(fetchRows([0, 1, 2, 3].map((i) => row(i))), UIDS);
  assert.equal(r.linked, 4);
  assert.ok(r.stops.every((s) => s.state === "verified"));
});

test("a stop that points to the wrong place breaks the chain from there", async () => {
  const { c, row, fetchRows } = await setup();
  const r = await c.checkChain(fetchRows([row(0), row(1), row(2, { refUID: "0x99" }), row(3)]), UIDS);
  assert.equal(r.stops[2].state, "mismatch");
  assert.equal(r.linked, 2);
});

test("a stop signed by another wallet, edited, or revoked does not verify", async () => {
  const { c, row, fetchRows } = await setup();
  const edited = row(1);
  edited.decodedDataJson = edited.decodedDataJson.replace("IT-F9043", "IT-F0000");
  const r = await c.checkChain(fetchRows([row(0, { attester: "0xSomeoneElse" }), edited, row(2, { revoked: true }), row(3)]), UIDS);
  assert.deepEqual(r.stops.slice(0, 3).map((s) => s.state), ["mismatch", "mismatch", "mismatch"]);
  assert.equal(r.linked, 0);
});

test("a network failure reads as unreachable, never as a failed check", async () => {
  const { c } = await setup();
  const r = await c.checkChain(async () => { throw new Error("offline"); }, [UIDS[0], null, null, null]);
  assert.equal(r.stops[0].state, "unreachable");
  assert.equal(r.stops[1].state, "pending");
});

test("stage values come from the signed record, in schema order", async () => {
  const { c } = await setup();
  const v = c.stageValues(1, "0xhash");
  assert.deepEqual(Object.keys(v).join(","), c.STAGE_SCHEMA.split(",").map((f) => f.split(" ")[1]).join(","));
  assert.equal(v.facilityCode, "IT-F9043");
  assert.equal(v.stageIndex, 2);
});

test("the live chain lists four published stops on schema #2089", async () => {
  const { c } = await setup();
  assert.equal(c.STAGE_SCHEMA_UID, "0xd3841d33600b720f863361b7dc5e71d19906d02e6e67aea0340de0d73748cb2a");
  assert.equal(c.STAGE_UIDS.length, 4);
  for (const u of c.STAGE_UIDS) assert.match(u, /^0x[0-9a-f]{64}$/);
});
