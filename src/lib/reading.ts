// "Reading Nearby" in the Listening Room: three books a day, one of each
// kind (fiction, non-fiction, business), so the shelf is never all novels.
// Fiction and non-fiction come from The New York Times Book Review's "100
// Best Books of the 21st Century" (July 2024). Business picks lean toward
// founders, craft and how clothes are made. Each shelf turns over by day.
// Loaded only with the Listening Room, labels included.

export type BookKind = "fiction" | "nonfiction" | "business";
export type Book = { title: string; author: string; kind: BookKind; nyt100?: true };

const FICTION: Book[] = [
  { title: "My Brilliant Friend", author: "Elena Ferrante", kind: "fiction", nyt100: true },
  { title: "Wolf Hall", author: "Hilary Mantel", kind: "fiction", nyt100: true },
  { title: "Never Let Me Go", author: "Kazuo Ishiguro", kind: "fiction", nyt100: true },
  { title: "Pachinko", author: "Min Jin Lee", kind: "fiction", nyt100: true },
  { title: "Americanah", author: "Chimamanda Ngozi Adichie", kind: "fiction", nyt100: true },
  { title: "Small Things Like These", author: "Claire Keegan", kind: "fiction", nyt100: true },
  { title: "Tomorrow, and Tomorrow, and Tomorrow", author: "Gabrielle Zevin", kind: "fiction", nyt100: true },
  { title: "Trust", author: "Hernan Diaz", kind: "fiction", nyt100: true },
  { title: "The Vegetarian", author: "Han Kang", kind: "fiction", nyt100: true },
  { title: "Outline", author: "Rachel Cusk", kind: "fiction", nyt100: true },
];

const NONFICTION: Book[] = [
  { title: "The Warmth of Other Suns", author: "Isabel Wilkerson", kind: "nonfiction", nyt100: true },
  { title: "The Year of Magical Thinking", author: "Joan Didion", kind: "nonfiction", nyt100: true },
  { title: "Say Nothing", author: "Patrick Radden Keefe", kind: "nonfiction", nyt100: true },
  { title: "Evicted", author: "Matthew Desmond", kind: "nonfiction", nyt100: true },
  { title: "Behind the Beautiful Forevers", author: "Katherine Boo", kind: "nonfiction", nyt100: true },
  { title: "H Is for Hawk", author: "Helen Macdonald", kind: "nonfiction", nyt100: true },
  { title: "The Years", author: "Annie Ernaux", kind: "nonfiction", nyt100: true },
  { title: "Stay True", author: "Hua Hsu", kind: "nonfiction", nyt100: true },
  { title: "The Emperor of All Maladies", author: "Siddhartha Mukherjee", kind: "nonfiction", nyt100: true },
];

const BUSINESS: Book[] = [
  { title: "Let My People Go Surfing", author: "Yvon Chouinard", kind: "business" },
  { title: "Shoe Dog", author: "Phil Knight", kind: "business" },
  { title: "Overdressed", author: "Elizabeth L. Cline", kind: "business" },
  { title: "The Hard Thing About Hard Things", author: "Ben Horowitz", kind: "business" },
  { title: "Creativity, Inc.", author: "Ed Catmull", kind: "business" },
  { title: "Zero to One", author: "Peter Thiel", kind: "business" },
  { title: "Never Split the Difference", author: "Chris Voss", kind: "business" },
  { title: "Good to Great", author: "Jim Collins", kind: "business" },
];

// One of each, turning over daily; the shelves move at different speeds so
// the same three never come round together for months.
export function readingFor(date: Date = new Date()): Book[] {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return [FICTION[day % FICTION.length], NONFICTION[(day + 3) % NONFICTION.length], BUSINESS[(day + 5) % BUSINESS.length]];
}

const KIND_LABEL: Record<BookKind, Record<"en" | "fr" | "pt", string>> = {
  fiction: { en: "Fiction", fr: "Roman", pt: "Ficção" },
  nonfiction: { en: "Non-fiction", fr: "Essai", pt: "Não ficção" },
  business: { en: "Business", fr: "Business", pt: "Negócios" },
};
const NYT_LABEL = {
  en: "NYT 100 Best Books of the 21st Century",
  fr: "Les 100 meilleurs livres du XXIe siècle (NYT)",
  pt: "100 melhores livros do século XXI (NYT)",
};
const pick = <T,>(m: Record<"en" | "fr" | "pt", T>, lang: string) => m[(lang as "en") in m ? (lang as "en") : "en"];

// "Fiction · NYT 100 Best Books of the 21st Century"
export const bookTag = (b: Book, lang: string) =>
  b.nyt100 ? `${pick(KIND_LABEL[b.kind], lang)} · ${pick(NYT_LABEL, lang)}` : pick(KIND_LABEL[b.kind], lang);

export const ALL_BOOKS = [...FICTION, ...NONFICTION, ...BUSINESS];
