// Tests for the item records: every passport has a complete record, the
// coat's record agrees with GARMENT, and the router knows every item.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./_loadTs.mjs";

const LANGS = ["en", "fr", "pt"];

test("the router's item list matches the catalog", async () => {
  const { CATALOG } = await loadTs("lib/items/catalog");
  const { COAT, OTHER_ITEM_IDS } = await loadTs("lib/items/coat");
  assert.deepEqual(CATALOG.map((i) => i.id), [COAT.id, ...OTHER_ITEM_IDS]);
});

test("every record is complete in every language, with a journey that adds up", async () => {
  const { CATALOG } = await loadTs("lib/items/catalog");
  for (const item of CATALOG) {
    for (const field of ["name", "category", "typical", "tagline", "imageAlt", "composition", "madeIn"]) {
      for (const l of LANGS) assert.ok(item[field][l], `${item.id} ${field}.${l}`);
    }
    for (const s of item.stops) for (const l of LANGS) assert.ok(s.title[l] && s.detail[l], `${item.id} stop ${s.code} ${l}`);
    for (const step of item.care) for (const l of LANGS) assert.ok(step[l], `${item.id} care ${l}`);
    assert.equal(item.journey.legsKm.reduce((a, b) => a + b, 0), item.journey.distanceKm, `${item.id} legs`);
    assert.equal(item.journey.legsKm.length, item.stops.length - 1, `${item.id} one leg between each stop`);
    assert.equal(item.status, "demonstration");
  }
  assert.equal(new Set(CATALOG.map((i) => i.id)).size, CATALOG.length, "ids are unique");
  assert.equal(new Set(CATALOG.map((i) => i.passportId)).size, CATALOG.length, "passport ids are unique");
});

test("GARMENT is a view of the coat's record", async () => {
  const { GARMENT } = await loadTs("lib/garment");
  const { COAT_ITEM } = await loadTs("lib/items/catalog");
  assert.equal(GARMENT.dppId, COAT_ITEM.id);
  assert.equal(GARMENT.name, COAT_ITEM.name.en);
  assert.equal(GARMENT.material, COAT_ITEM.composition.en);
  assert.equal(GARMENT.ownedSince, "2 April 2026");
  assert.equal(GARMENT.lifespan, "8–10 years");
  assert.equal(GARMENT.timesWorn, "~18");
});

test("item links carry the language and the id", async () => {
  const { itemUrl, formatIsoDate } = await loadTs("lib/items/types");
  assert.equal(itemUrl("s1lk", "pt"), "https://wornwith.care/pt?item=s1lk");
  assert.equal(formatIsoDate("2026-06-02", "fr"), "2 juin 2026");
  assert.equal(formatIsoDate("2026-06-02", "pt"), "2 de junho de 2026");
});
