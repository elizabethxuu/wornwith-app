// The demonstration coat, as one record. Everything the app says about the
// coat's identity, journey and impact starts here; GARMENT (lib/garment) and
// the signed passport (lib/passportRecord) are views of this record.
//
// The signed fields below must not change without republishing the record on
// Base: the public file public/passport/DPP-204839.json has to match them.

// Brand-side supply chain, as signed.
export const COAT_SUPPLY_CHAIN = [
  { stage: "wool_farm", place: "NZ", code: "NZ-F4821" },
  { stage: "milling", place: "Italy", code: "IT-F9043" },
  { stage: "ship", place: "Portugal", code: "PT-F2217" },
  { stage: "retail", place: "Paris", code: "FR-F6631" },
] as const;

// Straight-line distance of each leg (Canterbury → Biella → Porto → Paris),
// rounded to the nearest 100 km. The total is their sum.
export const COAT_JOURNEY = { countries: 4, legsKm: [18800, 1400, 1200], distanceKm: 21400 } as const;

// Impact figures, as signed. Illustrative estimates.
export const COAT_IMPACT = {
  co2VsCategoryPercent: 30,
  co2CategoryAverageKg: 12.1,
  recycledWaterPercent: 80,
  recyclabilityPercent: 92,
  renewableEnergyPercent: 78,
  ethicalSourcingPercent: 100,
  // 30% below the 12.1 kg category average: 12.1 × 0.30 ≈ 3.6 kg saved.
  co2SavedKg: 3.6,
  waterSavedLitres: 2400,
  topPercentOfBrands: 10,
} as const;

// The coat's core facts, in the form the first screen needs. Its translated
// details (stops, care, names in French and Portuguese) load with the item
// pages, from lib/items/catalog.ts, to keep the first visit light.
export const COAT = {
  id: "4f2a",
  passportId: "DPP-204839",
  brand: "COS",
  sku: "COS-8821",
  name: "COS Black Wool Funnel-Neck Coat",
  tagline: "Sustainable materials, timeless style",
  image: "/images/cos-wool-jacket.webp",
  imagePng: "/images/cos-wool-jacket.png",
  composition: "70% Recycled Wool",
  madeIn: "Italy & Portugal",
  certifications: ["RWS", "GRS"],
  lifespanYears: [8, 10],
  owner: { since: "2026-04-02", timesWorn: 18, condition: "Excellent" },
  recordedOn: "5 April 2026",
  estLifespan: "6+ years",
} as const;

// The other garments with passports (full records in lib/items/catalog.ts).
// Kept here, small, so the app can route ?item= links without loading them.
export const OTHER_ITEM_IDS: readonly string[] = ["s1lk", "l1n3"];
