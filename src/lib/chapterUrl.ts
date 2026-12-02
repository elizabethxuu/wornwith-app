// Each chapter has its own address, in each language, so a chapter can be
// linked to, bookmarked and reloaded: wornwith.care/en/wardrobe,
// /fr/garde-robe, /pt/guarda-roupa. The overview (screen 1) is the front
// door, /en, with no chapter in the path. Pure, so it can be tested.

import type { Lang } from "./langUrl";

// Screen number to its address in each language. Plain ASCII, no accents.
export const CHAPTER_SLUGS: Record<number, Record<Lang, string>> = {
  2: { en: "journey", fr: "parcours", pt: "jornada" },
  3: { en: "materials", fr: "materiaux", pt: "materiais" },
  4: { en: "care", fr: "entretien", pt: "cuidado" },
  5: { en: "environment", fr: "environnement", pt: "ambiente" },
  6: { en: "next-chapter", fr: "prochain-chapitre", pt: "proximo-capitulo" },
  7: { en: "story", fr: "histoire", pt: "historia" },
  8: { en: "ownership", fr: "propriete", pt: "propriedade" },
  9: { en: "wardrobe", fr: "garde-robe", pt: "guarda-roupa" },
  10: { en: "end", fr: "fin", pt: "fim" },
};

// The Listening Room has its own address too, so a post can link straight to
// it: /en/listening-room, /fr/salle-d-ecoute, /pt/sala-de-escuta. It lives in
// the Wardrobe chapter, so those addresses open that chapter with the room on top.
export const ROOM_SCREEN = 9;
export const ROOM_SLUGS: Record<Lang, string> = { en: "listening-room", fr: "salle-d-ecoute", pt: "sala-de-escuta" };

export function isRoomSlug(slug: string | undefined): boolean {
  return !!slug && (Object.values(ROOM_SLUGS) as string[]).includes(slug.toLowerCase());
}

// True for /en/listening-room and its French and Portuguese twins.
export function isRoomPath(pathname: string): boolean {
  return isRoomSlug(pathname.split("/").filter(Boolean)[1]);
}

export function roomPath(lang: Lang): string {
  return `/${lang}/${ROOM_SLUGS[lang]}`;
}

// The screen a chapter address names, in any language, or null.
export function chapterFromSlug(slug: string | undefined): number | null {
  if (!slug) return null;
  if (isRoomSlug(slug)) return ROOM_SCREEN;
  const s = slug.toLowerCase();
  for (const [screen, slugs] of Object.entries(CHAPTER_SLUGS)) {
    if (Object.values(slugs).includes(s)) return Number(screen);
  }
  return null;
}

// The screen named by a path like /fr/garde-robe, or null for /fr or an
// address that isn't a chapter.
export function chapterFromPathname(pathname: string): number | null {
  const parts = pathname.split("/").filter(Boolean);
  return chapterFromSlug(parts[1]);
}

// The path for a screen in a language: /en for the overview, /en/care, …
export function chapterPath(lang: Lang, screen: number): string {
  const slug = CHAPTER_SLUGS[screen]?.[lang];
  return slug ? `/${lang}/${slug}` : `/${lang}`;
}
