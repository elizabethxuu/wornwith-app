import { useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { useChapterColor } from "../lib/chapterColor";

// Editorial header for each inner chapter: a full-width crop of the campaign
// photograph (a different detail per chapter), the chapter number and name,
// a slim progress line, and a rounded content sheet that overlaps the photo.
// Screen numbers follow the live app: 2 Journey ... 10 End.
type Crop = { key: TranslationKey; origin: string; zoom: number };
// The crops tell one story: the first chapters stay on the coat and the
// drape (no face), then the camera pulls back, chapter by chapter, to the
// full portrait. A crop either shows the whole face or none of it.
const CHAPTERS: Record<number, Crop> = {
  2: { key: "contents_journey", origin: "0% 30%", zoom: 2.6 },       // the drape: where it came from
  3: { key: "chapter_materials", origin: "50% 82%", zoom: 2.6 },     // the wool itself, close
  4: { key: "contents_care", origin: "100% 72%", zoom: 2.4 },        // film plays here
  5: { key: "chapter_environment", origin: "100% 30%", zoom: 2.4 },  // the drape, other side
  6: { key: "section_next_chapter", origin: "50% 34%", zoom: 2.2 },  // first look at her face
  7: { key: "contents_story", origin: "0% 88%", zoom: 2.2 },         // the coat in motion
  8: { key: "contents_ownership", origin: "50% 26%", zoom: 1.7 },    // head and shoulders
  9: { key: "section_wardrobe", origin: "50% 44%", zoom: 1.15 },     // the full portrait
  10: { key: "section_end", origin: "50% 100%", zoom: 1.5 },
};

export const hasChapterHero = (index: number) => index in CHAPTERS;

// Chapters that open on film instead of the photograph: a silent loop,
// muted and inline so it plays on phones, with a still frame first.
const FILMS: Record<number, { src: string; poster: string }> = {
  4: { src: "/videos/care-farm.mp4", poster: "/videos/care-farm-poster.webp" },
};

// The photo's width over its height (1880 × 1396).
const PHOTO_ASPECT = 1880 / 1396;
// Wide screens use a copy with the studio drape extended past both edges by
// this many photo-widths, so a chapter's detail can sit where it does on a
// phone (even near the photo's edge) without zooming past sharpness.
const WIDE_EXTEND = 0.8;

// Where the photo sits in a frame of a given size, so every screen frames
// the same detail. A phone frame has the photo's own shape, so the chapter's
// crop is simply `zoom` times around `origin`. A wider frame shows that same
// crop top to bottom, centred on the same spot, with more drape at the sides.
export function framePhoto(c: Crop, frameW: number, frameH: number, extend = 0) {
  const [ox, oy] = c.origin.split(" ").map((v) => parseFloat(v) / 100);
  const share = 1 / c.zoom;
  // Centre of the phone crop, in fractions of the photo.
  const cx = ox * (1 - share) + share / 2;
  const cy = oy * (1 - share) + share / 2;
  const span = 1 + 2 * extend; // image width, in photo widths
  const frameAspect = frameW / frameH;
  // Same height share as the phone crop; the width follows the frame.
  let h = share;
  let w = (h * frameAspect) / (PHOTO_ASPECT * span); // in image widths
  if (w > 1) { w = 1; h = (PHOTO_ASPECT * span) / frameAspect; }
  if (h > 1) { h = 1; w = frameAspect / (PHOTO_ASPECT * span); }
  const icx = (extend + cx) / span;
  const x = Math.min(Math.max(icx - w / 2, 0), 1 - w);
  const y = Math.min(Math.max(cy - h / 2, 0), 1 - h);
  return {
    width: `${100 / w}%`,
    height: `${100 / h}%`,
    left: `${(-x / w) * 100}%`,
    top: `${(-y / h) * 100}%`,
    // The slow drift settles on the detail itself.
    transformOrigin: `${icx * 100}% ${cy * 100}%`,
  };
}

export default function ChapterShell({ index, total = 10, children }: { index: number; total?: number; children: ReactNode }) {
  const { t } = useLanguage();
  const accent = useChapterColor();
  const c = CHAPTERS[index];
  const frameRef = useRef<HTMLDivElement>(null);
  const magnetRef = useRef<HTMLDivElement>(null);
  const onMagnet = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = magnetRef.current;
    if (!m || e.pointerType !== "mouse" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    m.style.transform = `translate(${dx * 22}px, ${dy * 16}px) scale(1.06)`;
  };
  const offMagnet = () => { if (magnetRef.current) magnetRef.current.style.transform = "scale(1.04)"; };
  const [frame, setFrame] = useState<{ w: number; h: number } | null>(null);
  // A chapter's film plays once, then dissolves into her portrait beneath it.
  const [filmDone, setFilmDone] = useState<number | null>(null);
  // Measure the photo frame (and keep measuring as the window changes).
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => setFrame({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [index]);
  if (!c) return <>{children}</>;
  const wide = !!frame && frame.w >= 768;
  const n = String(index).padStart(2, "0");
  return (
    <div data-testid="chapter-shell">
      <div ref={frameRef} onPointerMove={onMagnet} onPointerLeave={offMagnet} className="relative h-[clamp(210px,34dvh,320px)] md:h-[clamp(300px,46dvh,520px)] overflow-hidden bg-[#2B2622]">
        {/* Magnetic: the photo leans gently toward the pointer. */}
        <div ref={magnetRef} className="absolute inset-0 will-change-transform" style={{ transform: "scale(1.04)", transition: "transform 900ms cubic-bezier(0.22,0.61,0.36,1)" }}>
          <img
            key={index}
            src={wide ? "/images/overview-hero-wide.webp" : "/images/overview-hero.webp"}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="chapter-photo absolute max-w-none"
            style={frame ? framePhoto(c, frame.w, frame.h, wide ? WIDE_EXTEND : 0) : { opacity: 0 }}
          />
        </div>
        {FILMS[index] && (
          <video
            key={`film-${index}`}
            className="chapter-film absolute inset-0 w-full h-full object-cover transition-opacity duration-[1600ms] ease-in-out"
            style={filmDone === index ? { opacity: 0 } : undefined}
            onEnded={() => setFilmDone(index)}
            src={FILMS[index].src}
            poster={FILMS[index].poster}
            autoPlay
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
          />
        )}
        {/* darkens the top for the floating buttons and the bottom for the title */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(20,16,12,0.38) 0%, rgba(20,16,12,0) 34%, rgba(20,16,12,0.1) 55%, rgba(20,16,12,0.62) 100%)" }} />
        {/* progress: one slim segment per screen */}
        <div className="absolute inset-x-0 top-[max(env(safe-area-inset-top),0.75rem)] flex justify-center pt-[1.35rem] px-16" aria-hidden="true">
          <div className="flex gap-1 w-full max-w-[220px]">
            {Array.from({ length: total - 1 }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 transition-colors duration-500 ${i + 1 === index ? "h-[3px] -my-px rounded-full" : "h-px"}`}
                style={
                  i + 1 === index
                    ? { backgroundColor: accent, boxShadow: "0 0 0 1px rgba(255,255,255,0.95)" }
                    : { backgroundColor: i + 1 < index ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.35)" }
                }
              />
            ))}
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-6 pb-9 md:pb-14 text-white md:max-w-[760px] md:mx-auto md:px-5">
          <p className="chapter-rise font-sans text-[10px] uppercase tracking-[0.34em] text-white/80" style={{ "--s": "0.05s" } as CSSProperties}>
            {n}
          </p>
          <h1 className="chapter-rise font-display italic font-light text-[clamp(2.4rem,11vw,3.4rem)] md:text-[clamp(3.4rem,6vw,5rem)] leading-[0.95] mt-1" style={{ "--s": "0.15s", textShadow: "0 2px 24px rgba(0,0,0,0.35)" } as CSSProperties}>
            {t(c.key)}
          </h1>
        </div>
      </div>
      <div className="relative -mt-6 rounded-t-[28px] md:rounded-t-[36px] bg-paper pt-1 md:pt-6 shadow-[0_-18px_40px_-24px_rgba(43,38,34,0.35)]">
        {/* On wide screens the page is full width; the reading column stays a comfortable measure. */}
        <div className="md:max-w-[760px] md:mx-auto">{children}</div>
      </div>
    </div>
  );
}
