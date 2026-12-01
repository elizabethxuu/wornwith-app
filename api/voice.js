// Vercel serverless function for premium AI voice narration.
//
// This is the real integration point, not a placeholder to be rewritten
// later, it already speaks ElevenLabs' actual API. It's simply inactive
// until an ELEVENLABS_API_KEY is added in Vercel's Environment Variables
// (Settings → Environment Variables), same pattern as the Gemini/Anthropic
// key for AI reflections. No frontend changes are needed when you add it.

import { allowApp } from "./_lib/cors.js";
import { mayBeSpoken } from "./_lib/voiceGuard.js";
import { overLimit } from "./_lib/rateLimit.js";
export default async function handler(req, res) {
  if (allowApp(req, res)) return;
  // GET is a status check: says whether premium voice is set up and whether
  // ElevenLabs accepts the key and voice, without revealing either. It reads
  // the voice's details only, so it never spends credits.
  if (req.method === "GET") {
    const key = process.env.ELEVENLABS_API_KEY;
    const customVoice = Boolean(process.env.ELEVENLABS_VOICE_ID);
    const id = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
    let voiceAccepted = false;
    let voiceCheck = null;
    if (key) {
      try {
        const r = await fetch(`https://api.elevenlabs.io/v1/voices/${id}`, { headers: { "xi-api-key": key } });
        voiceAccepted = r.ok;
        voiceCheck = r.status;
      } catch {
        voiceCheck = "network";
      }
    }
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ premium: Boolean(key), customVoice, voiceAccepted, voiceCheck });
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (overLimit(req, res, "voice", 20)) return;
  const { text, signature } = req.body || {};
  if (!text || typeof text !== "string" || !text.trim() || text.length > 600) {
    res.status(400).json({ error: "Missing text" });
    return;
  }
  // Only words the site wrote (see api/_lib/voiceGuard.js). The page falls
  // back to the browser's own voice when this refuses.
  if (!mayBeSpoken(text, signature)) {
    res.status(403).json({ error: "Not a line the site wrote" });
    return;
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    res.status(501).json({ error: "Premium voice not configured" });
    return;
  }

  // A calm, neutral default voice (ElevenLabs' "Rachel"). Override with
  // ELEVENLABS_VOICE_ID in Vercel if you pick a different one from your
  // ElevenLabs voice library.
  const voiceId = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";

  // Eleven v4 with its default settings: exactly how the LinkedIn film's
  // voice was made (same voice, same model, no adjustments). If v4 can't
  // make it, v3 and then the older multilingual model step in, so the coat
  // never goes quiet. A fixed seed keeps a line sounding the same each time.
  const line = text.slice(0, 500);
  const attempts = [
    { text: line, model_id: "eleven_v4" },
    { text: line, model_id: "eleven_v3", voice_settings: { stability: 0.5, similarity_boost: 0.8 } },
    { text: line, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.4, similarity_boost: 0.8, style: 0.35 } },
  ];

  try {
    for (const attempt of attempts) {
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
          "xi-api-key": apiKey,
        },
        body: JSON.stringify({ ...attempt, seed: 204839 }),
      });
      if (response.ok) {
        const audioBuffer = await response.arrayBuffer();
        res.setHeader("Content-Type", "audio/mpeg");
        res.setHeader("X-Voice-Model", attempt.model_id);
        res.status(200).send(Buffer.from(audioBuffer));
        return;
      }
      // Status only: never the key or the text.
      console.warn(`voice: ${attempt.model_id} returned ${response.status}`);
    }
    res.status(502).json({ error: "Voice synthesis failed" });
  } catch {
    res.status(500).json({ error: "Voice synthesis failed" });
  }
}
