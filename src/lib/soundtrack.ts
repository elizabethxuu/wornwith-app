// What the Listening Room plays: today's atmosphere, in the sound the
// listener likes. Each genre has a calm and a bright set; the atmosphere
// decides which one (a rainy north window gets the calm set, a first
// espresso the bright one). The listener's pick is kept on this device.
// Loaded only with the menu card and the Listening Room, so none of this
// (labels included) weighs on the first visit.
import type { Atmosphere } from "./interlude";

export type Genre = "mix" | "indie" | "rap" | "house" | "rnb" | "jazz" | "classical";
type SpotifyArtist = { name: string; id: string };
// A set can name more than one artist to play; they take turns by day.
type ArtistSet = { artists: string[]; spotifyArtist: SpotifyArtist | SpotifyArtist[] };

// Listed in the order the chips show. "mix" rotates through the rest by day.
export const GENRES: Genre[] = ["mix", "indie", "rap", "house", "rnb", "jazz", "classical"];
const ROTATION: Exclude<Genre, "mix">[] = ["indie", "rap", "house", "rnb", "jazz", "classical"];

const LABELS: Record<Genre, Record<"en" | "fr" | "pt", string>> = {
  mix: { en: "Mix", fr: "Mix", pt: "Mix" },
  indie: { en: "Indie & folk", fr: "Indie & folk", pt: "Indie & folk" },
  rap: { en: "Rap", fr: "Rap", pt: "Rap" },
  house: { en: "House", fr: "House", pt: "House" },
  rnb: { en: "R&B & soul", fr: "R&B & soul", pt: "R&B & soul" },
  jazz: { en: "Jazz", fr: "Jazz", pt: "Jazz" },
  classical: { en: "Piano & ambient", fr: "Piano & ambient", pt: "Piano & ambient" },
};
const YOUR_SOUND = { en: "Your sound", fr: "Votre son", pt: "O seu som" };

export const genreLabel = (g: Genre, lang: string) => LABELS[g][(lang as "en") in LABELS[g] ? (lang as "en") : "en"];
export const yourSoundLabel = (lang: string) => YOUR_SOUND[(lang as "en") in YOUR_SOUND ? (lang as "en") : "en"];

// Spotify artist IDs checked against their artist pages.
const LITTLE_SIMZ = { name: "Little Simz", id: "6eXZu6O7nAUA5z6vLV8NKI" };
const KENDRICK = { name: "Kendrick Lamar", id: "2YZyLoL8N0Wb9xBt1NhZWg" };
const BONOBO = { name: "Bonobo", id: "0cmWgDlu9CwTgxPhf403hb" };
const SADE = { name: "Sade", id: "47zz7sob9NUcODy0BTDvKx" };
const SZA = { name: "SZA", id: "7tYKF4w9nC0nq9CsPZTHyP" };
const CHET_BAKER = { name: "Chet Baker", id: "3rxeQlsv0Sc2nyYaZ5W71T" };
const THUNDERCAT = { name: "Thundercat", id: "4frXpPxQQZwbCu3eTGnZEw" };
const NILS_FRAHM = { name: "Nils Frahm", id: "5gqhueRUZEa7VDnQt4HODp" };
const EINAUDI = { name: "Ludovico Einaudi", id: "2uFUBdaVGtyMqckSeCl0Qj" };
const FRED_AGAIN = { name: "Fred again..", id: "4oLeXFyACqeem2VImYeBFe" };
const KAYTRANADA = { name: "KAYTRANADA", id: "6qgnBH6iDM91ipVXv28OMu" };

const SETS: Record<Exclude<Genre, "mix" | "indie">, { calm: ArtistSet; bright: ArtistSet }> = {
  rap: {
    calm: { artists: ["Little Simz", "Noname", "Saba"], spotifyArtist: LITTLE_SIMZ },
    bright: { artists: ["Kendrick Lamar", "Little Simz", "Tyler, The Creator"], spotifyArtist: KENDRICK },
  },
  house: {
    calm: { artists: ["Bonobo", "Fred again..", "Ben Böhmer"], spotifyArtist: BONOBO },
    bright: { artists: ["Fred again..", "KAYTRANADA", "Bonobo"], spotifyArtist: [FRED_AGAIN, KAYTRANADA] },
  },
  rnb: {
    calm: { artists: ["Sade", "Frank Ocean", "Cleo Sol"], spotifyArtist: SADE },
    bright: { artists: ["SZA", "Jorja Smith", "Kali Uchis"], spotifyArtist: SZA },
  },
  jazz: {
    calm: { artists: ["Chet Baker", "Bill Evans", "Norah Jones"], spotifyArtist: CHET_BAKER },
    bright: { artists: ["Thundercat", "BADBADNOTGOOD", "Tom Misch"], spotifyArtist: THUNDERCAT },
  },
  classical: {
    calm: { artists: ["Nils Frahm", "Ólafur Arnalds", "Max Richter"], spotifyArtist: NILS_FRAHM },
    bright: { artists: ["Ludovico Einaudi", "Nils Frahm", "Ólafur Arnalds"], spotifyArtist: EINAUDI },
  },
};

// Quiet, inward atmospheres take the calm set; the rest the bright one.
const CALM = new Set(["after_rain", "north_window", "winter_sun", "late_afternoon"]);

export type Sound = { genre: Exclude<Genre, "mix">; artists: string[]; spotifyArtist?: SpotifyArtist };

export function soundFor(atmosphere: Atmosphere, genre: Genre, date: Date = new Date()): Sound {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const g = genre === "mix" ? ROTATION[day % ROTATION.length] : genre;
  if (g === "indie") return { genre: g, artists: atmosphere.artists, spotifyArtist: atmosphere.spotifyArtist };
  const set = SETS[g][CALM.has(atmosphere.key) ? "calm" : "bright"];
  if (!Array.isArray(set.spotifyArtist)) return { genre: g, artists: set.artists, spotifyArtist: set.spotifyArtist };
  // Turn-taking leads: today's lead plays and is listed first.
  const lead = set.spotifyArtist[day % set.spotifyArtist.length];
  return { genre: g, artists: [lead.name, ...set.artists.filter((a) => a !== lead.name)], spotifyArtist: lead };
}

export const soundSearchUrl = (s: Sound) => `https://open.spotify.com/search/${encodeURIComponent(s.artists.join(" "))}`;

// The listener's pick, on this device only.
const KEY = "wornwith:sound";
export const SOUND_CHANGED = "wornwith:sound-changed";
export function loadGenre(): Genre {
  try {
    const v = localStorage.getItem(KEY) as Genre | null;
    return v && GENRES.includes(v) ? v : "mix";
  } catch {
    return "mix";
  }
}
export function saveGenre(g: Genre) {
  try { localStorage.setItem(KEY, g); } catch { /* private mode: keep it for this visit only */ }
  window.dispatchEvent(new CustomEvent(SOUND_CHANGED, { detail: g }));
}
