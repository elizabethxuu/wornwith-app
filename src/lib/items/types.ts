// The shape every garment's passport takes. One record per item: the screens
// read from it, so adding a garment means adding a record, not editing pages.

export type ItemLang = "en" | "fr" | "pt";
export type Localized = Record<ItemLang, string>;

export type ItemStop = {
  // A short machine name for the step (wool_farm, weaving…) and where it was.
  stage: string;
  place: string;
  code: string;
  // What a visitor reads for this stop.
  title: Localized;
  detail: Localized;
};

export type ItemRecord = {
  id: string; // the short id used in links and QR codes, e.g. ?item=4f2a
  passportId: string; // e.g. DPP-204839
  status: "demonstration";
  brand: string;
  sku: string;
  name: Localized;
  category: Localized;
  // How the footprint comparison names its peer, e.g. "a typical wool coat".
  typical: Localized;
  tagline: Localized;
  image: string;
  imageAlt: Localized;
  composition: Localized;
  madeIn: Localized;
  certifications: readonly string[];
  lifespanYears: readonly [number, number];
  // Owner-side facts. They never go into a signed record.
  owner: { since: string; timesWorn: number; condition: Localized };
  stops: readonly ItemStop[];
  journey: { countries: number; legsKm: readonly number[]; distanceKm: number };
  impact: { co2Kg: number; co2CategoryAverageKg: number; co2VsCategoryPercent: number; waterSavedLitres: number };
  care: readonly Localized[];
  // The accent used on this item's passport.
  tone: string;
};

// "2 April 2026" style, without relying on the visitor's time zone.
const MONTHS: Record<ItemLang, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
};
export function formatIsoDate(iso: string, lang: ItemLang = "en"): string {
  const [y, m, d] = iso.split("-").map(Number);
  const month = MONTHS[lang][m - 1];
  return lang === "pt" ? `${d} de ${month} de ${y}` : `${d} ${month} ${y}`;
}

// The link a QR code or NFC tag points at.
export function itemUrl(id: string, lang: ItemLang = "en", origin = "https://wornwith.care"): string {
  return `${origin}/${lang}?item=${encodeURIComponent(id)}`;
}

// Which wardrobe piece belongs to which passport, for the pieces that came
// with the app before items had ids.
export const SEED_ITEM_IDS: Record<string, string> = {
  seed_name_marais: "4f2a",
  seed_name_silk: "s1lk",
  seed_name_linen: "l1n3",
};
