// Sign-in and wardrobe sync, loaded on demand (see lib/cloud.ts).
//
// One row per person in the `wardrobes` table (supabase/schema.sql), holding
// the whole wardrobe as JSON. Row-level security means each person can only
// read and write their own row.
//
// How two devices agree: each device remembers when it last synced. On open,
// whichever side changed since then wins; if both changed (or this is the
// device's first sync), the two lists are merged, nothing is dropped, and the
// result is saved to both.

import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { CLOUD_FLAG } from "./cloud";
import { mergeWardrobes } from "./wardrobeMerge";
import { loadWardrobe, wardrobeStorageKey, type WardrobeItem } from "./persistence";
import { loadOwned, ownedStorageKey, type OwnedRecord } from "./items/owned";
import type { ItemRecord } from "./items/types";

export type CloudState = {
  status: "signed_out" | "sending" | "sent" | "signed_in" | "syncing" | "error";
  email?: string;
  syncedAt?: number;
  error?: string;
};

const SYNCED_AT = "wornwith:cloudSyncedAt";
const env = import.meta.env as Record<string, string>;
let client: SupabaseClient | null = null;
let session: Session | null = null;
let state: CloudState = { status: "signed_out" };
const listeners = new Set<(s: CloudState) => void>();
let pushTimer: number | undefined;
let started = false;

function set(next: Partial<CloudState>) {
  state = { ...state, ...next };
  listeners.forEach((fn) => fn(state));
}
export function getCloudState(): CloudState { return state; }
export function onCloudState(fn: (s: CloudState) => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

function sb(): SupabaseClient {
  if (!client) {
    client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce", storageKey: "wornwith:auth" },
    });
  }
  return client;
}

const num = (k: string) => { try { return Number(localStorage.getItem(k) || 0); } catch { return 0; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage full or blocked */ } };


type Bundle = { items: WardrobeItem[]; owned: OwnedRecord[] };
const localBundle = (): Bundle => ({ items: loadWardrobe(), owned: loadOwned() });
const localChangedAt = () => Math.max(num(`${wardrobeStorageKey()}At`), num(`${ownedStorageKey()}At`));

function writeLocal(b: Bundle, at: number) {
  put(wardrobeStorageKey(), JSON.stringify(b.items));
  put(`${wardrobeStorageKey()}At`, String(at));
  put(ownedStorageKey(), JSON.stringify(b.owned));
  put(`${ownedStorageKey()}At`, String(at));
  window.dispatchEvent(new Event("ww:wardrobe-replaced"));
}

// Photos: a photo taken on this device is a data: address. Before syncing it
// goes to the account's private folder in storage (photos/<user id>/…), and
// the record keeps its path. Each device gets a fresh signed link to show it.
async function upload(dataUrl: string): Promise<string | null> {
  if (!session) return null;
  const blob = await (await fetch(dataUrl)).blob();
  const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  const name = Array.from(new Uint8Array(digest).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
  const path = `${session.user.id}/${name}.jpg`;
  const { error } = await sb().storage.from("photos").upload(path, blob, { contentType: blob.type || "image/jpeg", upsert: true });
  return error ? null : path;
}
async function uploadPhotos(b: Bundle): Promise<Bundle> {
  const fix = async <T extends { photo?: string; photoPath?: string }>(x: T): Promise<T> => {
    if (!x.photo?.startsWith("data:")) return x;
    const path = await upload(x.photo);
    return path ? { ...x, photoPath: path } : x;
  };
  return { items: await Promise.all(b.items.map(fix)), owned: await Promise.all(b.owned.map(fix)) };
}
// What goes up: paths, not the pictures themselves (and no expiring links).
const forCloud = <T extends { photo?: string; photoPath?: string }>(x: T): T => (x.photoPath ? { ...x, photo: undefined } : x);
async function signPhotos(b: Bundle): Promise<Bundle> {
  const paths = [...b.items, ...b.owned].map((x) => x.photoPath).filter((p): p is string => !!p);
  if (!paths.length) return b;
  const { data } = await sb().storage.from("photos").createSignedUrls(paths, 60 * 60 * 24 * 30);
  const url = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
  const fix = <T extends { photo?: string; photoPath?: string }>(x: T): T => (x.photoPath && url.get(x.photoPath) && !x.photo?.startsWith("data:") ? { ...x, photo: url.get(x.photoPath) } : x);
  return { items: b.items.map(fix), owned: b.owned.map(fix) };
}

async function push(local: Bundle) {
  if (!session) return;
  const b = await uploadPhotos(local);
  const updated_at = new Date().toISOString();
  const { error } = await sb().from("wardrobes").upsert({ user_id: session.user.id, items: b.items.map(forCloud), owned: b.owned.map(forCloud), updated_at });
  if (error) throw error;
  // Keep the uploaded paths locally too, so photos aren't uploaded twice.
  if (b !== local) { put(wardrobeStorageKey(), JSON.stringify(b.items)); put(ownedStorageKey(), JSON.stringify(b.owned)); }
  const at = Date.parse(updated_at);
  put(SYNCED_AT, String(at));
  set({ status: "signed_in", syncedAt: at, error: undefined });
}

async function pull() {
  if (!session) return;
  set({ status: "syncing" });
  try {
    const { data, error } = await sb().from("wardrobes").select("items, owned, updated_at").eq("user_id", session.user.id).maybeSingle();
    if (error) throw error;
    const local = localBundle();
    const localAt = localChangedAt();
    const last = num(SYNCED_AT);
    if (!data) return await push(local);
    const remote: Bundle = await signPhotos({
      items: (Array.isArray(data.items) ? data.items : []) as WardrobeItem[],
      owned: (Array.isArray(data.owned) ? data.owned : []) as OwnedRecord[],
    });
    const remoteAt = Date.parse(data.updated_at);
    const localChanged = !last || localAt > last;
    const remoteChanged = !last || remoteAt > last;
    if (remoteChanged && !localChanged) {
      writeLocal(remote, remoteAt);
      put(SYNCED_AT, String(remoteAt));
      set({ status: "signed_in", syncedAt: remoteAt });
    } else if (localChanged && !remoteChanged) {
      await push(local);
    } else if (localChanged && remoteChanged) {
      const merged: Bundle = { items: mergeWardrobes(local.items, remote.items), owned: [...local.owned, ...remote.owned.filter((r) => !local.owned.some((o) => o.id === r.id))] };
      writeLocal(merged, Date.now());
      await push(merged);
    } else {
      set({ status: "signed_in", syncedAt: last });
    }
  } catch (e) {
    set({ status: "error", error: e instanceof Error ? e.message : String(e) });
  }
}

function apply(next: Session | null) {
  const wasIn = !!session;
  session = next;
  if (next) {
    put(CLOUD_FLAG, "1");
    set({ status: "signed_in", email: next.user.email ?? undefined });
    if (!wasIn) void pull();
    // Tidy the address bar after arriving from the emailed link.
    if (/[?&]code=/.test(window.location.search)) {
      const u = new URL(window.location.href);
      u.searchParams.delete("code");
      window.history.replaceState(null, "", u.toString());
    }
  } else {
    try { localStorage.removeItem(CLOUD_FLAG); } catch { /* ignore */ }
    set({ status: "signed_out", email: undefined, syncedAt: undefined });
  }
}

export async function initCloud(): Promise<void> {
  if (started) return;
  started = true;
  const { data } = await sb().auth.getSession();
  apply(data.session);
  sb().auth.onAuthStateChange((_event, s) => apply(s));
  // Every local save is sent up a moment later.
  window.addEventListener("ww:wardrobe-saved", () => {
    if (!session) return;
    window.clearTimeout(pushTimer);
    pushTimer = window.setTimeout(() => { push(localBundle()).catch((e) => set({ status: "error", error: String(e?.message ?? e) })); }, 1200);
  });
}

export async function sendSignInLink(email: string): Promise<void> {
  await initCloud();
  set({ status: "sending", error: undefined });
  const back = `${window.location.origin}${window.location.pathname}`;
  const { error } = await sb().auth.signInWithOtp({ email, options: { emailRedirectTo: back, shouldCreateUser: true } });
  if (error) set({ status: "error", error: error.message });
  else set({ status: "sent", email });
}

export async function signOut(): Promise<void> {
  await sb().auth.signOut();
  try { localStorage.removeItem(SYNCED_AT); } catch { /* ignore */ }
  apply(null);
}

export async function syncNow(): Promise<void> { await pull(); }

// Claiming a piece: records in the account that this person owns it. With a
// serial (from a brand's tag) it is that exact garment; without one, the
// product. A piece someone else has claimed can only move by a handover.
export async function claimPiece(itemId: string, serial?: string): Promise<"claimed" | "taken" | "error"> {
  await initCloud();
  if (!session) return "error";
  const { data, error } = await sb().rpc("claim_piece", { p_item_id: itemId, p_serial: serial ?? null });
  if (error) return "error";
  return data === "taken" ? "taken" : "claimed";
}

// Passing a piece on: the owner gets a one-time code (put in the handover
// link); whoever opens it signed in becomes the owner.
export async function startHandover(itemId: string, serial?: string): Promise<string | null> {
  await initCloud();
  const { data, error } = await sb().rpc("start_handover", { p_item_id: itemId, p_serial: serial ?? null });
  return error ? null : (data as string);
}
export async function acceptHandover(code: string): Promise<boolean> {
  await initCloud();
  const { error } = await sb().rpc("accept_handover", { p_code: code });
  return !error;
}

// Brand passports: public records a brand publishes (?item=b-…).
export async function fetchBrandItem(id: string): Promise<ItemRecord | null> {
  const { data, error } = await sb().from("items").select("record").eq("id", id).eq("published", true).maybeSingle();
  return error || !data ? null : (data.record as ItemRecord);
}
export async function myBrands(): Promise<{ id: string; name: string }[]> {
  await initCloud();
  if (!session) return [];
  const { data } = await sb().from("brand_members").select("brands(id, name)").eq("user_id", session.user.id);
  return (data ?? []).map((r) => (r as unknown as { brands: { id: string; name: string } }).brands).filter(Boolean);
}
export async function publishItems(brandId: string, records: ItemRecord[], gtins: (string | undefined)[]): Promise<boolean> {
  await initCloud();
  const rows = records.map((record, i) => ({ id: record.id, brand_id: brandId, gtin: gtins[i] ?? null, record, published: true, updated_at: new Date().toISOString() }));
  const { error } = await sb().from("items").upsert(rows);
  return !error;
}
export async function findBrandItemByGtin(gtin: string): Promise<string | null> {
  const { data } = await sb().from("items").select("id").eq("gtin", gtin).eq("published", true).limit(1).maybeSingle();
  return data?.id ?? null;
}
