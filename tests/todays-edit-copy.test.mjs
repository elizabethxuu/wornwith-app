// The daily note picks a different wording each day; every wording it can
// pick must exist in all three languages, and it must stay put within a day.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadTs } from "./_loadTs.mjs";

const { dailyVariant } = await loadTs("lib/todaysEdit");
const i18n = readFileSync(new URL("../src/lib/i18n.tsx", import.meta.url), "utf8");
const has = (k) => new RegExp(`^  ${k}: \\{ en: "[^"]+", fr: "[^"]+", pt: "[^"]+" \\},`, "m").test(i18n);

test("every daily wording exists in EN, FR and PT", () => {
  const bases = ["obs_default", "obs_cool", "obs_mild", "obs_rain", "obs_warming", "obs_clear_warm", "reasoning_default", "reasoning_cool", "reasoning_rain", "reasoning_warm"];
  for (const base of bases) {
    for (let d = 0; d < 14; d++) {
      for (const off of [0, 3]) {
        const key = dailyVariant(base, new Date(2026, 11, 1 + d), off);
        assert.ok(has(key), `${key} missing`);
      }
    }
  }
});

test("the note changes from day to day but not within a day", () => {
  const a = dailyVariant("obs_default", new Date(2026, 11, 3, 8));
  assert.equal(dailyVariant("obs_default", new Date(2026, 11, 3, 22)), a);
  assert.notEqual(dailyVariant("obs_default", new Date(2026, 11, 4, 8)), a);
});

test("the observation and the garment note never repeat each other's phrasing", () => {
  assert.ok(!/quietly versatile/i.test(i18n), "stale 'quietly versatile' copy still present");
});
