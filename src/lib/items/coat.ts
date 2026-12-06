// The demonstration coat, as one record. Everything the app says about the
// coat's identity, journey and impact starts here; GARMENT (lib/garment) and
// the signed passport (lib/passportRecord) are views of this record.
//
// The signed fields below must not change without republishing the record on
// Base: the public file public/passport/DPP-204839.json has to match them.

import type { ItemRecord } from "./types";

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

const same = (s: string) => ({ en: s, fr: s, pt: s });

export const COAT: ItemRecord & { sku: string; imagePng: string; recordedOn: string; estLifespan: string } = {
  id: "4f2a",
  passportId: "DPP-204839",
  status: "demonstration",
  brand: "COS",
  sku: "COS-8821",
  name: same("COS Black Wool Funnel-Neck Coat"),
  category: { en: "Coat", fr: "Manteau", pt: "Casaco" },
  tagline: { en: "Sustainable materials, timeless style", fr: "Matières durables, style intemporel", pt: "Materiais sustentáveis, estilo intemporal" },
  image: "/images/cos-wool-jacket.webp",
  imagePng: "/images/cos-wool-jacket.png",
  imageAlt: { en: "Black wool funnel-neck coat", fr: "Manteau noir en laine à col cheminée", pt: "Casaco preto de lã de gola alta" },
  composition: { en: "70% Recycled Wool", fr: "70 % laine recyclée", pt: "70% lã reciclada" },
  madeIn: { en: "Italy & Portugal", fr: "Italie et Portugal", pt: "Itália e Portugal" },
  certifications: ["RWS", "GRS"],
  lifespanYears: [8, 10],
  owner: { since: "2026-04-02", timesWorn: 18, condition: { en: "Excellent", fr: "Excellent", pt: "Excelente" } },
  stops: [
    { ...COAT_SUPPLY_CHAIN[0], title: { en: "Wool farm", fr: "Élevage", pt: "Quinta de lã" }, detail: same("Canterbury, New Zealand") },
    { ...COAT_SUPPLY_CHAIN[1], title: { en: "Spinning & weaving", fr: "Filature et tissage", pt: "Fiação e tecelagem" }, detail: same("Biella, Italy") },
    { ...COAT_SUPPLY_CHAIN[2], title: { en: "Cut & sewn", fr: "Coupe et couture", pt: "Corte e costura" }, detail: same("Porto, Portugal") },
    { ...COAT_SUPPLY_CHAIN[3], title: { en: "Boutique", fr: "Boutique", pt: "Loja" }, detail: same("Paris, France") },
  ],
  journey: COAT_JOURNEY,
  impact: {
    co2Kg: Math.round((COAT_IMPACT.co2CategoryAverageKg - COAT_IMPACT.co2SavedKg) * 10) / 10,
    co2CategoryAverageKg: COAT_IMPACT.co2CategoryAverageKg,
    co2VsCategoryPercent: COAT_IMPACT.co2VsCategoryPercent,
    waterSavedLitres: COAT_IMPACT.waterSavedLitres,
  },
  care: [
    { en: "Brush after wearing, with the grain.", fr: "Brossez après chaque port, dans le sens du poil.", pt: "Escove depois de usar, no sentido do pelo." },
    { en: "Air it on a broad hanger instead of washing.", fr: "Aérez-le sur un cintre large plutôt que de le laver.", pt: "Areje-o num cabide largo em vez de o lavar." },
    { en: "Steam out creases; dry clean rarely.", fr: "Défroissez à la vapeur ; nettoyage à sec rarement.", pt: "Tire os vincos com vapor; limpeza a seco raramente." },
    { en: "Store it covered in breathable cotton.", fr: "Rangez-le sous une housse en coton respirant.", pt: "Guarde-o numa capa de algodão respirável." },
  ],
  tone: "#2B2622",
  recordedOn: "5 April 2026",
  estLifespan: "6+ years",
};
