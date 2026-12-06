// The sample account (?demo=sam): a preview of what a signed-in person sees,
// with invented data. It lives in its own copy of storage (see the "demo:"
// keys in lib/persistence and lib/items/owned), so it never touches a real
// wardrobe, and it ends when the tab closes or with "Leave the sample".

import { wardrobeStorageKey, type WardrobeItem } from "./persistence";
import { ownedStorageKey, type OwnedRecord } from "./items/owned";

export const DEMO_FLAG = "wornwith:demo";

export function demoActive(): boolean {
  try { return !!sessionStorage.getItem(DEMO_FLAG); } catch { return false; }
}

export const SAMPLE_PERSON = { name: "Sam", email: "sam@example.com" };

export const SAMPLE_SWEATER: OwnedRecord = {
  id: "u-sam0001",
  origin: "owner",
  createdAt: "2026-12-05",
  name: "Navy cable-knit sweater",
  brand: "Ralph Lauren",
  category: "knit",
  composition: "100% cotton",
  madeIn: "China",
  size: "M",
  care: ["Hand wash cold", "Do not tumble dry", "Dry flat", "Cool iron if needed"],
  sourceUrl: "https://www.ralphlauren.com/",
};

export const SAMPLE_WARDROBE: WardrobeItem[] = [
  { name: "Navy cable-knit sweater", itemId: SAMPLE_SWEATER.id, tag: null, worn: "1×", note: "Bought today · Madison Avenue", brand: "Ralph Lauren", loggedAt: "2026-12-05", pinned: true },
  { name: "Black Wool Coat", nameKey: "seed_name_marais", itemId: "4f2a", tag: "DPP", worn: "18×", note: "Claimed from its tag", noteKey: "seed_note_marais", brand: "COS", loggedAt: "2026-03-14" },
  { name: "Linen Trousers", nameKey: "seed_name_linen", itemId: "l1n3", tag: null, worn: "2×", note: "Last: Lisbon trip", noteKey: "seed_note_linen", loggedAt: "2026-07-01" },
];

// Starts the sample: flags the tab and fills the sample's own storage.
export function startDemo(): void {
  try {
    const fresh = !sessionStorage.getItem(DEMO_FLAG);
    sessionStorage.setItem(DEMO_FLAG, "sam");
    // The keys below now point at the sample's own copy.
    if (fresh || !localStorage.getItem(wardrobeStorageKey())) {
      localStorage.setItem(wardrobeStorageKey(), JSON.stringify(SAMPLE_WARDROBE));
      localStorage.setItem(ownedStorageKey(), JSON.stringify([SAMPLE_SWEATER]));
    }
  } catch { /* storage blocked: the sample can't run */ }
}

export function leaveDemo(): void {
  try { sessionStorage.removeItem(DEMO_FLAG); } catch { /* ignore */ }
}
