// Every garment with a passport, as full records. Loaded only by the item
// pages, so the first visit stays light. To add a garment, add a record here
// (and a photo in public/images/items).
//
// The silk dress and linen trousers are illustrative samples: invented
// figures for unbranded pieces, labelled as such on their pages.

import { COAT, COAT_JOURNEY, COAT_SUPPLY_CHAIN, COAT_IMPACT } from "./coat";
import type { ItemRecord, Localized } from "./types";

const same = (s: string): Localized => ({ en: s, fr: s, pt: s });

export const COAT_ITEM: ItemRecord = {
  id: COAT.id,
  passportId: COAT.passportId,
  status: "demonstration",
  brand: COAT.brand,
  sku: COAT.sku,
  name: same(COAT.name),
  category: { en: "Coat", fr: "Manteau", pt: "Casaco" },
  typical: { en: "a typical wool coat", fr: "un manteau en laine courant", pt: "um casaco de lã comum" },
  tagline: { en: COAT.tagline, fr: "Matières durables, style intemporel", pt: "Materiais sustentáveis, estilo intemporal" },
  image: COAT.image,
  imageAlt: { en: "Black wool funnel-neck coat", fr: "Manteau noir en laine à col cheminée", pt: "Casaco preto de lã de gola alta" },
  composition: { en: COAT.composition, fr: "70 % laine recyclée", pt: "70% lã reciclada" },
  madeIn: { en: COAT.madeIn, fr: "Italie et Portugal", pt: "Itália e Portugal" },
  certifications: COAT.certifications,
  lifespanYears: COAT.lifespanYears,
  owner: { since: COAT.owner.since, timesWorn: COAT.owner.timesWorn, condition: { en: "Excellent", fr: "Excellent", pt: "Excelente" } },
  stops: [
    { ...COAT_SUPPLY_CHAIN[0], title: { en: "Wool farm", fr: "Élevage", pt: "Quinta de lã" }, detail: { en: "Canterbury, New Zealand", fr: "Canterbury, Nouvelle-Zélande", pt: "Canterbury, Nova Zelândia" } },
    { ...COAT_SUPPLY_CHAIN[1], title: { en: "Spinning & weaving", fr: "Filature et tissage", pt: "Fiação e tecelagem" }, detail: { en: "Biella, Italy", fr: "Biella, Italie", pt: "Biella, Itália" } },
    { ...COAT_SUPPLY_CHAIN[2], title: { en: "Cut & sewn", fr: "Coupe et couture", pt: "Corte e costura" }, detail: same("Porto, Portugal") },
    { ...COAT_SUPPLY_CHAIN[3], title: { en: "Boutique", fr: "Boutique", pt: "Loja" }, detail: { en: "Paris, France", fr: "Paris, France", pt: "Paris, França" } },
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
};

export const SILK_DRESS: ItemRecord = {
  id: "s1lk",
  passportId: "DPP-204840",
  status: "demonstration",
  brand: "Sample piece",
  sku: "WWC-S-0207",
  name: { en: "Silk Slip Dress", fr: "Robe nuisette en soie", pt: "Vestido de alças em seda" },
  category: { en: "Dress", fr: "Robe", pt: "Vestido" },
  typical: { en: "a typical silk dress", fr: "une robe en soie courante", pt: "um vestido de seda comum" },
  tagline: { en: "Cut on the bias, made to move", fr: "Coupée en biais, faite pour bouger", pt: "Cortado em viés, feito para se mover" },
  image: "/images/wardrobe/dress.webp",
  imageAlt: { en: "Silk slip dress on a hanger", fr: "Robe nuisette en soie sur un cintre", pt: "Vestido de alças em seda num cabide" },
  composition: { en: "100% Mulberry Silk", fr: "100 % soie de mûrier", pt: "100% seda de amoreira" },
  madeIn: { en: "Italy & Portugal", fr: "Italie et Portugal", pt: "Itália e Portugal" },
  certifications: ["OEKO-TEX"],
  lifespanYears: [6, 8],
  owner: { since: "2026-06-02", timesWorn: 7, condition: { en: "Very good", fr: "Très bon", pt: "Muito bom" } },
  stops: [
    { stage: "silk_farm", place: "China", code: "CN-S1104", title: { en: "Silk farm", fr: "Sériciculture", pt: "Sericicultura" }, detail: { en: "Zhejiang, China", fr: "Zhejiang, Chine", pt: "Zhejiang, China" } },
    { stage: "weaving", place: "Italy", code: "IT-S2271", title: { en: "Weaving & dyeing", fr: "Tissage et teinture", pt: "Tecelagem e tingimento" }, detail: { en: "Como, Italy", fr: "Côme, Italie", pt: "Como, Itália" } },
    { stage: "sewing", place: "Portugal", code: "PT-S3318", title: { en: "Cut & sewn", fr: "Coupe et couture", pt: "Corte e costura" }, detail: same("Lisboa, Portugal") },
    { stage: "retail", place: "UK", code: "UK-S4402", title: { en: "Shop", fr: "Boutique", pt: "Loja" }, detail: { en: "London, United Kingdom", fr: "Londres, Royaume-Uni", pt: "Londres, Reino Unido" } },
  ],
  // Hangzhou → Como → Lisbon → London, straight-line, to the nearest 100 km.
  journey: { countries: 4, legsKm: [9000, 1700, 1600], distanceKm: 12300 },
  impact: { co2Kg: 6.4, co2CategoryAverageKg: 7.9, co2VsCategoryPercent: 19, waterSavedLitres: 600 },
  care: [
    { en: "Hand wash cold with a silk detergent.", fr: "Lavez à la main à froid avec une lessive pour soie.", pt: "Lave à mão em água fria com detergente para seda." },
    { en: "Roll in a towel; never wring.", fr: "Roulez-la dans une serviette ; ne l'essorez jamais.", pt: "Enrole numa toalha; nunca torça." },
    { en: "Dry flat, out of direct sun.", fr: "Séchez à plat, à l'abri du soleil.", pt: "Seque na horizontal, longe do sol direto." },
    { en: "Steam on low, or press inside out.", fr: "Vapeur douce, ou repassez sur l'envers.", pt: "Vapor suave, ou passe do avesso." },
  ],
  tone: "#5F7A5C",
};

export const LINEN_TROUSERS: ItemRecord = {
  id: "l1n3",
  passportId: "DPP-204841",
  status: "demonstration",
  brand: "Sample piece",
  sku: "WWC-L-0114",
  name: { en: "Linen Trousers", fr: "Pantalon en lin", pt: "Calças de linho" },
  category: { en: "Trousers", fr: "Pantalon", pt: "Calças" },
  typical: { en: "a typical pair of linen trousers", fr: "un pantalon en lin courant", pt: "umas calças de linho comuns" },
  tagline: { en: "Soft from the first wear, softer every summer", fr: "Doux dès le premier port, plus doux chaque été", pt: "Macias desde o primeiro uso, mais a cada verão" },
  image: "/images/wardrobe/trousers.webp",
  imageAlt: { en: "Wide linen trousers", fr: "Pantalon large en lin", pt: "Calças largas de linho" },
  composition: { en: "100% European Flax Linen", fr: "100 % lin européen", pt: "100% linho europeu" },
  madeIn: { en: "Lithuania & Portugal", fr: "Lituanie et Portugal", pt: "Lituânia e Portugal" },
  certifications: ["European Flax", "OEKO-TEX"],
  lifespanYears: [8, 12],
  owner: { since: "2026-07-01", timesWorn: 2, condition: { en: "As new", fr: "Comme neuf", pt: "Como novo" } },
  stops: [
    { stage: "flax_field", place: "France", code: "FR-L0921", title: { en: "Flax field", fr: "Champ de lin", pt: "Campo de linho" }, detail: { en: "Normandy, France", fr: "Normandie, France", pt: "Normandia, França" } },
    { stage: "weaving", place: "Lithuania", code: "LT-L1336", title: { en: "Spinning & weaving", fr: "Filature et tissage", pt: "Fiação e tecelagem" }, detail: { en: "Kaunas, Lithuania", fr: "Kaunas, Lituanie", pt: "Kaunas, Lituânia" } },
    { stage: "sewing", place: "Portugal", code: "PT-L2245", title: { en: "Cut & sewn", fr: "Coupe et couture", pt: "Corte e costura" }, detail: same("Porto, Portugal") },
    { stage: "retail", place: "Portugal", code: "PT-L3102", title: { en: "Shop", fr: "Boutique", pt: "Loja" }, detail: same("Lisboa, Portugal") },
  ],
  // Caen → Kaunas → Porto → Lisbon, straight-line, to the nearest 100 km.
  journey: { countries: 3, legsKm: [1700, 2900, 300], distanceKm: 4900 },
  impact: { co2Kg: 4.6, co2CategoryAverageKg: 6.8, co2VsCategoryPercent: 32, waterSavedLitres: 900 },
  care: [
    { en: "Wash at 30°C with like colours.", fr: "Lavez à 30 °C avec des couleurs proches.", pt: "Lave a 30 °C com cores semelhantes." },
    { en: "Line dry; the creases are part of it.", fr: "Séchez sur un fil ; les plis en font partie.", pt: "Seque no estendal; os vincos fazem parte." },
    { en: "Iron while still slightly damp.", fr: "Repassez encore légèrement humide.", pt: "Passe a ferro ainda ligeiramente húmidas." },
    { en: "Fold rather than hang, to keep the knees.", fr: "Pliez plutôt que de suspendre, pour garder les genoux.", pt: "Dobre em vez de pendurar, para não marcar os joelhos." },
  ],
  tone: "#8E3D52",
};

export const CATALOG: readonly ItemRecord[] = [COAT_ITEM, SILK_DRESS, LINEN_TROUSERS];

export function findItem(id: string | null | undefined): ItemRecord | undefined {
  return CATALOG.find((i) => i.id === id);
}
