import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../lib/i18n";
import { IMPACT } from "../lib/passportRecord";
import { loadOwnershipRecord } from "../lib/persistence";
import { GARMENT } from "../lib/garment";

// Two glass widgets for the Environment chapter:
// 1. A ring of this coat's carbon footprint, split the way brands report
//    their value chain (GHG Protocol Scope 3 categories), in the house colours.
// 2. This coat against a typical wool coat, with what that means per wear.
// The total comes from the record (category average minus CO₂ saved); the
// split is an estimate and says so. Loaded with the chapter.

// The house palette: the four journey colours, sage, and the flowers.
const SLICES = [
  { key: "fibre", share: 0.25, color: "#2FC7D8", cat: 1 },
  { key: "spin", share: 0.34, color: "#D19A63", cat: 1 },
  { key: "sew", share: 0.11, color: "#8A7F76", cat: 1 },
  { key: "pack", share: 0.03, color: "#E8B4B8", cat: 1 },
  { key: "move", share: 0.07, color: "#5F7A5C", cat: 4 },
  { key: "use", share: 0.16, color: "#9FD9CC", cat: 11 },
  { key: "end", share: 0.04, color: "#A94C63", cat: 12 },
] as const;

type SliceKey = (typeof SLICES)[number]["key"];

const COPY = {
  en: {
    ringEyebrow: "Scope 3 · Estimate",
    ringTitle: "Where its carbon comes from",
    ringSub: "From fibre to end of life, split the way brands report their value chain.",
    total: "kg CO₂e",
    totalLabel: "This coat",
    cat: "Cat.",
    names: { fibre: "Fibre", spin: "Spinning & weaving", sew: "Cutting & sewing", pack: "Packaging", move: "Transport", use: "Washing & care", end: "End of life" } as Record<SliceKey, string>,
    barsEyebrow: "Carbon footprint",
    barsTitle: "Lighter than a typical wool coat",
    typical: "Typical wool coat",
    thisCoat: "This coat",
    vs: "vs a typical wool coat",
    saved: "kg CO₂e saved",
    perWear: "kg per wear so far",
    perWearNote: (n: number) => `Across ${n} wears. The more it's worn, the lighter each wear.`,
    note: "Estimates from category averages, not a measured footprint.",
  },
  fr: {
    ringEyebrow: "Scope 3 · Estimation",
    ringTitle: "D'où vient son carbone",
    ringSub: "De la fibre à la fin de vie, réparti comme les marques déclarent leur chaîne de valeur.",
    total: "kg CO₂e",
    totalLabel: "Ce manteau",
    cat: "Cat.",
    names: { fibre: "Fibre", spin: "Filature et tissage", sew: "Coupe et couture", pack: "Emballage", move: "Transport", use: "Lavage et entretien", end: "Fin de vie" } as Record<SliceKey, string>,
    barsEyebrow: "Empreinte carbone",
    barsTitle: "Plus léger qu'un manteau en laine classique",
    typical: "Manteau en laine classique",
    thisCoat: "Ce manteau",
    vs: "par rapport à un manteau en laine classique",
    saved: "kg CO₂e évités",
    perWear: "kg par port à ce jour",
    perWearNote: (n: number) => `Sur ${n} ports. Plus il est porté, plus chaque port est léger.`,
    note: "Estimations à partir de moyennes de catégorie, pas une empreinte mesurée.",
  },
  pt: {
    ringEyebrow: "Âmbito 3 · Estimativa",
    ringTitle: "De onde vem o seu carbono",
    ringSub: "Da fibra ao fim de vida, dividido como as marcas reportam a sua cadeia de valor.",
    total: "kg CO₂e",
    totalLabel: "Este casaco",
    cat: "Cat.",
    names: { fibre: "Fibra", spin: "Fiação e tecelagem", sew: "Corte e costura", pack: "Embalagem", move: "Transporte", use: "Lavagem e cuidados", end: "Fim de vida" } as Record<SliceKey, string>,
    barsEyebrow: "Pegada de carbono",
    barsTitle: "Mais leve do que um casaco de lã comum",
    typical: "Casaco de lã comum",
    thisCoat: "Este casaco",
    vs: "face a um casaco de lã comum",
    saved: "kg CO₂e evitados",
    perWear: "kg por uso até agora",
    perWearNote: (n: number) => `Em ${n} usos. Quanto mais se usa, mais leve fica cada uso.`,
    note: "Estimativas a partir de médias da categoria, não uma pegada medida.",
  },
} as const;

const fmt = (n: number, lang: string) => n.toLocaleString(lang === "en" ? "en-US" : lang === "fr" ? "fr-FR" : "pt-PT", { maximumFractionDigits: 2, minimumFractionDigits: n < 10 && n % 1 !== 0 ? 1 : 0 });

export default function CarbonCharts() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const typical = IMPACT.co2CategoryAverageKg;
  const total = Math.round((typical - IMPACT.co2SavedKg) * 10) / 10; // 8.5 kg
  const slices = SLICES.map((s) => ({ ...s, kg: Math.round(total * s.share * 10) / 10 }));
  const wears = Number(String(loadOwnershipRecord().wearCount || GARMENT.timesWorn).replace(/[^\d]/g, "")) || 18;
  const perWear = Math.round((total / wears) * 100) / 100;

  // The ring draws itself slice by slice and the bars rise when the cards
  // come into view; with reduced motion they simply appear.
  const rootRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [still] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  // The slice under the pointer (or finger) lifts out of the ring.
  const [active, setActive] = useState<string | null>(null);
  // The total counts up with the ring.
  const [count, setCount] = useState(0);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined" || still) { setShown(true); return; }
    let timer = 0;
    // Plays each time the cards come back into view, just after they settle.
    const io = new IntersectionObserver(([e]) => {
      window.clearTimeout(timer);
      if (e.isIntersecting) timer = window.setTimeout(() => setShown(true), 450);
      else setShown(false);
    }, { threshold: 0.15 });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, [still]);

  useEffect(() => {
    if (!shown) { setCount(0); return; }
    if (still) { setCount(total); return; }
    let raf = 0; const t0 = performance.now(); const dur = 1400;
    const tick = (t: number) => {
      const k = Math.min((t - t0) / dur, 1);
      setCount(total * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shown, still, total]);

  // Ring geometry: a thick ring with hairline gaps between slices.
  const R = 70, W = 26, C = 2 * Math.PI * R, GAP = 1.6;
  let offset = 0;
  const arcs = slices.map((s) => {
    const len = s.share * C;
    const arc = { ...s, dash: `${Math.max(len - GAP, 0)} ${C}`, off: -offset };
    offset += len;
    return arc;
  });

  const summary = `${c.ringTitle}: ${slices.map((s) => `${c.names[s.key]} ${fmt(s.kg, lang)} kg`).join(", ")}. ${c.totalLabel} ${fmt(total, lang)} ${c.total}.`;

  return (
    <div ref={rootRef} className="mt-5 mb-8 space-y-4">
      {/* Widget 1: the ring */}
      <section className="glass-card rounded-[26px] p-5 md:p-7" aria-labelledby="carbon-ring-title" style={{ transform: "none" }}>
        <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{c.ringEyebrow}</p>
        <h3 id="carbon-ring-title" className="font-display italic text-[22px] leading-snug text-ink mt-1">{c.ringTitle}</h3>
        <p className="font-sans text-[12px] text-clay leading-relaxed mt-1">{c.ringSub}</p>

        <div className="mt-5 flex flex-col md:flex-row md:items-center gap-6">
          <div className="relative mx-auto md:mx-0 w-[210px] h-[210px] shrink-0">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full overflow-visible"
              style={{ transform: `rotate(${shown ? -90 : -200}deg)`, transition: still ? "none" : "transform 1600ms cubic-bezier(0.22,0.61,0.36,1)" }}
              role="img"
              aria-label={summary}
            >
              {arcs.map((a, i) => (
                <circle
                  key={a.key}
                  cx="100" cy="100" r={R} fill="none" stroke={a.color}
                  strokeWidth={active === a.key ? W + 8 : W}
                  strokeDasharray={shown ? a.dash : `0 ${C}`}
                  strokeDashoffset={a.off}
                  opacity={active && active !== a.key ? 0.3 : 1}
                  onPointerEnter={() => setActive(a.key)}
                  onPointerLeave={() => setActive(null)}
                  style={{ transition: still ? "none" : `stroke-dasharray 750ms cubic-bezier(0.22,0.61,0.36,1) ${shown ? 150 + i * 150 : 0}ms, stroke-width 250ms ease, opacity 250ms ease` }}
                />
              ))}
            </svg>
            <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-clay max-w-[7.5rem] truncate">{active ? c.names[active as keyof typeof c.names] : c.totalLabel}</p>
              <p className="font-display italic text-[34px] leading-none text-ink mt-1 tabular-nums">{fmt(active ? slices.find((x) => x.key === active)!.kg : Math.round(count * 10) / 10, lang)}</p>
              <p className="font-sans text-[11px] text-clay mt-1">{c.total}</p>
            </div>
          </div>

          <ul className="flex-1 grid grid-cols-1 gap-y-2" aria-hidden="true">
            {slices.map((s, i) => (
              <li
                key={s.key}
                onPointerEnter={() => setActive(s.key)}
                onPointerLeave={() => setActive(null)}
                className={`flex items-center gap-3 font-sans text-[13px] transition-[opacity,transform] duration-500 ${active && active !== s.key ? "opacity-40" : ""}`}
                style={still ? undefined : { opacity: shown ? undefined : 0, transform: shown ? "none" : "translateX(10px)", transitionDelay: shown ? `${250 + i * 110}ms` : "0ms" }}
              >
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
                <span className="flex-1 text-ink">{c.names[s.key]} <span className="text-clay text-[11px]">· {c.cat} {s.cat}</span></span>
                <span className="tabular-nums text-ink">{fmt(s.kg, lang)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Widget 2: against a typical wool coat */}
      <section className="glass-card rounded-[26px] p-5 md:p-7" aria-labelledby="carbon-bars-title" style={{ transform: "none" }}>
        <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{c.barsEyebrow}</p>
        <h3 id="carbon-bars-title" className="font-display italic text-[22px] leading-snug text-ink mt-1">{c.barsTitle}</h3>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-[1fr_220px] gap-6 md:items-end">
          <div>
            <div className="flex items-end justify-center gap-8 h-[200px] border-b border-ink/70 px-4">
              {[
                { label: c.typical, kg: typical, color: "#D19A63" },
                { label: c.thisCoat, kg: total, color: "rgb(var(--c-ink))" },
              ].map((b) => (
                <div key={b.label} className="flex flex-col items-center w-[84px] h-full justify-end">
                  <p className="font-sans text-[13px] tabular-nums text-ink mb-1.5">{fmt(b.kg, lang)} kg</p>
                  <div className="w-full rounded-t-[3px]" style={{ height: shown ? `${(b.kg / typical) * 82}%` : "0%", background: b.color, transition: still ? "none" : `height 1100ms cubic-bezier(0.22,0.61,0.36,1) ${shown ? (b.kg === typical ? 200 : 500) : 0}ms` }} role="img" aria-label={`${b.label}: ${fmt(b.kg, lang)} kg CO₂e`} />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-center gap-8 px-4" aria-hidden="true">
              {[c.typical, c.thisCoat].map((l) => (
                <p key={l} className="w-[84px] text-center font-sans text-[11px] leading-snug text-clay">{l}</p>
              ))}
            </div>
          </div>

          <div>
            <div className="rounded-2xl bg-ink/[0.04] p-3">
              <div className="rounded-xl bg-ink text-cream text-center py-3">
                <p className="font-sans text-[18px] font-medium tabular-nums">−{IMPACT.co2VsCategoryPercent}%</p>
                <p className="font-sans text-[10px] uppercase tracking-[0.14em] opacity-80 mt-0.5">{c.vs}</p>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-center">
                <div className="flex flex-col-reverse">
                  <dt className="font-sans text-[11px] text-clay leading-snug mt-1">{c.saved}</dt>
                  <dd className="font-display italic text-[26px] leading-none text-ink">{fmt(IMPACT.co2SavedKg, lang)}</dd>
                </div>
                <div className="flex flex-col-reverse">
                  <dt className="font-sans text-[11px] text-clay leading-snug mt-1">{c.perWear}</dt>
                  <dd className="font-display italic text-[26px] leading-none text-ink">{fmt(perWear, lang)}</dd>
                </div>
              </dl>
            </div>
            <p className="mt-2 font-sans text-[11px] leading-snug text-clay text-center md:text-left">{c.perWearNote(wears)}</p>
          </div>
        </div>
        <p className="mt-5 font-sans text-[11px] text-clay">{c.note}</p>
      </section>
    </div>
  );
}
