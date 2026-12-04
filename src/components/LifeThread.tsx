import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../lib/i18n";
import { IMPACT } from "../lib/passportRecord";
import { GARMENT } from "../lib/garment";
import { loadOwnershipRecord } from "../lib/persistence";

// "One coat, many lives", laid out like a floating review panel: a status
// chip, a title, small meta chips, a short story, then a "map" card where
// the coat's lives are pins on a thread (tap a pin to read that life), and a
// segmented slider that spreads the footprint across lifetime wears.

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: {
    status: "In circulation", storyTitle: "Its story",
    title: "One coat, many lives",
    story: (wears: number) => `Cut and sewn in Porto, worn ${wears} times since April. When you're ready, resell, repair or pass it on, and its record goes with it.`,
    lifeOf: (n: number) => `Life ${n} of 3`,
    wears: "wears", saved: "saved",
    lives: [
      { label: "Made", place: "Porto, Portugal", line: "Cut and sewn by hand from 70% recycled wool." },
      { label: "Yours", place: "", line: "" },
      { label: "Next", place: "Whoever loves it next", line: "Resell, repair or pass it on. Its passport goes with it." },
    ],
    yours: (since: string, wears: number) => [`Since ${since}`, `${wears} wears so far, in excellent condition.`],
    slider: "Wears over its whole life",
    perWear: "kg CO₂e per wear",
    lighter: (x: number) => (x > 1.05 ? `${x.toFixed(x < 10 ? 1 : 0)}× lighter than today` : "Every wear makes each one lighter"),
    note: "Estimate: the coat's 8.5 kg footprint shared across every wear.",
    pin: (label: string) => `Show this life: ${label}`,
  },
  fr: {
    status: "En circulation", storyTitle: "Son histoire",
    title: "Un manteau, plusieurs vies",
    story: (wears: number) => `Coupé et cousu à Porto, porté ${wears} fois depuis avril. Le moment venu, revendez-le, réparez-le ou transmettez-le : son dossier le suit.`,
    lifeOf: (n: number) => `Vie ${n} sur 3`,
    wears: "ports", saved: "économisés",
    lives: [
      { label: "Fabriqué", place: "Porto, Portugal", line: "Coupé et cousu à la main en laine recyclée à 70 %." },
      { label: "À vous", place: "", line: "" },
      { label: "Ensuite", place: "Celle ou celui qui l'aimera ensuite", line: "Revendez, réparez ou transmettez. Son passeport le suit." },
    ],
    yours: (since: string, wears: number) => [`Depuis le ${since}`, `${wears} ports jusqu'ici, en excellent état.`],
    slider: "Ports sur toute sa vie",
    perWear: "kg CO₂e par port",
    lighter: (x: number) => (x > 1.05 ? `${x.toFixed(x < 10 ? 1 : 0).replace(".", ",")}× plus léger qu'aujourd'hui` : "Chaque port allège tous les autres"),
    note: "Estimation : l'empreinte de 8,5 kg du manteau répartie sur chaque port.",
    pin: (label: string) => `Voir cette vie : ${label}`,
  },
  pt: {
    status: "Em circulação", storyTitle: "A sua história",
    title: "Um casaco, muitas vidas",
    story: (wears: number) => `Cortado e cosido no Porto, usado ${wears} vezes desde abril. Quando quiser, revenda, repare ou passe-o adiante: o registo vai com ele.`,
    lifeOf: (n: number) => `Vida ${n} de 3`,
    wears: "usos", saved: "poupados",
    lives: [
      { label: "Feito", place: "Porto, Portugal", line: "Cortado e cosido à mão em lã 70% reciclada." },
      { label: "Seu", place: "", line: "" },
      { label: "A seguir", place: "Quem o amar a seguir", line: "Revenda, repare ou passe adiante. O passaporte vai com ele." },
    ],
    yours: (since: string, wears: number) => [`Desde ${since}`, `${wears} usos até agora, em excelente estado.`],
    slider: "Usos ao longo de toda a vida",
    perWear: "kg CO₂e por uso",
    lighter: (x: number) => (x > 1.05 ? `${x.toFixed(x < 10 ? 1 : 0).replace(".", ",")}× mais leve do que hoje` : "Cada uso torna cada um mais leve"),
    note: "Estimativa: a pegada de 8,5 kg do casaco repartida por cada uso.",
    pin: (label: string) => `Ver esta vida: ${label}`,
  },
} as const;

const MAUVE = "#8E6B72";
const locale = (lang: string) => (lang === "fr" ? "fr-FR" : lang === "pt" ? "pt-PT" : "en-US");
const fmt2 = (n: number, lang: string) => n.toLocaleString(locale(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// A map pin whose tip sits at the bottom centre of its box.
function Pin({ kind, active }: { kind: "past" | "now" | "next"; active: boolean }) {
  const fill = kind === "next" ? "rgb(var(--c-paper))" : kind === "now" ? "rgb(var(--c-ink))" : MAUVE;
  const stroke = kind === "next" ? MAUVE : "rgba(255,255,255,0.9)";
  return (
    <svg viewBox="-14 -26 28 36" width={active ? 34 : 26} height={active ? 44 : 34} className="block transition-all duration-300 drop-shadow-[0_4px_6px_rgba(43,38,34,0.28)]" aria-hidden="true">
      <path d="M0 8 C 0 8 -12 -3 -12 -12 C -12 -19 -6.6 -24 0 -24 C 6.6 -24 12 -19 12 -12 C 12 -3 0 8 0 8 Z" fill={fill} stroke={stroke} strokeWidth={1.6} strokeDasharray={kind === "next" ? "3 2.4" : undefined} />
      <circle cx="0" cy="-12" r="4.2" fill={kind === "now" ? "rgb(var(--c-paper))" : kind === "next" ? MAUVE : "#fff"} opacity={kind === "next" ? 0.55 : 1} />
    </svg>
  );
}

export default function LifeThread() {
  const { lang } = useLanguage();
  const c = COPY[lang as Lang] ?? COPY.en;
  const total = Math.round((IMPACT.co2CategoryAverageKg - IMPACT.co2SavedKg) * 10) / 10; // 8.5 kg
  const wornNow = Number(String(loadOwnershipRecord().wearCount || GARMENT.timesWorn).replace(/[^\d]/g, "")) || 18;
  const MAX = 500;
  const [wears, setWears] = useState(Math.max(wornNow, 120));
  const [life, setLife] = useState(1); // 0 made, 1 yours, 2 next
  const perWear = total / wears;
  const fill = ((wears - wornNow) / (MAX - wornNow)) * 100;

  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const [ySince, yLine] = c.yours(GARMENT.ownedSince, wornNow);
  const lives = c.lives.map((l, i) => (i === 1 ? { ...l, place: ySince, line: yLine } : l));
  const pins = [
    { x: 14, y: 62, kind: "past" as const },
    { x: 50, y: 44, kind: "now" as const },
    { x: 86, y: 58, kind: "next" as const },
  ];

  return (
    <section
      ref={ref}
      aria-labelledby="life-thread-title"
      className="relative mb-5 rounded-[22px] bg-paper p-5 md:p-6 shadow-[0_0_0_1px_rgba(43,38,34,0.07),0_24px_60px_-28px_rgba(43,38,34,0.35)]"
    >
      {/* status chip */}
      <p className="inline-flex items-center gap-2 font-sans text-[12px]">
        <span className="relative flex w-2 h-2">
          <span className="absolute inset-0 rounded-full thread-pulse" style={{ background: MAUVE }} />
          <span className="relative w-2 h-2 rounded-full" style={{ background: MAUVE }} />
        </span>
        <span className="font-medium mauve-text">{c.status}</span>
        <span className="text-clay">· DPP-204839</span>
      </p>

      <h3 id="life-thread-title" className="font-display italic text-[26px] leading-tight text-ink mt-2">{c.title}</h3>

      {/* meta chips */}
      <div className="mt-2.5 flex flex-wrap items-center gap-2 font-sans text-[12px] text-clay">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-full bg-ink text-paper flex items-center justify-center font-display italic text-[12px]">W</span>
          {GARMENT.ownedSince}
        </span>
        <span className="rounded-md bg-ink/[0.05] px-2 py-0.5 text-ink">{wornNow} {c.wears}</span>
        <span className="rounded-md bg-ink/[0.05] px-2 py-0.5 text-ink">{total.toLocaleString(locale(lang))} kg CO₂e</span>
        <span className="tabular-nums"><span className="mauve-text">−{IMPACT.co2SavedKg.toLocaleString(locale(lang))} kg</span> {c.saved}</span>
      </div>

      {/* story */}
      <p className="mt-4 font-sans text-[11px] uppercase tracking-[0.16em] text-clay">{c.storyTitle}</p>
      <p className="mt-1.5 font-sans text-[14px] leading-relaxed text-ink">{c.story(wornNow)}</p>

      {/* map card */}
      <div className="mt-4 rounded-2xl bg-ink/[0.035] p-3">
        <div className="flex items-center justify-between px-1 pb-2 font-sans text-[12px]">
          <span className="text-ink"><span className="font-medium">{c.lifeOf(life + 1)}</span> <span className="text-clay">· {lives[life].label}</span></span>
          <span className="text-clay tabular-nums">{life + 1}/3</span>
        </div>
        <div className="relative overflow-hidden rounded-xl aspect-[16/9] w-full md:max-w-[560px] md:mx-auto bg-ink/[0.05]">
          {/* faint contour lines, like a map */}
          <svg viewBox="0 0 400 225" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
            {Array.from({ length: 9 }).map((_, i) => (
              <path key={i} d={`M-10 ${30 + i * 22} C 80 ${10 + i * 22}, 150 ${60 + i * 20}, 230 ${34 + i * 22} S 360 ${8 + i * 24}, 420 ${40 + i * 21}`} fill="none" stroke="rgb(var(--c-ink))" strokeOpacity="0.07" strokeWidth="1" />
            ))}
          </svg>
          {/* the thread between pins */}
          <svg viewBox="0 0 160 90" className="absolute inset-0 w-full h-full" aria-hidden="true">
            <path d="M22.4 55.8 C 41.6 27, 60.8 63, 80 39.6" fill="none" stroke="rgb(var(--c-ink))" strokeWidth="0.7" strokeLinecap="round"
              pathLength={1} strokeDasharray="1" strokeDashoffset={shown ? 0 : 1} style={{ transition: "stroke-dashoffset 1300ms cubic-bezier(0.22,0.61,0.36,1) 200ms" }} />
            <path d="M80 39.6 C 99.2 18, 118.4 72, 137.6 52.2" fill="none" stroke={MAUVE} strokeWidth="0.8" strokeLinecap="round" strokeDasharray="1.2 3"
              className={shown ? "thread-flow-sm" : ""} style={{ opacity: shown ? 1 : 0, transition: "opacity 800ms ease 1300ms" }} />
          </svg>
          {/* the pins */}
          {pins.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={(e) => { e.stopPropagation(); setLife(i); }}
              aria-label={c.pin(lives[i].label)}
              aria-pressed={life === i}
              className="absolute min-w-[44px] min-h-[44px] flex items-end justify-center"
              style={{ left: `${p.x}%`, top: `${p.y}%`, opacity: shown ? 1 : 0, transform: `translate(-50%, ${shown ? "-100%" : "-140%"})`, transition: `opacity 500ms ease ${300 + i * 500}ms, transform 650ms cubic-bezier(0.34,1.56,0.64,1) ${300 + i * 500}ms` }}
            >
              {p.kind === "next" && <span className="absolute bottom-[-5px] left-1/2 -ml-3 w-6 h-2 rounded-[50%] thread-pulse" style={{ background: MAUVE }} />}
              <Pin kind={p.kind} active={life === i} />
            </button>
          ))}
        </div>
        <div className="px-1 pt-3 min-h-[3.4rem]">
          <p className="font-display italic text-[18px] leading-tight text-ink">{lives[life].place}</p>
          <p className="font-sans text-[12px] leading-snug text-clay mt-0.5">{lives[life].line}</p>
        </div>
      </div>

      {/* segmented slider */}
      <div className="mt-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-display italic text-[38px] leading-none text-ink tabular-nums">{fmt2(perWear, lang)}</p>
            <p className="font-sans text-[11px] text-clay mt-1">{c.perWear}</p>
          </div>
          <div className="text-right">
            <p className="font-sans text-[12px] text-ink tabular-nums"><span className="font-display italic text-[22px]">{wears}</span> {c.wears}</p>
            <p className="font-sans text-[11px] mauve-text">{c.lighter(wears / wornNow)}</p>
          </div>
        </div>
        <label htmlFor="life-wears" className="block font-sans text-[11px] text-clay mt-3">{c.slider}</label>
        <input
          id="life-wears"
          type="range"
          min={wornNow}
          max={MAX}
          step={1}
          value={wears}
          onChange={(e) => setWears(Number(e.target.value))}
          onClick={(e) => e.stopPropagation()}
          aria-valuetext={`${wears} ${c.wears}, ${fmt2(perWear, lang)} ${c.perWear}`}
          className="life-range seg w-full mt-1"
          style={{ "--fill": `${fill}%` } as React.CSSProperties}
        />
      </div>
      <p className="font-sans text-[11px] text-clay mt-2">{c.note}</p>
    </section>
  );
}
