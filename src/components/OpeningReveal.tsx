import { useEffect } from "react";

// Plays once per visit, right after the W screen: the W label, on its paper
// sheet, lifts away upward to reveal the photo. Skipped for people who prefer reduced
// motion.
let played = false;
export const introPlayed = () => played;
export const REVEAL_MS = 1600;

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function OpeningReveal({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      played = true;
      onDone();
    }, REVEAL_MS + 100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      data-testid="opening-reveal"
      aria-hidden="true"
      className="lux-curtain absolute inset-0 z-50 bg-paper flex flex-col items-center justify-center px-8"
    >
      {/* The same W label as the opening screen, so the label itself
          lifts away to reveal the photo, with no blank beat between. */}
      <img src="/images/wornwith-logo.webp" alt="" width={176} height={136} className="w-[clamp(7rem,30vw,11rem)] h-auto" />
      <div className="mt-6 h-px w-20 bg-ink/70" />
      <p className="mt-5 font-sans text-[10px] uppercase tracking-[0.42em] text-clay">wornwith.care</p>
    </div>
  );
}
