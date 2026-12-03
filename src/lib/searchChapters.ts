// Loaded with the search corpus, only when search opens.
import { normalize } from "./searchIndex";

// Full-text search across every chapter. Each chapter brings the texts shown
// on it; a chapter matches when one of its texts holds every typed word, and
// the result carries a short snippet around the first word found.
export type ChapterTexts = { screen: number; label: string; texts: string[] };
export type Snippet = { before: string; match: string; after: string };
export type ChapterHit = { screen: number; label: string; snippets: Snippet[] };

const clean = (s: string) => s.replace(/\{[a-z_]+\}/gi, "…").replace(/\*\*?|__/g, "").replace(/\s+/g, " ").trim();

function snippetFor(text: string, word: string, span = 34): Snippet | null {
  // Normalizing keeps one character per character for these scripts once
  // combining marks are dropped, so find the word on a parallel string.
  const plain = [...text].map((c) => normalize(c) || " ").join("");
  const at = plain.indexOf(word);
  if (at < 0) return null;
  const chars = [...text];
  const start = Math.max(0, at - span);
  const end = Math.min(chars.length, at + word.length + span);
  return {
    before: (start > 0 ? "…" : "") + chars.slice(start, at).join("").trimStart(),
    match: chars.slice(at, at + word.length).join(""),
    after: chars.slice(at + word.length, end).join("").trimEnd() + (end < chars.length ? "…" : ""),
  };
}

export function searchChapters(chapters: ChapterTexts[], query: string, perChapter = 2): ChapterHit[] {
  const q = normalize(query);
  if (!q) return [];
  const words = q.split(/\s+/);
  const hits: ChapterHit[] = [];
  for (const ch of chapters) {
    const seen = new Set<string>();
    const snippets: Snippet[] = [];
    for (const raw of ch.texts) {
      const text = clean(raw);
      if (!text || seen.has(text)) continue;
      seen.add(text);
      const hay = normalize(text);
      if (!words.every((w) => hay.includes(w))) continue;
      const s = snippetFor(text, words[0]);
      if (s) snippets.push(s);
      if (snippets.length >= perChapter) break;
    }
    // No single line holds every word ("wash wool"), but the page as a whole
    // might: then show where each word appears.
    if (!snippets.length && words.length > 1) {
      const texts = [...seen];
      const hays = texts.map(normalize);
      if (words.every((w) => hays.some((h) => h.includes(w)))) {
        for (const w of words) {
          const i = hays.findIndex((h) => h.includes(w));
          const sn = snippetFor(texts[i], w);
          if (sn && !snippets.some((x) => x.before === sn.before && x.match === sn.match)) snippets.push(sn);
          if (snippets.length >= perChapter) break;
        }
      }
    }
    if (snippets.length) hits.push({ screen: ch.screen, label: ch.label, snippets });
  }
  // Nothing holds every word (a spoken "wash wool"): show the pages that hold
  // any of them, rather than nothing.
  if (!hits.length && words.length > 1) {
    for (const w of words) {
      for (const h of searchChapters(chapters, w, 1)) {
        const had = hits.find((x) => x.screen === h.screen);
        if (!had) hits.push(h);
        else if (had.snippets.length < perChapter) had.snippets.push(...h.snippets);
      }
    }
  }
  return hits;
}
