// Passports people make themselves, for garments no brand has shared a
// record for: read from the care label (and a photo), kept by the owner.
// They are private: stored on this device, and in the owner's account when
// signed in. They are always marked as added by the owner, not the brand.

export type OwnedRecord = {
  id: string; // "u-" + random
  origin: "owner";
  createdAt: string; // ISO date
  name: string;
  brand: string; // as printed on the label, or as the owner typed it
  category: string; // coat, knit, dress… (see CATEGORY_CO2)
  composition: string;
  madeIn: string;
  size?: string;
  care: string[];
  photo?: string; // data URL on this device; a stored-file address once synced
  photoPath?: string; // where the photo lives in the account's storage
  studio?: boolean; // the photo was redrawn as a studio photograph
  gtin?: string; // the product's barcode number, if the tag or label had one
  serial?: string; // this piece's serial, from a GS1 tag
  sourceUrl?: string; // the brand page the tag opened, if any
};

// Typical cradle-to-shop footprints by garment type, in kg CO₂e. Broad,
// illustrative figures for orientation only, shown as "typical for a knit",
// never as this piece's footprint.
export const CATEGORY_CO2: Record<string, number> = {
  coat: 12, jacket: 10, knit: 8, shirt: 5, top: 4, dress: 7, skirt: 5,
  trousers: 7, jeans: 20, shoes: 14, bag: 10, accessory: 2,
};

const KEY = "wornwith:ownedItems";
const ns = () => { try { return sessionStorage.getItem("wornwith:demo") ? `${KEY}:demo` : KEY; } catch { return KEY; } };

export function loadOwned(): OwnedRecord[] {
  try {
    const raw = JSON.parse(localStorage.getItem(ns()) || "[]");
    return Array.isArray(raw) ? raw.filter((r) => r && typeof r.id === "string" && r.origin === "owner") : [];
  } catch { return []; }
}

export function saveOwned(list: OwnedRecord[]): void {
  try {
    localStorage.setItem(ns(), JSON.stringify(list));
    localStorage.setItem(`${ns()}At`, String(Date.now()));
  } catch { /* storage full: the wardrobe entry still saves */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("ww:wardrobe-saved"));
}

export const ownedStorageKey = ns;

export function findOwned(id: string | null | undefined): OwnedRecord | undefined {
  return id ? loadOwned().find((r) => r.id === id) : undefined;
}

export function newOwnedId(): string {
  const a = new Uint8Array(5);
  (globalThis.crypto ?? { getRandomValues: (x: Uint8Array) => x.map(() => Math.floor(Math.random() * 256)) }).getRandomValues(a);
  return `u-${Array.from(a, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 8)}`;
}

// A record found by barcode: the owner may already have added this product.
export function findOwnedByGtin(gtin: string): OwnedRecord | undefined {
  return loadOwned().find((r) => r.gtin && r.gtin.padStart(14, "0") === gtin.padStart(14, "0"));
}
