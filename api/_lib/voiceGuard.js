// The coat speaks with a clone of Liz's voice, so the voice endpoint only
// says what the site itself wrote:
//  - lines built from the site's copy (listed in voiceLines.js), joined
//    together and with plain numbers ("21,400 km", "18 days"), or
//  - AI answers, which /api/ai signs as it sends them out.
// Anything else is refused, so the endpoint can't be used to make her voice
// say arbitrary words.
import { createHmac, timingSafeEqual } from "node:crypto";
import { VOICE_LINES } from "./voiceLines.js";

export const normalize = (s) => String(s).normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

let index;
function linesByFirstWord() {
  if (index) return index;
  index = new Map();
  for (const line of VOICE_LINES) {
    const words = line.split(" ");
    if (!index.has(words[0])) index.set(words[0], []);
    index.get(words[0]).push(words);
  }
  return index;
}

// True when the text is made only of whole site lines and numbers.
export function isSiteLine(text) {
  const w = normalize(text).split(" ").filter(Boolean);
  if (w.length === 0) return false;
  const reach = new Array(w.length + 1).fill(false);
  reach[0] = true;
  const byFirst = linesByFirstWord();
  for (let i = 0; i < w.length; i++) {
    if (!reach[i]) continue;
    if (/^\d+$/.test(w[i])) reach[i + 1] = true;
    for (const line of byFirst.get(w[i]) || []) {
      if (i + line.length > w.length) continue;
      let ok = true;
      for (let k = 1; k < line.length && ok; k++) ok = w[i + k] === line[k];
      if (ok) reach[i + line.length] = true;
    }
  }
  return reach[w.length];
}

// The signing key is derived from the ElevenLabs key already set on the
// server, so there's no extra secret to manage. Without it there's no
// premium voice anyway.
function signingKey() {
  const k = process.env.ELEVENLABS_API_KEY;
  return k ? createHmac("sha256", k).update("wornwith voice lines v1").digest() : null;
}

export function signLine(text) {
  const key = signingKey();
  return key ? createHmac("sha256", key).update(normalize(text)).digest("base64url") : null;
}

export function hasValidSignature(text, signature) {
  if (typeof signature !== "string" || !signature) return false;
  const good = signLine(text);
  if (!good) return false;
  const a = Buffer.from(signature);
  const b = Buffer.from(good);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const mayBeSpoken = (text, signature) => isSiteLine(text) || hasValidSignature(text, signature);
