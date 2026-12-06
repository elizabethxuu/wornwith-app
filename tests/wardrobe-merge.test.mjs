// Merging two copies of a wardrobe (account sync): nothing is lost and
// nothing is doubled. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./_loadTs.mjs";

test("merge keeps this device's pieces first and adds only what the other copy has", async () => {
  const { mergeWardrobes } = await loadTs("lib/wardrobeMerge");
  const local = [{ name: "Black Wool Coat", itemId: "4f2a", worn: "19×" }, { name: "Scarf", loggedAt: "2026-11-01", worn: "1×" }];
  const remote = [{ name: "Black Wool Coat", itemId: "4f2a", worn: "18×" }, { name: "Silk Slip Dress", itemId: "s1lk", worn: "7×" }, { name: "Scarf", loggedAt: "2026-11-01", worn: "1×" }];
  const merged = mergeWardrobes(local, remote);
  assert.deepEqual(merged.map((w) => w.name), ["Black Wool Coat", "Scarf", "Silk Slip Dress"]);
  assert.equal(merged[0].worn, "19×", "this device's copy of a shared piece wins");
});

test("the cloud switch stays off without keys", async () => {
  const { CLOUD_ON } = await loadTs("lib/cloud");
  assert.equal(CLOUD_ON, false);
});
