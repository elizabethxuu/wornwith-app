// Accounts are optional. When the site has a Supabase project configured
// (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel), visitors can sign
// in with an emailed link and their wardrobe follows them to every device.
// Without those keys, nothing about accounts appears anywhere.
//
// This file is tiny on purpose: the sign-in and sync code (lib/cloudSync.ts)
// loads only for someone who is signed in or opens the sign-in form.

const env = (import.meta.env ?? {}) as Record<string, string | undefined>;
export const CLOUD_ON = Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY);

export const CLOUD_FLAG = "wornwith:cloud";

export function cloudSignedIn(): boolean {
  try { return localStorage.getItem(CLOUD_FLAG) === "1"; } catch { return false; }
}

// Called once when the app opens: resumes sync for a signed-in visitor, or
// finishes a sign-in when they arrive from the emailed link.
export function startCloud(): void {
  if (!CLOUD_ON || typeof window === "undefined") return;
  const fromEmail = /[?&#](code|access_token|token_hash)=/.test(window.location.search + window.location.hash);
  if (cloudSignedIn() || fromEmail) void import("./cloudSync").then((m) => m.initCloud());
}
