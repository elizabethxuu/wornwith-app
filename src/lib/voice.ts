import { track } from "./analytics";
// The UI never needs to know which voice is actually speaking. It calls
// speak(text) and gets back one of three outcomes. When a premium provider
// is configured server-side (see api/voice.js), this starts returning
// "premium" automatically, no UI changes required.

export type VoiceResult =
  | { mode: "premium"; audioUrl: string }
  | { mode: "browser" }
  | { mode: "unavailable" };

// Recordings already made this visit, by their exact words, so Listen and
// replays play the very same audio (and don't spend credits again).
const recordings = new Map<string, string>();
const MAX_RECORDINGS = 24;

export async function requestVoice(text: string, signature?: string | null): Promise<VoiceResult> {
  track({ event: "voice_played" });
  const saved = recordings.get(text);
  if (saved) return { mode: "premium", audioUrl: saved };
  try {
    const res = await fetch("/api/voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(signature ? { text, signature } : { text }),
    });
    if (res.ok) {
      const blob = await res.blob();
      const audioUrl = URL.createObjectURL(blob);
      recordings.set(text, audioUrl);
      if (recordings.size > MAX_RECORDINGS) {
        const oldest = recordings.keys().next().value as string;
        URL.revokeObjectURL(recordings.get(oldest) as string);
        recordings.delete(oldest);
      }
      return { mode: "premium", audioUrl };
    }
  } catch {
    // network/endpoint issue, fall through to the dev-only fallback below
  }

  // No premium voice configured. The browser's built-in speech synthesis
  // is a real, working fallback, genuinely enabled everywhere now
  // (previously gated to development only, which meant "Listen" never
  // worked on the live site at all). Premium still takes over
  // automatically the moment ELEVENLABS_API_KEY is configured, with zero
  // changes needed here.
  if ("speechSynthesis" in window) {
    return { mode: "browser" };
  }

  return { mode: "unavailable" };
}

// Sends a recorded voice note to ElevenLabs Speech-to-Text (see
// api/transcribe.js). Returns the transcript, or null if transcription
// isn't configured/available, the caller should treat that as "no
// transcript," not an error, since the audio itself is already saved and
// playable regardless of whether a transcript comes back.
export async function transcribeVoiceNote(audioBase64: string, mimeType: string): Promise<string | null> {
  try {
    const res = await fetch("/api/transcribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audioBase64, mimeType }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.text === "string" && data.text.trim() ? data.text.trim() : null;
  } catch {
    return null;
  }
}
