// Product analytics (PostHog, US region), alongside Vercel Web Analytics.
//
// Privacy: respects Do Not Track / Global Privacy Control, records no
// sessions, autocaptures nothing, keeps no cookies (memory persistence, so a
// visit is counted on its own), and sends only fixed event names with small
// fixed properties: never names, emails, notes or anything a person typed.
//
// Internal flag: opening any page with ?me=1 stops counting this browser for
// good (saved in localStorage); ?me=0 turns counting back on.
//
// posthog-js is loaded on demand after the app starts, so it isn't part of the
// first-visit JavaScript. Events fired before it loads are queued.

import type { PostHog } from "posthog-js";

const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const HOST = "https://us.i.posthog.com";
const OPT_OUT_KEY = "wwc_analytics_opt_out";

export type AnalyticsEvent =
  | { event: "passport_opened"; source: "tag_scan" | "direct" }
  | { event: "section_viewed"; section: "provenance" | "care" | "story" }
  | { event: "voice_played" }
  | { event: "language_changed"; language: "en" | "fr" | "pt" };

let client: PostHog | null = null;
let loading = false;
const queue: AnalyticsEvent[] = [];

function readOptOutFlag(): boolean {
  try {
    const me = new URLSearchParams(window.location.search).get("me");
    if (me === "1") localStorage.setItem(OPT_OUT_KEY, "1");
    if (me === "0") localStorage.removeItem(OPT_OUT_KEY);
    return localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

function doNotTrack(): boolean {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const w = window as Window & { doNotTrack?: string };
  return n.doNotTrack === "1" || w.doNotTrack === "1" || n.msDoNotTrack === "1" || n.globalPrivacyControl === true;
}

function send(e: AnalyticsEvent) {
  const { event, ...props } = e;
  client?.capture(event, props);
}

export function initAnalytics(): void {
  if (!KEY || loading || typeof window === "undefined") return;
  const optedOut = readOptOutFlag();
  if (doNotTrack()) return;
  loading = true;
  void import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(KEY, {
        api_host: HOST,
        respect_dnt: true,
        disable_session_recording: true,
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        disable_surveys: true,
        persistence: "memory",
        person_profiles: "never",
        mask_all_text: true,
        mask_all_element_attributes: true,
        ip: false,
      } as Parameters<typeof posthog.init>[1]);
      if (optedOut) {
        posthog.opt_out_capturing();
        queue.length = 0;
        return;
      }
      client = posthog;
      queue.splice(0).forEach(send);
    })
    .catch(() => undefined);
}

export function track(e: AnalyticsEvent): void {
  try {
    if (client) send(e);
    else if (loading && queue.length < 50) queue.push(e);
  } catch {
    // Analytics must never break the app.
  }
}
