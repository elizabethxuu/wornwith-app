// Tests for chapter addresses (/en/wardrobe, /fr/garde-robe). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./_loadTs.mjs";

const { chapterFromPathname, chapterPath, CHAPTER_SLUGS } = await loadTs("lib/chapterUrl");
const { localizedUrl } = await loadTs("lib/langUrl");

test("every chapter from 2 to 10 has an address in all three languages", () => {
  for (let s = 2; s <= 10; s++) for (const l of ["en", "fr", "pt"]) assert.match(CHAPTER_SLUGS[s][l], /^[a-z-]+$/);
});

test("the overview is the front door", () => {
  assert.equal(chapterPath("en", 1), "/en");
  assert.equal(chapterFromPathname("/en"), null);
  assert.equal(chapterFromPathname("/fr/"), null);
});

test("chapter paths round-trip in each language", () => {
  for (let s = 2; s <= 10; s++) for (const l of ["en", "fr", "pt"]) assert.equal(chapterFromPathname(chapterPath(l, s)), s);
  assert.equal(chapterPath("en", 9), "/en/wardrobe");
  assert.equal(chapterPath("fr", 9), "/fr/garde-robe");
  assert.equal(chapterPath("pt", 9), "/pt/guarda-roupa");
});

test("unknown or mismatched paths are not chapters", () => {
  assert.equal(chapterFromPathname("/en/waitlist"), null);
  assert.equal(chapterFromPathname("/en/nope"), null);
  assert.equal(chapterFromPathname("/en/WARDROBE"), 9);
  assert.equal(chapterFromPathname("/en/garde-robe"), 9); // another language's name still finds it
});

test("switching language renames the chapter in the address", () => {
  assert.equal(localizedUrl("fr", { pathname: "/en/care", search: "?dpp=4f2a", hash: "" }), "/fr/entretien?dpp=4f2a");
  assert.equal(localizedUrl("pt", { pathname: "/fr/garde-robe", search: "", hash: "" }), "/pt/guarda-roupa");
  assert.equal(localizedUrl("en", { pathname: "/pt", search: "", hash: "" }), "/en");
  assert.equal(localizedUrl("fr", { pathname: "/en/waitlist", search: "", hash: "" }), "/fr/waitlist");
});

const { roomPath, isRoomPath, ROOM_SLUGS } = await loadTs("lib/chapterUrl");

test("the Listening Room has its own address in each language, inside the Wardrobe chapter", () => {
  assert.equal(roomPath("en"), "/en/listening-room");
  assert.equal(roomPath("fr"), "/fr/salle-d-ecoute");
  assert.equal(roomPath("pt"), "/pt/sala-de-escuta");
  for (const l of ["en", "fr", "pt"]) {
    assert.ok(isRoomPath(roomPath(l)));
    assert.equal(chapterFromPathname(roomPath(l)), 9);
    assert.match(ROOM_SLUGS[l], /^[a-z-]+$/);
  }
  assert.equal(isRoomPath("/en/wardrobe"), false);
  assert.equal(isRoomPath("/en"), false);
});

test("switching language renames the Listening Room's address", () => {
  assert.equal(localizedUrl("fr", { pathname: "/en/listening-room", search: "", hash: "" }), "/fr/salle-d-ecoute");
  assert.equal(localizedUrl("pt", { pathname: "/fr/salle-d-ecoute", search: "?dpp=4f2a", hash: "" }), "/pt/sala-de-escuta?dpp=4f2a");
});
