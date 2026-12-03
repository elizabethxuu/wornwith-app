// Tests for the header tools: search matching and the saved theme. Run with: npm test
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadTs } from "./_loadTs.mjs";

const { searchEntries, normalize } = await loadTs("lib/searchIndex");
const { readStoredTheme, saveTheme, isTheme, THEME_KEY } = await loadTs("lib/theme");

const entries = [
  { id: "care", label: "Care", hint: "care wash steam brush fold", screen: 4 },
  { id: "wardrobe", label: "Garde-robe", hint: "garde-robe tenues", screen: 9 },
  { id: "marais", label: "The Marais Coat", hint: "COS March dinner", screen: 9 },
];

test("search ignores case and accents and matches every typed word", () => {
  assert.equal(normalize("Garde-robe"), "garde robe");
  assert.deepEqual(searchEntries(entries, "WASH").map((e) => e.id), ["care"]);
  assert.deepEqual(searchEntries(entries, "garde robe").map((e) => e.id), ["wardrobe"]);
  assert.deepEqual(searchEntries(entries, "marais coat").map((e) => e.id), ["marais"]);
  assert.deepEqual(searchEntries(entries, "   "), []);
  assert.deepEqual(searchEntries(entries, "zzzz"), []);
});

let store;
beforeEach(() => {
  store = new Map();
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => void store.set(k, String(v)) };
});

test("theme defaults to light and only accepts light or dark", () => {
  assert.equal(readStoredTheme(), "light");
  store.set(THEME_KEY, "purple");
  assert.equal(readStoredTheme(), "light");
  assert.ok(isTheme("dark") && isTheme("light") && !isTheme("auto"));
});

test("a saved theme is read back", () => {
  saveTheme("dark");
  assert.equal(readStoredTheme(), "dark");
});

test("theme survives storage being unavailable", () => {
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.equal(readStoredTheme(), "light");
  assert.doesNotThrow(() => saveTheme("dark"));
});

test("every header tool label exists in en, fr and pt", () => {
  const copy = readFileSync(new URL("../src/lib/i18n.tsx", import.meta.url), "utf8");
  for (const key of ["tool_search", "tool_voice", "tool_dark", "tool_light", "tool_language", "tool_search_placeholder", "tool_search_none", "tool_search_wardrobe"]) {
    const line = copy.match(new RegExp(`\\n  ${key}: \\{[^\\n]*\\}`))?.[0];
    assert.ok(line, `${key} missing`);
    for (const lang of ["en", "fr", "pt"]) assert.match(line, new RegExp(`${lang}: "[^"]{3,}"`), `${key} missing ${lang}`);
  }
});

test("full-text search finds any word on a chapter, with a snippet", async () => {
  const { searchChapters } = await loadTs("lib/searchChapters");
  const chapters = [
    { screen: 2, label: "Journey", texts: ["Raw wool is cleaned, spun into yarn, and woven into cloth by third-generation millers."] },
    { screen: 4, label: "Care", texts: ["Steam, don't iron.", "Brush after every {n} wears."] },
    { screen: 9, label: "Garde-robe", texts: ["Écoutez la bande-son du jour"] },
  ];
  const yarn = searchChapters(chapters, "YARN");
  assert.deepEqual(yarn.map((h) => h.screen), [2]);
  assert.equal(yarn[0].snippets[0].match, "yarn");
  assert.match(yarn[0].snippets[0].before, /spun into $/);
  assert.deepEqual(searchChapters(chapters, "brush wears").map((h) => h.screen), [4]);
  assert.deepEqual(searchChapters(chapters, "ecoutez").map((h) => h.screen), [9]);
  assert.equal(searchChapters(chapters, "ecoutez")[0].snippets[0].match, "Écoutez");
  // Words on different pages: no page holds both, so each page holding one shows.
  assert.deepEqual(searchChapters(chapters, "steam yarn").map((h) => h.screen).sort(), [2, 4]);
  // Words on the same page but in different lines still find the page.
  const split = searchChapters(chapters, "steam brush");
  assert.deepEqual(split.map((h) => h.screen), [4]);
  assert.deepEqual(split[0].snippets.map((x) => x.match), ["Steam", "Brush"]);
  assert.deepEqual(searchChapters(chapters, "  "), []);
});

test("search index is up to date with the screens", async () => {
  const { execFileSync } = await import("node:child_process");
  execFileSync("node", ["scripts/search-index.mjs", "--check"], { stdio: "pipe" });
});
