// What's playing, shared across the app. The menu's play button starts a
// track; the NowPlaying pill (mounted once, at the app root) holds the actual
// player, so the music carries on when the menu closes and between chapters,
// like a soundtrack while getting ready for the day.
import { useSyncExternalStore } from "react";

export type Track = { uri: string; title: string; artist: string; fallbackUrl: string };
type State = { track: Track | null; playing: boolean };

let state: State = { track: null, playing: false };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const NP_TOGGLE = "wornwith:np-toggle";

export function getNowPlaying() {
  return state;
}
export function setPlaying(playing: boolean) {
  if (state.playing === playing) return;
  state = { ...state, playing };
  emit();
}
// Starts a track, or pauses and resumes it if it is the one already loaded.
export function playTrack(track: Track) {
  if (state.track?.uri === track.uri) {
    window.dispatchEvent(new Event(NP_TOGGLE));
    return;
  }
  state = { track, playing: true };
  emit();
}
export function togglePlayback() {
  window.dispatchEvent(new Event(NP_TOGGLE));
}
export function stopPlayback() {
  state = { track: null, playing: false };
  emit();
}
export function useNowPlaying() {
  return useSyncExternalStore(
    (f) => { subs.add(f); return () => { subs.delete(f); }; },
    () => state,
  );
}
