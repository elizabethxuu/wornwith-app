// The Listening Room's genres: every genre gives today's atmosphere a set of
// artists and a playable Spotify artist, calm moods get calm sets, and Mix
// changes genre from day to day.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./_loadTs.mjs";

const { soundFor, GENRES, loadGenre, saveGenre, genreLabel } = await loadTs("lib/soundtrack");
const { selectAtmosphere } = await loadTs("lib/interlude");

const store = {};
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } };
globalThis.window = { dispatchEvent: () => true };
globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init?.detail; } };
beforeEach(() => { for (const k of Object.keys(store)) delete store[k]; });

const calm = selectAtmosphere("winter", "morning", true);
const bright = selectAtmosphere("summer", "afternoon", false);

test("every genre has artists and a Spotify artist to play", () => {
  for (const g of GENRES.filter((x) => x !== "mix" && x !== "indie")) {
    for (const a of [calm, bright]) {
      const s = soundFor(a, g);
      assert.equal(s.genre, g);
      assert.equal(s.artists.length, 3);
      assert.match(s.spotifyArtist.id, /^[A-Za-z0-9]{22}$/);
    }
  }
  assert.deepEqual(soundFor(calm, "indie").artists, calm.artists);
});

test("rap, house and the rest are in the list, with labels in every language", () => {
  for (const g of ["rap", "house", "rnb", "jazz", "classical", "indie", "mix"]) assert.ok(GENRES.includes(g));
  for (const g of GENRES) for (const l of ["en", "fr", "pt"]) assert.ok(genreLabel(g, l));
});

test("Mix changes genre from one day to the next", () => {
  const a = soundFor(calm, "mix", new Date(2026, 11, 3)).genre;
  const b = soundFor(calm, "mix", new Date(2026, 11, 4)).genre;
  assert.notEqual(a, b);
});

test("the listener's genre is remembered", () => {
  assert.equal(loadGenre(), "mix");
  saveGenre("house");
  assert.equal(loadGenre(), "house");
});

test("lively house plays Fred again.. and KAYTRANADA on alternating days", () => {
  const leads = new Set([3, 4].map((d) => soundFor(bright, "house", new Date(2026, 11, d)).spotifyArtist.name));
  assert.deepEqual([...leads].sort(), ["Fred again..", "KAYTRANADA"]);
  const s = soundFor(bright, "house", new Date(2026, 11, 3));
  assert.equal(s.artists[0], s.spotifyArtist.name);
  assert.equal(s.artists.length, 3);
});

test("Reading Nearby mixes fiction, non-fiction and business every day", async () => {
  const { readingFor, ALL_BOOKS, bookTag } = await loadTs("lib/reading");
  for (let d = 1; d <= 30; d++) {
    const books = readingFor(new Date(2026, 11, d));
    assert.deepEqual(books.map((b) => b.kind), ["fiction", "nonfiction", "business"]);
  }
  for (const b of ALL_BOOKS.filter((x) => x.kind !== "business")) assert.equal(b.nyt100, true, `${b.title} should be from the NYT list`);
  assert.match(bookTag(ALL_BOOKS[0], "en"), /^Fiction · NYT 100 Best Books/);
  assert.notDeepEqual(readingFor(new Date(2026, 11, 3)), readingFor(new Date(2026, 11, 4)));
});
