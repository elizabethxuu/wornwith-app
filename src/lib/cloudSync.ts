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


function writeLocal(items: WardrobeItem[], at: number) {
  put(wardrobeStorageKey(), JSON.stringify(items));
  put(`${wardrobeStorageKey()}At`, String(at));
  window.dispatchEvent(new Event("ww:wardrobe-replaced"));
}

async function push(items: WardrobeItem[]) {
  if (!session) return;
  const updated_at = new Date().toISOString();
  const { error } = await sb().from("wardrobes").upsert({ user_id: session.user.id, items, updated_at });
  if (error) throw error;
  const at = Date.parse(updated_at);
  put(SYNCED_AT, String(at));
  set({ status: "signed_in", syncedAt: at, error: undefined });
}

async function pull() {
  if (!session) return;
  set({ status: "syncing" });
  try {
    const { data, error } = await sb().from("wardrobes").select("items, updated_at").eq("user_id", session.user.id).maybeSingle();
    if (error) throw error;
    const local = loadWardrobe();
    const localAt = num(`${wardrobeStorageKey()}At`);
    const last = num(SYNCED_AT);
    if (!data) return await push(local);
    const remote = (Array.isArray(data.items) ? data.items : []) as WardrobeItem[];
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
      const merged = mergeWardrobes(local, remote);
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
    pushTimer = window.setTimeout(() => { push(loadWardrobe()).catch((e) => set({ status: "error", error: String(e?.message ?? e) })); }, 1200);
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
