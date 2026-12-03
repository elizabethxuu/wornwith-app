// Pure helpers for the header search: which passport sections and garments
// match what was typed. Diacritics and case are ignored (so "garde robe",
// "Garde-robe" and "guarda roupa" all work).
export type SearchEntry = { id: string; label: string; hint: string; screen: number };

export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[-_]/g, " ").trim();

export function searchEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const q = normalize(query);
  if (!q) return [];
  const words = q.split(/\s+/);
  return entries.filter((e) => {
    const hay = normalize(`${e.label} ${e.hint}`);
    return words.every((w) => hay.includes(w));
  });
}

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
    if (snippets.length) hits.push({ screen: ch.screen, label: ch.label, snippets });
  }
  return hits;
}
