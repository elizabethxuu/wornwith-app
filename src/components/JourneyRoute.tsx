import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../lib/i18n";
import { JOURNEY } from "../lib/passportRecord";

// The coat's route, drawn as a thread: Canterbury Plains to Biella to Porto
// to Paris. It draws itself as the page scrolls (all at once for anyone who
// asks for less motion), and each stop opens the map at that pin. A sketch,
// not a map: the places are placed by feel, not by projection.

const MAUVE = "#8E6B72";
const STOPS = [
  { x: 352, y: 248, label: "Canterbury Plains", dx: 6, dy: -14, anchor: "end" },
  { x: 214, y: 104, label: "Biella", dx: 12, dy: 4, anchor: "start" },
  { x: 116, y: 142, label: "Porto", dx: -12, dy: 4, anchor: "end" },
  { x: 168, y: 58, label: "Paris", dx: 0, dy: -14, anchor: "middle" },
] as const;
// One continuous thread through the four stops; the sea leg sweeps wide.
const PATH = "M352 248 C 300 300, 150 280, 170 200 S 230 120, 214 104 C 190 92, 140 110, 116 142 C 96 120, 120 60, 168 58";

const SEA = { en: "by sea", fr: "par mer", pt: "por mar" } as const;
const FROM = { en: "from farm to your hands", fr: "de la ferme à vos mains", pt: "da fazenda até suas mãos" } as const;
const MAP = { en: "show on map", fr: "voir sur la carte", pt: "ver no mapa" } as const;

export default function JourneyRoute({ onOpenMapStop, watch }: { onOpenMapStop?: (stop: number) => void; watch?: React.RefObject<HTMLElement | null> }) {
  const { lang } = useLanguage();
  const L = (lang as keyof typeof SEA) in SEA ? (lang as keyof typeof SEA) : "en";
  const loc = L === "fr" ? "fr-FR" : L === "pt" ? "pt-PT" : "en-US";
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  // Draw with the scroll: how far the Journey has moved past the top of the
  // view decides how much of the thread is drawn.
  useEffect(() => {
    const el = watch?.current ?? ref.current;
    const scroller = ref.current?.closest("main");
    if (!el || !scroller || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setP(1); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const prog = (vh * 0.9 - r.top) / Math.max(r.height * 0.75, vh * 0.6);
      setP(Math.max(0.08, Math.min(1, prog)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { scroller.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [watch]);

  // Which stops the drawn thread has reached (roughly evenly along it).
  const reached = [0, 0.62, 0.8, 0.985].map((at) => p >= at);

  return (
    <div ref={ref} className="rounded-[26px] bg-ink/[0.03] p-5 md:p-7" style={{ boxShadow: "inset 0 0 0 1px rgba(43,38,34,0.06)" }}>
      <div className="relative">
        <svg viewBox="64 34 320 278" className="w-full h-auto" role="img" aria-label={`Canterbury Plains → Biella → Porto → Paris, ${JOURNEY.distanceKm.toLocaleString(loc)} km`}>
          {/* faint guide of the whole route */}
          <path d={PATH} fill="none" stroke="rgb(var(--c-ink))" strokeOpacity="0.08" strokeWidth="1.2" strokeDasharray="2 5" />
          {/* the thread, drawn as you scroll */}
          <path d={PATH} fill="none" stroke="rgb(var(--c-ink))" strokeOpacity="0.75" strokeWidth="1.4" strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} style={{ transition: "stroke-dashoffset 120ms linear" }} />
          {/* the sea leg, labelled on the thread */}
          <text x="236" y="302" textAnchor="middle" className="font-display italic" style={{ fontSize: 12.5, fill: "rgb(var(--c-ink) / 0.6)", opacity: p > 0.25 ? 1 : 0, transition: "opacity 600ms ease" }}>
            {`${JOURNEY.legsKm[0].toLocaleString(loc)} km ${SEA[L]}`}
          </text>
          {STOPS.map((s, i) => (
            <g key={s.label} style={{ opacity: reached[i] ? 1 : 0.25, transition: "opacity 500ms ease" }}>
              {i === 3 && reached[i] && <circle cx={s.x} cy={s.y} r="11" fill={MAUVE} opacity="0.18" className="thread-pulse" style={{ transformOrigin: `${s.x}px ${s.y}px` }} />}
              <circle cx={s.x} cy={s.y} r={i === 3 ? 6 : 4.5} fill={i === 3 ? MAUVE : "rgb(var(--c-ink))"} stroke="rgb(var(--c-paper))" strokeWidth="2" />
              <text x={s.x + s.dx} y={s.y + s.dy} textAnchor={s.anchor} className="font-display italic" style={{ fontSize: 13, fill: i === 3 ? MAUVE : "rgb(var(--c-ink))" }}>{s.label}</text>
            </g>
          ))}
        </svg>
        {/* each stop opens the map at its pin */}
        {STOPS.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onClick={(e) => { e.stopPropagation(); onOpenMapStop?.(i); }}
            aria-label={`${s.label}, ${MAP[L]}`}
            className="absolute w-11 h-11 -ml-[22px] -mt-[22px] rounded-full"
            style={{ left: `${((s.x - 64) / 320) * 100}%`, top: `${((s.y - 34) / 278) * 100}%` }}
          />
        ))}
      </div>
      <div className="mt-3 md:mt-5">
        <p className="font-display italic text-[44px] md:text-[56px] leading-none text-ink tabular-nums">{JOURNEY.distanceKm.toLocaleString(loc)} km</p>
        <p className="font-sans text-[13px] md:text-[15px] text-clay mt-1.5">{FROM[L]}</p>
      </div>
    </div>
  );
}
