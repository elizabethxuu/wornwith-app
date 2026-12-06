// The coat, flattened for the screens. Its facts live in lib/items/coat.ts,
// one record per garment; other items have their own records in lib/items.

import { COAT } from "./items/coat";
import { formatIsoDate } from "./items/types";

// A flat view of the coat's record, kept in the shape the screens already use.
const [sy, sm, sd] = COAT.owner.since.split("-").map(Number);
export const GARMENT = {
  dppId: COAT.id,
  fullDppId: `#${COAT.passportId}`,
  brand: COAT.brand,
  brandSku: COAT.sku,
  name: COAT.name.en,
  tagline: COAT.tagline.en,
  image: COAT.image,
  // The PDF export embeds PNG, so it keeps its own copy.
  imagePng: COAT.imagePng,
  material: COAT.composition.en,
  madeIn: COAT.madeIn.en,
  certified: COAT.certifications.join(" · "),
  lifespan: `${COAT.lifespanYears[0]}–${COAT.lifespanYears[1]} years`,
  ownedSince: formatIsoDate(COAT.owner.since),
  ownedSinceDate: new Date(sy, sm - 1, sd), // real date, used to compute est. lifespan automatically
  lifespanYearsMin: COAT.lifespanYears[0],
  lifespanYearsMax: COAT.lifespanYears[1],
  timesWorn: `~${COAT.owner.timesWorn}`,
  condition: COAT.owner.condition.en,
  estLifespan: COAT.estLifespan,
  verifiedDate: COAT.recordedOn,
};

// Computes "X+ years" remaining automatically from today's date instead of
// a hardcoded string, updates on its own as time passes, no manual edits.
export function getEstimatedYearsRemaining(): string {
  const msPerYear = 1000 * 60 * 60 * 24 * 365.25;
  const yearsOwned = (Date.now() - GARMENT.ownedSinceDate.getTime()) / msPerYear;
  const remaining = Math.max(1, Math.round(GARMENT.lifespanYearsMin - yearsOwned));
  return `${remaining}+`;
}

export type Garment = typeof GARMENT;
