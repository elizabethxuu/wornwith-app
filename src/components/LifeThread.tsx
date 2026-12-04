import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../lib/i18n";
import { IMPACT } from "../lib/passportRecord";
import { GARMENT } from "../lib/garment";
import { loadOwnershipRecord } from "../lib/persistence";

// "One coat, many lives": a wool thread that draws itself through the coat's
// lives (made, yours, whoever's next), then a slider that shows how each wear
// gets lighter the longer the coat stays in use. Loaded with the chapter.

const COPY = {
  en: {
    eyebrow: "Its lives",
    title: "One coat, many lives",
    made: "Made", madeSub: "Porto, Portugal",
    you: "Yours", youSub: (since: string, wears: number) => `Since ${since} · ${wears} wears`,
    next: "Next", nextSub: "Whoever loves it next",
    slider: "Wears over its whole life",
    perWear: "kg CO₂e per wear",
    line: (x: number) => x > 1.05 ? `${x.toFixed(x < 10 ? 1 : 0)}× lighter than today. Passing it on keeps the count going.` : "Every wear from here makes each one lighter.",
    note: "Estimate: the coat's 8.5 kg footprint shared across every wear.",
  },
  fr: {
    eyebrow: "Ses vies",
    title: "Un manteau, plusieurs vies",
    made: "Fabriqué", madeSub: "Porto, Portugal",
    you: "À vous", youSub: (since: string, wears: number) => `Depuis le ${since} · ${wears} ports`,
    next: "Ensuite", nextSub: "Celle ou celui qui l'aimera ensuite",
    slider: "Ports sur toute sa vie",
    perWear: "kg CO₂e par port",
    line: (x: number) => x > 1.05 ? `${x.toFixed(x < 10 ? 1 : 0).replace(".", ",")}× plus léger qu'aujourd'hui. Le transmettre fait continuer le compte.` : "Chaque port à venir allège chacun des autres.",
    note: "Estimation : l'empreinte de 8,5 kg du manteau répartie sur chaque port.",
  },
  pt: {
    eyebrow: "As suas vidas",
    title: "Um casaco, muitas vidas",
    made: "Feito", madeSub: "Porto, Portugal",
    you: "Seu", youSub: (since: string, wears: number) => `Desde ${since} · ${wears} usos`,
    next: "A seguir", nextSub: "Quem o amar a seguir",
    slider: "Usos ao longo de toda a vida",
    perWear: "kg CO₂e por uso",
    line: (x: number) => x > 1.05 ? `${x.toFixed(x < 10 ? 1 : 0).replace(".", ",")}× mais leve do que hoje. Passá-lo adiante mantém a contagem.` : "Cada uso a partir de agora torna cada um mais leve.",
    note: "Estimativa: a pegada de 8,5 kg do casaco repartida por cada uso.",
  },
} as const;

const fmt = (n: number, lang: string) => n.toLocaleString(lang === "en" ? "en-US" : lang === "fr" ? "fr-FR" : "pt-PT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function LifeThread() {
  const { lang } = useLanguage();
  const c = COPY[lang as keyof typeof COPY] ?? COPY.en;
  const total = Math.round((IMPACT.co2CategoryAverageKg - IMPACT.co2SavedKg) * 10) / 10; // 8.5 kg
  const wornNow = Number(String(loadOwnershipRecord().wearCount || GARMENT.timesWorn).replace(/[^\d]/g, "")) || 18;
  const [wears, setWears] = useState(Math.max(wornNow, 120));
  const perWear = total / wears;
  const factor = wears / wornNow;

  // The thread draws itself when the card comes into view.
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const nodes = [
    { x: 40, label: c.made, sub: c.madeSub, kind: "past" },
    { x: 200, label: c.you, sub: c.youSub(GARMENT.ownedSince, wornNow), kind: "now" },
    { x: 360, label: c.next, sub: c.nextSub, kind: "next" },
  ] as const;

  return (
    <section ref={ref} aria-labelledby="life-thread-title" className="glass-card rounded-[26px] p-5 md:p-7 mb-5" style={{ transform: "none" }}>
      <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{c.eyebrow}</p>
      <h3 id="life-thread-title" className="font-display italic text-[22px] leading-snug text-ink mt-1">{c.title}</h3>

      {/* The thread */}
      <div className="relative mt-4">
        <svg viewBox="0 0 400 70" className="w-full h-auto overflow-visible" aria-hidden="true">
          {/* past, drawn solid */}
          <path
            d="M40 35 C 90 5, 150 65, 200 35"
            fill="none" stroke="rgb(var(--c-ink))" strokeWidth="1.6" strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={shown ? 0 : 1}
            style={{ transition: "stroke-dashoffset 1400ms cubic-bezier(0.22,0.61,0.36,1) 200ms" }}
          />
          {/* the future, a loose dashed thread in mauve */}
          <path
            d="M200 35 C 250 5, 310 65, 360 35"
            fill="none" stroke="#8E6B72" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="2 6"
            className={shown ? "thread-flow" : ""}
            style={{ opacity: shown ? 1 : 0, transition: "opacity 900ms ease 1400ms" }}
          />
          {nodes.map((n, i) => (
            <g key={n.label} style={{ opacity: shown ? 1 : 0, transition: `opacity 600ms ease ${300 + i * 550}ms` }}>
              {n.kind === "next" && <circle cx={n.x} cy={35} r={13} fill="#8E6B72" opacity={0.18} className={shown ? "thread-pulse" : ""} style={{ transformOrigin: `${n.x}px 35px` }} />}
              <circle cx={n.x} cy={35} r={n.kind === "now" ? 7 : 5.5}
                fill={n.kind === "next" ? "rgb(var(--c-paper))" : n.kind === "now" ? "rgb(var(--c-ink))" : "#8E6B72"}
                stroke={n.kind === "next" ? "#8E6B72" : "none"} strokeWidth={1.6} strokeDasharray={n.kind === "next" ? "2 2.5" : undefined} />
            </g>
          ))}
        </svg>
        <ol className="grid grid-cols-3 gap-2 mt-1">
          {nodes.map((n, i) => (
            <li key={n.label} className="text-center transition-opacity duration-700" style={{ opacity: shown ? 1 : 0, transitionDelay: `${400 + i * 550}ms` }}>
              <p className="font-display italic text-[17px] leading-tight text-ink">{n.label}</p>
              <p className="font-sans text-[11px] leading-snug text-clay mt-0.5">{n.sub}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* The slider */}
      <div className="mt-6 rounded-2xl bg-ink/[0.04] p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-display italic text-[40px] leading-none text-ink tabular-nums">{fmt(perWear, lang)}</p>
            <p className="font-sans text-[11px] text-clay mt-1">{c.perWear}</p>
          </div>
          <p className="font-sans text-[12px] text-ink text-right tabular-nums"><span className="font-display italic text-[22px]">{wears}</span> {lang === "en" ? "wears" : lang === "fr" ? "ports" : "usos"}</p>
        </div>
        <label htmlFor="life-wears" className="block font-sans text-[11px] text-clay mt-4">{c.slider}</label>
        <input
          id="life-wears"
          type="range"
          min={wornNow}
          max={500}
          step={1}
          value={wears}
          onChange={(e) => setWears(Number(e.target.value))}
          onClick={(e) => e.stopPropagation()}
          aria-valuetext={`${wears}, ${fmt(perWear, lang)} ${c.perWear}`}
          className="life-range w-full mt-2"
          style={{ "--fill": `${((wears - wornNow) / (500 - wornNow)) * 100}%` } as React.CSSProperties}
        />
        <p className="font-sans text-[12px] text-ink leading-snug mt-3">{c.line(factor)}</p>
      </div>
      <p className="font-sans text-[11px] text-clay mt-3">{c.note}</p>
    </section>
  );
}
