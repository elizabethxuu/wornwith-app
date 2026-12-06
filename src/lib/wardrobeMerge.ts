import type { WardrobeItem } from "./persistence";

// A piece's identity: its passport if it has one, otherwise its name and date.
const idOf = (w: WardrobeItem) => w.itemId ?? `${w.name}|${w.loggedAt ?? ""}`;

// Two copies of a wardrobe made into one: everything on this device, then
// anything only the other copy has. Nothing is dropped.
export function mergeWardrobes(local: WardrobeItem[], remote: WardrobeItem[]): WardrobeItem[] {
  const seen = new Set(local.map(idOf));
  return [...local, ...remote.filter((w) => !seen.has(idOf(w)))];
}
