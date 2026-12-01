// Vercel serverless function for premium AI voice narration.
//
// This is the real integration point, not a placeholder to be rewritten
// later, it already speaks ElevenLabs' actual API. It's simply inactive
// until an ELEVENLABS_API_KEY is added in Vercel's Environment Variables
// (Settings → Environment Variables), same pattern as the Gemini/Anthropic
// key for AI reflections. No frontend changes are needed when you add it.

import { allowApp } from "./_lib/cors.js";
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

  const { text } = req.body || {};
  if (!text || typeof text !== "string" || !text.trim()) {
    res.status(400).json({ error: "Missing text" });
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

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
        "xi-api-key": apiKey,
      },
      body: JSON.stringify({
        text: text.slice(0, 500),
        model_id: "eleven_multilingual_v2",
        // Steadier delivery, and a fixed seed so the same words come out the
        // same way each time instead of a new take on every request.
        voice_settings: { stability: 0.75, similarity_boost: 0.8 },
        seed: 204839,
      }),
    });

    if (!response.ok) {
      res.status(502).json({ error: "Voice synthesis failed" });
      return;
    }

    const audioBuffer = await response.arrayBuffer();
    res.setHeader("Content-Type", "audio/mpeg");
    res.status(200).send(Buffer.from(audioBuffer));
  } catch {
    res.status(500).json({ error: "Voice synthesis failed" });
  }
}
