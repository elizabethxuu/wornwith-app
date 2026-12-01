// A simple per-visitor limit kept in the function's memory. Vercel reuses a
// warm function for many requests, so this stops a single visitor hammering
// the voice or AI in a burst. It's a backstop: each server instance counts on
// its own, so the firewall rule in the Vercel dashboard is the main limit.
const buckets = new Map();
const WINDOW_MS = 60_000;

const visitor = (req) =>
  String(req.headers?.["x-real-ip"] || req.headers?.["x-forwarded-for"] || "unknown").split(",")[0].trim();

// Returns true (and answers 429) when this visitor is over `limit` a minute.
export function overLimit(req, res, name, limit) {
  const now = Date.now();
  const key = `${name}:${visitor(req)}`;
  const b = buckets.get(key);
  if (!b || now - b.start >= WINDOW_MS) {
    buckets.set(key, { start: now, count: 1 });
  } else if (++b.count > limit) {
    res.setHeader("Retry-After", String(Math.ceil((b.start + WINDOW_MS - now) / 1000)));
    res.status(429).json({ error: "Too many requests. Please try again in a minute." });
    return true;
  }
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (now - v.start >= WINDOW_MS) buckets.delete(k);
  }
  return false;
}
