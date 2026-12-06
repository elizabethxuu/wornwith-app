// "Make a studio photo": turns someone's snapshot of a garment into a clean,
// consistent wardrobe photograph (on a wooden hanger, pale plaster wall, soft
// window light) so every piece in a wardrobe looks like part of one set.
//
// Uses a Gemini image model with the GEMINI_API_KEY already set for the other
// AI features (about four US cents an image on Google's paid tier). Logos and
// brand marks are left out on purpose. The photo is sent for this one image
// and is not stored. Visitors only ever see short, safe messages.
import { overLimit } from "./_lib/rateLimit.js";

const MAX_IMAGE_BYTES = 3_000_000;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";

export const STUDIO_PROMPT = `Re-photograph the garment in this picture as a calm editorial product photo.
Keep the garment itself true to the photo: the same colour, fabric, knit or weave, cut, length and details.
Show it alone on a dark wooden hanger against a softly lit pale plaster wall, natural light from the left, a soft shadow, muted tones, portrait framing with space around it.
Leave out any person, mannequin, background clutter, price tag, hang tag, logo, embroidered emblem, label text or brand mark.
No text anywhere in the image.`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }
  if (overLimit(req, res, "item-photo", 4)) return;
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(501).json({ success: false, error: "Studio photos aren't switched on yet." });

  const { imageBase64, mimeType } = req.body || {};
  if (typeof imageBase64 !== "string" || !TYPES.has(mimeType) || imageBase64.length * 0.75 > MAX_IMAGE_BYTES) {
    return res.status(400).json({ success: false, error: "That photo couldn't be read." });
  }
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ inline_data: { mime_type: mimeType, data: imageBase64 } }, { text: STUDIO_PROMPT }] }],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "3:4" } },
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (!r.ok) throw Object.assign(new Error("gemini"), { status: r.status });
    const json = await r.json();
    const part = (json.candidates?.[0]?.content?.parts ?? []).find((p) => p.inlineData?.data || p.inline_data?.data);
    const img = part?.inlineData ?? part?.inline_data;
    if (!img) throw Object.assign(new Error("no image"), { status: 502 });
    return res.status(200).json({ success: true, image: `data:${img.mimeType ?? img.mime_type ?? "image/png"};base64,${img.data}` });
  } catch (err) {
    console.warn("[item-photo] failed", { status: err.status ?? err.name });
    const busy = err.status === 429;
    return res.status(busy ? 429 : 502).json({ success: false, error: busy ? "Busy right now. Try again in a moment." : "The studio photo couldn't be made just now." });
  }
}
