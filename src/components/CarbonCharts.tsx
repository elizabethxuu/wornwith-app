import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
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
    step: "View one by one", prev: "Previous stage", next: "Next stage", close: "Show all",
    share: (p: number) => `${p}% of its footprint`,
    catName: { 1: "Purchased goods", 4: "Upstream transport", 11: "Use of the product", 12: "End-of-life treatment" } as Record<number, string>,
    about: { fibre: "Growing and preparing the recycled wool fibre.", spin: "Spinning the yarn and weaving the cloth in Italy, the largest share.", sew: "Cutting and sewing in Porto.", pack: "Tags, hanger and garment bag.", move: "Shipping between Italy, Portugal and Paris.", use: "Washing, steaming and brushing over its life.", end: "What happens when it is finally retired." } as Record<SliceKey, string>,
    typicalTip: "The category average for a wool coat.",
    thisTip: (d: string) => `${d} kg less than a typical wool coat.`,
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
    step: "Voir une par une", prev: "Étape précédente", next: "Étape suivante", close: "Tout afficher",
    share: (p: number) => `${p} % de son empreinte`,
    catName: { 1: "Biens achetés", 4: "Transport amont", 11: "Utilisation du produit", 12: "Fin de vie" } as Record<number, string>,
    about: { fibre: "Produire et préparer la fibre de laine recyclée.", spin: "Filer le fil et tisser l'étoffe en Italie, la plus grande part.", sew: "Coupe et couture à Porto.", pack: "Étiquettes, cintre et housse.", move: "Transport entre l'Italie, le Portugal et Paris.", use: "Lavage, vapeur et brossage au fil de sa vie.", end: "Ce qu'il devient une fois retiré." } as Record<SliceKey, string>,
    typicalTip: "La moyenne de la catégorie pour un manteau en laine.",
    thisTip: (d: string) => `${d} kg de moins qu'un manteau en laine classique.`,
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
    step: "Ver uma a uma", prev: "Etapa anterior", next: "Etapa seguinte", close: "Ver tudo",
    share: (p: number) => `${p}% da sua pegada`,
    catName: { 1: "Bens adquiridos", 4: "Transporte a montante", 11: "Utilização do produto", 12: "Fim de vida" } as Record<number, string>,
    about: { fibre: "Produzir e preparar a fibra de lã reciclada.", spin: "Fiar o fio e tecer o tecido em Itália, a maior parte.", sew: "Corte e costura no Porto.", pack: "Etiquetas, cabide e capa.", move: "Transporte entre Itália, Portugal e Paris.", use: "Lavagem, vapor e escovagem ao longo da vida.", end: "O que acontece quando é finalmente retirado." } as Record<SliceKey, string>,
    typicalTip: "A média da categoria para um casaco de lã.",
    thisTip: (d: string) => `Menos ${d} kg do que um casaco de lã comum.`,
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
  // The slice under the pointer lifts out of the ring; a tap pins it, and
  // the stepper walks through the stages one by one.
  const [hover, setHover] = useState<SliceKey | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const active: SliceKey | null = hover ?? (sel === null ? null : SLICES[sel].key);
  const pick = (i: number) => setSel((cur) => (cur === i ? null : i));
  const step = (d: number) => setSel((cur) => (cur === null ? (d > 0 ? 0 : SLICES.length - 1) : (cur + d + SLICES.length) % SLICES.length));
  // Bars: the one under the pointer, or tapped, comes forward.
  const [barHover, setBarHover] = useState<0 | 1 | null>(null);
  const [barSel, setBarSel] = useState<0 | 1 | null>(null);
  const barActive = barHover ?? barSel;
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
      <section className="bg-paper border border-line rounded-card p-5 md:p-7" aria-labelledby="carbon-ring-title" style={{ transform: "none" }}>
        <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{c.ringEyebrow}</p>
        <h3 id="carbon-ring-title" className="font-display italic text-[22px] leading-snug text-ink mt-1">{c.ringTitle}</h3>
        <p className="font-sans text-[12px] text-clay leading-relaxed mt-1">{c.ringSub}</p>

        <div className="mt-5 flex flex-col md:flex-row md:items-center gap-6">
          <div className="relative mx-auto md:mx-0 w-[236px] h-[236px] md:w-[272px] md:h-[272px] shrink-0">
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
                  onPointerEnter={() => setHover(a.key)}
                  onPointerLeave={() => setHover(null)}
                  onClick={(e) => { e.stopPropagation(); pick(i); }}
                  className="cursor-pointer"
                  style={{ transition: still ? "none" : `stroke-dasharray 750ms cubic-bezier(0.22,0.61,0.36,1) ${shown ? 150 + i * 150 : 0}ms, stroke-width 250ms ease, opacity 250ms ease` }}
                />
              ))}
            </svg>
            <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-clay max-w-[8.5rem] truncate">{active ? c.names[active] : c.totalLabel}</p>
              <p className="font-display italic text-[38px] md:text-[44px] leading-none text-ink mt-1 tabular-nums">{fmt(active ? slices.find((x) => x.key === active)!.kg : Math.round(count * 10) / 10, lang)}</p>
              <p className="font-sans text-[11px] text-clay mt-1">{c.total}</p>
            </div>
          </div>

          <ul className="flex-1 grid grid-cols-1 gap-y-0.5">
            {slices.map((sl, i) => (
              <li
                key={sl.key}
                className="transition-[opacity,transform] duration-500"
                style={still ? undefined : { opacity: shown ? undefined : 0, transform: shown ? "none" : "translateX(10px)", transitionDelay: shown ? `${250 + i * 110}ms` : "0ms" }}
              >
                <button
                  type="button"
                  aria-pressed={sel === i}
                  onPointerEnter={() => setHover(sl.key)}
                  onPointerLeave={() => setHover(null)}
                  onClick={(e) => { e.stopPropagation(); pick(i); }}
                  className={`w-full min-h-[40px] flex items-center gap-3 rounded-xl px-2.5 -mx-2.5 font-sans text-[13px] md:text-[15px] text-left transition-[background-color,opacity] duration-200 ${active === sl.key ? "bg-ink/[0.05]" : ""} ${active && active !== sl.key ? "opacity-45" : ""}`}
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: sl.color }} />
                  <span className="flex-1 text-ink">{c.names[sl.key]} <span className="text-clay text-[11px] md:text-[12px]">· {c.cat} {sl.cat}</span></span>
                  <span className="tabular-nums text-ink">{fmt(sl.kg, lang)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* One by one: a stepper, and the stage it lands on, explained. */}
        <div className="mt-5 flex items-center justify-between gap-2 rounded-full bg-ink/[0.045] p-1">
          <button type="button" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label={c.prev} className="w-10 h-10 rounded-full flex items-center justify-center text-ink hover:bg-paper transition-colors">
            <ChevronLeft size={18} strokeWidth={1.5} />
          </button>
          <button type="button" onClick={(e) => { e.stopPropagation(); sel === null ? step(1) : setSel(null); }} className="flex-1 min-h-[40px] font-sans text-[12px] md:text-[13px] text-ink tabular-nums" aria-live="polite">
            {sel === null ? c.step : <span className="inline-flex items-center gap-1.5">{c.names[SLICES[sel].key]} · {sel + 1} / {SLICES.length} <X size={13} strokeWidth={1.6} aria-label={c.close} /></span>}
          </button>
          <button type="button" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label={c.next} className="w-10 h-10 rounded-full flex items-center justify-center text-ink hover:bg-paper transition-colors">
            <ChevronRight size={18} strokeWidth={1.5} />
          </button>
        </div>
        {sel !== null && (() => {
          const sl = slices[sel];
          return (
            <div key={sel} className="fade-up mt-3 rounded-2xl bg-paper px-4 py-3.5 md:px-5 md:py-4" style={{ boxShadow: `inset 3px 0 0 ${sl.color}, inset 0 0 0 1px rgba(43,38,34,0.07)` }}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-display italic text-[20px] md:text-[24px] leading-tight text-ink">{c.names[sl.key]}</p>
                <p className="font-sans text-[14px] md:text-[16px] tabular-nums text-ink">{fmt(sl.kg, lang)} kg</p>
              </div>
              <p className="font-sans text-[12px] md:text-[13px] text-clay mt-0.5">{c.share(Math.round(sl.share * 100))} · {c.cat} {sl.cat}, {c.catName[sl.cat]}</p>
              <p className="font-sans text-[13px] md:text-[15px] text-ink/85 leading-relaxed mt-2">{c.about[sl.key]}</p>
            </div>
          );
        })()}
      </section>

      {/* Widget 2: against a typical wool coat */}
      <section className="bg-paper border border-line rounded-card p-5 md:p-7" aria-labelledby="carbon-bars-title" style={{ transform: "none" }}>
        <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{c.barsEyebrow}</p>
        <h3 id="carbon-bars-title" className="font-display italic text-[22px] leading-snug text-ink mt-1">{c.barsTitle}</h3>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-[1fr_220px] gap-6 md:items-end">
          <div>
            <div className="flex items-end justify-center gap-8 md:gap-12 h-[200px] md:h-[240px] border-b border-ink/70 px-4">
              {[
                { label: c.typical, kg: typical, color: "#B4909A" },
                { label: c.thisCoat, kg: total, color: "rgb(var(--c-ink))" },
              ].map((b, bi) => (
                <button
                  key={b.label}
                  type="button"
                  aria-pressed={barSel === bi}
                  aria-label={`${b.label}: ${fmt(b.kg, lang)} kg CO₂e`}
                  onPointerEnter={() => setBarHover(bi as 0 | 1)}
                  onPointerLeave={() => setBarHover(null)}
                  onClick={(e) => { e.stopPropagation(); setBarSel((cur) => (cur === bi ? null : (bi as 0 | 1))); }}
                  className={`flex flex-col items-center w-[84px] md:w-[104px] h-full justify-end transition-opacity duration-200 ${barActive !== null && barActive !== bi ? "opacity-40" : ""}`}
                >
                  <span className="font-sans text-[13px] md:text-[15px] tabular-nums text-ink mb-1.5">{fmt(b.kg, lang)} kg</span>
                  <span className={`block w-full rounded-t-[3px] transition-transform duration-200 origin-bottom ${barActive === bi ? "scale-x-105" : ""}`} style={{ height: shown ? `${(b.kg / typical) * 82}%` : "0%", background: b.color, transition: still ? "none" : `height 1100ms cubic-bezier(0.22,0.61,0.36,1) ${shown ? (b.kg === typical ? 200 : 500) : 0}ms, transform 200ms ease` }} />
                </button>
              ))}
            </div>
            <div className="mt-2 flex justify-center gap-8 px-4" aria-hidden="true">
              {[c.typical, c.thisCoat].map((l) => (
                <p key={l} className="w-[84px] md:w-[104px] text-center font-sans text-[11px] md:text-[13px] leading-snug text-clay">{l}</p>
              ))}
            </div>
            <p className="mt-3 min-h-[1.4em] text-center font-sans text-[12px] md:text-[14px] text-ink/85">
              {barActive === 0 ? c.typicalTip : barActive === 1 ? c.thisTip(fmt(IMPACT.co2SavedKg, lang)) : ""}
            </p>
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
