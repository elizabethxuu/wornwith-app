// The brand portal's spreadsheet format: one product per row. A brand exports
// it from its own system (or fills in the template), and each row becomes a
// published passport. Columns, in any order (header names are matched loosely):
//
//   name, category, composition, made_in, gtin, care, stops, co2_kg, typical_kg, image
//
// - care: steps separated by "|"           e.g. Wash at 30°C | Dry flat
// - stops: "Title @ Place" separated by "|" e.g. Spinning @ Biella, Italy | Sewing @ Porto, Portugal
// - co2_kg / typical_kg: the product's footprint and its category's, if known

import type { ItemRecord, Localized } from "./items/types";
import { validGtin, gtin14 } from "./scan";

export type BrandRow = Record<string, string>;
export type RowResult = { record: ItemRecord; gtin?: string; problems: string[] };

export function parseCsv(text: string): BrandRow[] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim())) rows.push(row);
  if (!rows.length) return [];
  const head = rows[0].map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""));
  return rows.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()])));
}

const same = (s: string): Localized => ({ en: s, fr: s, pt: s });
const pick = (r: BrandRow, ...keys: string[]) => keys.map((k) => r[k]).find((v) => v) ?? "";

// A stable id from the brand and the product, so re-uploading updates it.
export function itemIdFor(brand: string, key: string): string {
  let h = 2166136261;
  for (const ch of `${brand}|${key}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return `b-${(h >>> 0).toString(36).padStart(7, "0").slice(0, 7)}`;
}

export function rowToRecord(r: BrandRow, brand: string, index: number): RowResult {
  const problems: string[] = [];
  const name = pick(r, "name", "product", "product_name", "title");
  if (!name) problems.push("name");
  const rawGtin = pick(r, "gtin", "ean", "upc", "barcode").replace(/\D/g, "");
  const gtin = rawGtin && validGtin(rawGtin) ? gtin14(rawGtin) : undefined;
  if (rawGtin && !gtin) problems.push("gtin");
  const category = pick(r, "category", "type").toLowerCase() || "other";
  const stops = pick(r, "stops", "journey", "supply_chain").split("|").map((s) => s.trim()).filter(Boolean).map((s, i) => {
    const [title, place = ""] = s.split("@").map((x) => x.trim());
    return { stage: `step_${i + 1}`, place, code: `${(place.split(",").pop() ?? "").trim().slice(0, 2).toUpperCase() || "XX"}-${String(i + 1).padStart(4, "0")}`, title: same(title), detail: same(place) };
  });
  const co2 = Number(pick(r, "co2_kg", "co2", "footprint_kg")) || 0;
  const typical = Number(pick(r, "typical_kg", "category_kg")) || 0;
  const record: ItemRecord = {
    id: itemIdFor(brand, gtin ?? `${name}|${index}`),
    passportId: `DPP-${(gtin ?? String(index + 1)).slice(-8)}`,
    status: "demonstration",
    brand,
    sku: pick(r, "sku", "style", "style_number"),
    name: same(name),
    category: same(category.charAt(0).toUpperCase() + category.slice(1)),
    typical: same(`a typical ${category}`),
    tagline: same(pick(r, "tagline", "description")),
    image: pick(r, "image", "image_url", "photo") || "/icon-512.png",
    imageAlt: same(name),
    composition: same(pick(r, "composition", "materials", "fabric")),
    madeIn: same(pick(r, "made_in", "country", "origin")),
    certifications: pick(r, "certifications").split("|").map((s) => s.trim()).filter(Boolean),
    lifespanYears: [Number(pick(r, "life_min")) || 5, Number(pick(r, "life_max")) || 8],
    owner: { since: new Date().toISOString().slice(0, 10), timesWorn: 0, condition: same("New") },
    stops,
    journey: { countries: new Set(stops.map((s) => (s.detail.en.split(",").pop() ?? "").trim())).size, legsKm: stops.slice(1).map(() => 0), distanceKm: 0 },
    impact: { co2Kg: co2, co2CategoryAverageKg: typical, co2VsCategoryPercent: co2 && typical ? Math.round((1 - co2 / typical) * 100) : 0, waterSavedLitres: 0 },
    care: pick(r, "care", "care_instructions").split("|").map((s) => s.trim()).filter(Boolean).map(same),
    tone: "#2B2622",
  };
  return { record, gtin, problems };
}

export const SAMPLE_CSV = `name,category,composition,made_in,gtin,care,stops,co2_kg,typical_kg
Merino crew-neck,knit,100% merino wool,Portugal,4006381333931,Hand wash cold | Dry flat | Store folded,"Wool farm @ Canterbury, New Zealand | Spinning @ Biella, Italy | Knitting @ Porto, Portugal",7.1,9.5
Organic cotton shirt,shirt,100% organic cotton,Portugal,036000291452,Wash at 30°C | Line dry | Iron while damp,"Cotton farm @ Izmir, Turkey | Weaving @ Guimarães, Portugal | Sewing @ Porto, Portugal",4.2,5.5
`;
