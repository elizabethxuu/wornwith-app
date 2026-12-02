// The one function every AI-powered UI element calls. Handles the parts
// that used to be missing entirely: a real timeout (so a stalled request
// can't leave a "Generating…" state hanging forever), and de-duplication
// (so double-clicking a "Generate" button, or two components asking for
// the same thing at once, doesn't fire two identical requests).

export type AIFeature =
  | "reflection"
  | "curatorsNotes"
  | "archiveSummary"
  | "story"
  | "todaysEdit"
  | "environmentalPerformance"
  | "ask";

export type AIResponse = {
  success: boolean;
  content: string | null;
  error: string | null;
  metadata: { feature: string; model: string } | null;
  durationMs: number;
  /** Ask answers only: lets the voice endpoint know the server wrote them. */
  voiceSignature?: string;
};

// Gemini can take a while to think before it answers, and the server retries
// once with more room if an answer comes back empty, so allow for that.
const TIMEOUT_MS = 30000;
// Ask waits longer: when Gemini is busy the server tries a second model
// before giving up, and a late answer beats the fallback chips.
const TIMEOUT_FOR: Partial<Record<AIFeature, number>> = { ask: 40000 };

// Requests currently in flight, keyed by feature+context, so an identical
// request already running is reused instead of duplicated.
const inFlight = new Map<string, Promise<AIResponse>>();

export function generateAI(feature: AIFeature, context: Record<string, unknown>): Promise<AIResponse> {
  const key = feature + JSON.stringify(context);
  const existing = inFlight.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<AIResponse> => {
    const controller = new AbortController();
    const limit = TIMEOUT_FOR[feature] ?? TIMEOUT_MS;
    const timeout = setTimeout(() => controller.abort(), limit);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feature, context }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || typeof data !== "object") {
        return {
          success: false,
          content: null,
          error: "Reflection is temporarily unavailable. Please try again.",
          metadata: null,
          durationMs: limit,
        };
      }
      return data as AIResponse;
    } catch (err) {
      const timedOut = err instanceof DOMException && err.name === "AbortError";
      return {
        success: false,
        content: null,
        error: timedOut ? "Request timed out" : "Reflection is temporarily unavailable. Please try again.",
        metadata: null,
        durationMs: limit,
      };
    } finally {
      clearTimeout(timeout);
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, promise);
  return promise;
}
