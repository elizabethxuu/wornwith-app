import { useEffect, useRef, useState } from "react";
import { GARMENT } from "../lib/garment";
import { Droplets, Wind, Brush, Shirt, Package, Scissors } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import { IMPACT } from "../lib/passportRecord";

// The Care chapter's atelier: six rituals as a row of quiet tiles, one
// feature card that slides between them, what wear does to the coat's
// footprint as three folding panels, and four pictured stories. Loaded with
// the chapter, so its copy lives here.

type Lang = "en" | "fr" | "pt";
const ICONS = [Droplets, Wind, Brush, Shirt, Package, Scissors];
const TILES = [
  { img: "/images/care/brush.webp", ritual: 2 },
  { img: "/images/next/repair.webp", ritual: 5 },
  { img: "/images/wardrobe/mood-sm.webp", ritual: 1 },
  { img: "/images/next/resell.webp", ritual: 4 },
];
// The coat's footprint (an illustrative estimate) shared across every wear.
const COAT_KG = IMPACT.co2CategoryAverageKg - IMPACT.co2SavedKg;
const MARKS = [
  { n: 5, from: "#8E3D52", to: "#A86478" },
  { n: 30, from: "#A86478", to: "#8A7056" },
  { n: 100, from: "#8A7056", to: "#5F7A5C" },
];
// The per-wear footprint from 1 to 120 wears, falling fast then flattening
// (eased so the tail stays visible).
const MAXN = 120;
const ptY = (n: number) => 300 - 270 * Math.pow(1 / n, 0.38) - 10;
const ptX = (n: number) => ((n - 1) / (MAXN - 1)) * 600;
const CURVE = Array.from({ length: MAXN }, (_, i) => `${i ? "L" : "M"}${ptX(i + 1).toFixed(1)} ${ptY(i + 1).toFixed(1)}`).join(" ");
const mix = (a: string, b: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)).join(",")})`;
};
const BARS = Array.from({ length: 90 }, (_, i) => {
  const n = 1 + (i * (MAXN - 1)) / 89;
  const t = i / 89;
  const c = t < 0.45 ? mix("#8E3D52", "#8A7056", t / 0.45) : mix("#8A7056", "#5F7A5C", (t - 0.45) / 0.55);
  return { x: +ptX(n).toFixed(1), y: +ptY(n).toFixed(1), c };
});
// This coat's wears so far, where the marker rests.
const SO_FAR = parseInt(GARMENT.timesWorn.replace(/[^0-9]/g, ""), 10) || 18;
const RITUAL_EVENT = "wwc:care-ritual";
const num = (i: number) => String(i + 1).padStart(2, "0");

const COPY = {
  en: {
    perWearAt: (w: string) => `kg CO₂e per wear, at ${w}`,
    scrub: (n: number) => `${n} ${n === 1 ? "wear" : "wears"}`,
    scrubHint: "Drag along the curve",
    wearIntro: "The more it’s worn, the lighter each wear.",
    impact: ["Heavier per wear", "Settling", "Lightest per wear"],
    tools: ["Wash", "Steam", "Brush", "Hang", "Store", "Mend"],
    rituals: [
      { title: "Hand wash, rarely", line: "Cool water, 30°C at most. Most days a brush and a night to air are enough.", mood: "Cool" },
      { title: "Steam, never press", line: "Steam rather than iron, then let it air before you hang it.", mood: "Soft" },
      { title: "Brush after wearing", line: "A few gentle strokes lift the dust and keep the wool looking new.", mood: "Gentle" },
      { title: "A broad hanger", line: "Rest it on wide shoulders so the coat keeps its line.", mood: "Patient" },
      { title: "Store it to breathe", line: "A cotton bag and cedar, somewhere cool and dark, never plastic.", mood: "Airy" },
      { title: "Mend early", line: "A loose button or a small pull, caught early, keeps it with you for years.", mood: "Lasting" },
    ],
    check: "Check with a photo",
    more: "Learn more",
    less: "Show less",
    moreLine: [
      "Lay it flat to dry, away from heat. Wool cleans itself more than you'd think.",
      "Hold the steamer a hand's width away and keep it moving.",
      "Brush downward, with the grain, using a soft natural-bristle brush.",
      "Leave a day between wears so the fibres can rest and recover.",
      "Before storing, brush and air it: moths are drawn to what's left on the wool.",
      "A tailor can reweave small holes in recycled wool almost invisibly.",
    ],
    prev: "Previous ritual",
    next: "Next ritual",
    go: (n: number) => `Show ritual ${n}`,
    wearTitle: "What each wear does",
    wearNote: "Estimate: the coat's footprint shared across every wear.",
    wearLines: ["Each early wear carries much of the coat's making.", "The footprint settles as the coat becomes part of your life.", "Worn for years, each outing weighs very little."],
    picked: "Picked for you",
    tiles: ["The Sunday brush", "Mended, not replaced", "Let it breathe", "Packed for summer"],
    philosophy: "Designed to be repaired. Designed to be worn. Designed to stay with you.",
  },
  fr: {
    perWearAt: (w: string) => `kg CO₂e par port, à ${w}`,
    scrub: (n: number) => `${n} port${n === 1 ? "" : "s"}`,
    scrubHint: "Glissez le long de la courbe",
    wearIntro: "Plus il est porté, plus chaque port est léger.",
    impact: ["Plus lourd par port", "Plus léger", "Le plus léger par port"],
    tools: ["Laver", "Vapeur", "Brosser", "Suspendre", "Ranger", "Réparer"],
    rituals: [
      { title: "Laver à la main, rarement", line: "Eau froide, 30 °C au plus. La plupart du temps, une brosse et une nuit à l'air suffisent.", mood: "Frais" },
      { title: "Vapeur, jamais de fer", line: "La vapeur plutôt que le fer, puis laissez-le s'aérer avant de le suspendre.", mood: "Doux" },
      { title: "Brosser après le port", line: "Quelques coups de brosse légers enlèvent la poussière et gardent la laine comme neuve.", mood: "Délicat" },
      { title: "Un cintre large", line: "Posez-le sur des épaules larges pour que le manteau garde sa ligne.", mood: "Patient" },
      { title: "Le ranger pour qu'il respire", line: "Une housse en coton et du cèdre, au frais et à l'ombre, jamais de plastique.", mood: "Aéré" },
      { title: "Réparer tôt", line: "Un bouton lâche ou un fil tiré, pris à temps, le garde avec vous des années.", mood: "Durable" },
    ],
    check: "Vérifier avec une photo",
    more: "En savoir plus",
    less: "Moins",
    moreLine: [
      "Séchez-le à plat, loin de la chaleur. La laine se nettoie plus qu'on ne croit.",
      "Tenez le défroisseur à une main de distance et gardez-le en mouvement.",
      "Brossez vers le bas, dans le sens du fil, avec une brosse douce en soies naturelles.",
      "Laissez un jour entre deux ports pour que les fibres se reposent.",
      "Avant de le ranger, brossez-le et aérez-le : les mites aiment ce qui reste sur la laine.",
      "Un tailleur peut retisser de petits trous dans la laine recyclée presque sans trace.",
    ],
    prev: "Rituel précédent",
    next: "Rituel suivant",
    go: (n: number) => `Afficher le rituel ${n}`,
    wearTitle: "Ce que change chaque port",
    wearNote: "Estimation : l'empreinte du manteau répartie sur chaque port.",
    wearLines: ["Les premiers ports portent une grande part de sa fabrication.", "L'empreinte s'allège à mesure que le manteau fait partie de votre vie.", "Porté des années, chaque sortie pèse très peu."],
    picked: "Choisi pour vous",
    tiles: ["La brosse du dimanche", "Réparé, pas remplacé", "Le laisser respirer", "Rangé pour l'été"],
    philosophy: "Conçu pour être réparé. Conçu pour être porté. Conçu pour rester avec vous.",
  },
  pt: {
    perWearAt: (w: string) => `kg CO₂e por uso, aos ${w}`,
    scrub: (n: number) => `${n} ${n === 1 ? "uso" : "usos"}`,
    scrubHint: "Arraste ao longo da curva",
    wearIntro: "Quanto mais é usado, mais leve cada uso.",
    impact: ["Mais pesado por uso", "A assentar", "O mais leve por uso"],
    tools: ["Lavar", "Vapor", "Escovar", "Pendurar", "Guardar", "Reparar"],
    rituals: [
      { title: "Lavar à mão, raramente", line: "Água fria, 30 °C no máximo. Na maioria dos dias basta escovar e arejar uma noite.", mood: "Fresco" },
      { title: "Vapor, nunca ferro", line: "Vapor em vez de ferro, e deixe arejar antes de pendurar.", mood: "Suave" },
      { title: "Escovar depois de usar", line: "Algumas escovadelas suaves tiram o pó e mantêm a lã como nova.", mood: "Delicado" },
      { title: "Um cabide largo", line: "Pouse-o em ombros largos para o casaco manter a linha.", mood: "Paciente" },
      { title: "Guardar para respirar", line: "Um saco de algodão e cedro, num sítio fresco e escuro, nunca plástico.", mood: "Arejado" },
      { title: "Reparar cedo", line: "Um botão solto ou um fio puxado, tratado cedo, mantém-no consigo durante anos.", mood: "Duradouro" },
    ],
    check: "Verificar com uma foto",
    more: "Saber mais",
    less: "Menos",
    moreLine: [
      "Seque na horizontal, longe do calor. A lã limpa-se mais do que se pensa.",
      "Segure o vaporizador a um palmo de distância e mantenha-o em movimento.",
      "Escove para baixo, no sentido do fio, com uma escova macia de cerdas naturais.",
      "Deixe um dia entre usos para as fibras descansarem.",
      "Antes de guardar, escove e areje: as traças são atraídas pelo que fica na lã.",
      "Um alfaiate pode retecer pequenos furos na lã reciclada quase sem se notar.",
    ],
    prev: "Ritual anterior",
    next: "Ritual seguinte",
    go: (n: number) => `Mostrar o ritual ${n}`,
    wearTitle: "O que cada uso faz",
    wearNote: "Estimativa: a pegada do casaco repartida por cada uso.",
    wearLines: ["Os primeiros usos carregam grande parte do seu fabrico.", "A pegada assenta à medida que o casaco entra na sua vida.", "Usado durante anos, cada saída pesa muito pouco."],
    picked: "Escolhido para si",
    tiles: ["A escova de domingo", "Reparado, não substituído", "Deixá-lo respirar", "Guardado para o verão"],
    philosophy: "Feito para ser reparado. Feito para ser usado. Feito para ficar consigo.",
  },
} as const;


export default function CareStudio({ wearLabels }: { wearLabels: string[] }) {
  const { lang } = useLanguage();
  const c = COPY[lang as Lang] ?? COPY.en;
  const [at, setAt] = useState(2);
  const [more, setMore] = useState(false);
  const card = useRef<HTMLElement>(null);
  const n = c.rituals.length;
  const pick = (i: number) => {
    setAt((i + n) % n);
    setMore(false);
  };
  // A story tile above opens its ritual here.
  useEffect(() => {
    const on = (e: Event) => {
      pick((e as CustomEvent<number>).detail);
      card.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    window.addEventListener(RITUAL_EVENT, on);
    return () => window.removeEventListener(RITUAL_EVENT, on);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  const loc = lang === "fr" ? "fr-FR" : lang === "pt" ? "pt-PT" : "en-US";
  const perWear = (n: number) => (COAT_KG / n).toLocaleString(loc, { maximumFractionDigits: n >= 100 ? 3 : 2 });
  const r = c.rituals[at];
  // The graph: drawn in once it is on screen, then readable by hover or drag.
  const graph = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [rest, setRest] = useState<number | null>(null);
  useEffect(() => {
    const el = graph.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setSeen(true); setRest(SO_FAR); return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setSeen(true);
      io.disconnect();
      // After the line draws, a marker settles on this coat's wears so far.
      window.setTimeout(() => setRest(SO_FAR), 2100);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const scrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    setHover(Math.max(1, Math.round(1 + f * (MAXN - 1))));
  };
  const mark = hover ?? rest;

  return (
    <div className="mt-2">
      {/* Six rituals, one quiet tile each. */}
      <div className="mt-3 grid grid-cols-6 gap-1 md:gap-3">
        {c.tools.map((label, i) => {
          const Icon = ICONS[i];
          const on = i === at;
          return (
            <button key={label} type="button" onClick={() => pick(i)} aria-pressed={on} className="group flex flex-col items-center gap-2">
              <span className={`w-12 h-12 md:w-14 md:h-14 rounded-[14px] flex items-center justify-center transition-all duration-300 ${on ? "bg-ink text-paper" : "bg-paper text-ink shadow-[0_0_0_1px_rgb(var(--c-line)),0_2px_6px_-3px_rgba(43,38,34,0.18)] group-hover:-translate-y-0.5"}`}>
                <Icon size={19} strokeWidth={1.4} />
              </span>
              <span className={`font-sans text-[12px] md:text-[14px] ${on ? "text-ink" : "text-clay"}`}>{label}</span>
            </button>
          );
        })}
      </div>

      {/* The feature: words only, turning with the tiles. */}
      <section ref={card} aria-roledescription="carousel" aria-label={c.tools.join(", ")} className="mt-8 text-center">
        <div key={at} className="fade-up mx-auto max-w-[36rem]">
          <p className="font-sans text-[12px] uppercase tracking-[0.3em] text-clay">N° {num(at)} · {r.mood}</p>
          <h3 className="mt-3 font-display text-[36px] md:text-[48px] leading-[1.02] text-ink">{r.title}</h3>
          <p className="mt-4 font-sans text-[15px] md:text-[16px] leading-relaxed text-ink/75">{r.line}</p>
          {more && <p className="fade-up mt-3 font-display italic text-[18px] md:text-[20px] leading-snug text-ink">{c.moreLine[at]}</p>}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <button type="button" onClick={() => document.getElementById("care-check")?.scrollIntoView({ behavior: "smooth", block: "start" })} className="btn-primary whitespace-nowrap px-6">
              {c.check}
            </button>
            <button type="button" onClick={() => setMore((m) => !m)} aria-expanded={more} className="btn-secondary whitespace-nowrap px-6">
              {more ? c.less : c.more}
            </button>
          </div>
        </div>
      </section>
      {/* What wear does: the footprint per wear falling as the wears add up. */}
      <section aria-labelledby="wear-title" className="mt-14">
        <h3 id="wear-title" className="font-sans text-[12px] uppercase tracking-[0.3em] text-clay mb-5">{c.wearTitle}</h3>
        <div className="relative overflow-hidden rounded-card bg-paper border border-line px-6 pt-8 md:px-12 md:py-12 md:min-h-[520px]">
          <dl className="relative z-10 space-y-6 md:space-y-8 md:max-w-[40%]">
            {MARKS.map((m, i) => (
              <div key={m.n} className="transition-[opacity,transform] duration-700 ease-out" style={{ opacity: seen ? 1 : 0, transform: seen ? "none" : "translateY(10px)", transitionDelay: `${300 + i * 450}ms` }}>
                <dt className="sr-only">{wearLabels[i]}</dt>
                <dd>
                  <span className="block font-display italic leading-[0.95] text-[56px] md:text-[76px] bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(90deg, ${m.from}, ${m.to})` }}>
                    {perWear(m.n)}
                  </span>
                  <span className="mt-1.5 block font-sans text-[14px] md:text-[15px] text-ink">{c.perWearAt(wearLabels[i])}</span>
                </dd>
              </div>
            ))}
          </dl>
          {/* The curve draws itself in when it reaches the screen; drag or
              hover along it to read the footprint at any number of wears. */}
          <div
            ref={graph}
            onPointerMove={scrub}
            onPointerDown={scrub}
            onPointerLeave={() => setHover(null)}
            role="img"
            aria-label={c.wearIntro}
            className="relative md:absolute md:right-0 md:bottom-0 mt-8 md:mt-0 w-full md:w-[58%] h-[200px] md:h-[86%] touch-pan-y cursor-crosshair"
          >
          <svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 w-full h-full">
            <defs>
              <linearGradient id="wear-line" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#8E3D52" />
                <stop offset="0.45" stopColor="#8A7056" />
                <stop offset="1" stopColor="#5F7A5C" />
              </linearGradient>
              <linearGradient id="wear-veil" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0.5" stopColor="rgb(var(--c-paper))" stopOpacity="0" />
                <stop offset="1" stopColor="rgb(var(--c-paper))" stopOpacity="1" />
              </linearGradient>
            </defs>
            {BARS.map((b, i) => (
              <line key={b.x} x1={b.x} x2={b.x} y1={b.y + 6} y2={300} stroke={b.c} strokeOpacity={mark != null && Math.abs(ptX(mark) - b.x) < 4 ? 1 : 0.6} strokeWidth="3.2"
                style={{ transformBox: "fill-box", transformOrigin: "bottom", transform: seen ? "scaleY(1)" : "scaleY(0)", transition: `transform 700ms cubic-bezier(0.16,1,0.3,1) ${200 + i * 14}ms` }} />
            ))}
            <rect width="600" height="300" fill="url(#wear-veil)" />
            <path d={CURVE} fill="none" stroke="url(#wear-line)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" pathLength={1}
              style={{ strokeDasharray: 1, strokeDashoffset: seen ? 0 : 1, transition: "stroke-dashoffset 1800ms cubic-bezier(0.65,0,0.35,1) 150ms" }} />
          </svg>
          {mark != null && (
            <>
              <span aria-hidden="true" className="absolute top-0 bottom-0 w-px bg-ink/25 pointer-events-none transition-[left] duration-150 ease-out" style={{ left: `${(ptX(mark) / 600) * 100}%` }} />
              <span aria-hidden="true" className="absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-full bg-paper border-2 border-ink pointer-events-none transition-[left,top] duration-150 ease-out" style={{ left: `${(ptX(mark) / 600) * 100}%`, top: `${(ptY(mark) / 300) * 100}%` }} />
              <span className="absolute -translate-y-full -mt-3 whitespace-nowrap rounded-full bg-ink text-paper font-sans text-[11px] px-2.5 py-1 pointer-events-none transition-[left,top] duration-150 ease-out" style={{ left: `clamp(0px, calc(${(ptX(mark) / 600) * 100}% - 48px), calc(100% - 140px))`, top: `${(ptY(mark) / 300) * 100}%` }}>
                {c.scrub(mark)} · {perWear(mark)} kg
              </span>
            </>
          )}
          </div>
        </div>
        <p className="mt-6 font-display italic text-[18px] md:text-[20px] text-ink">{c.wearIntro}</p>
        <p className="mt-1 font-sans text-[12px] text-clay">{c.wearNote} {c.scrubHint}.</p>
      </section>

      <p className="mt-12 font-display italic text-[20px] md:text-[24px] leading-snug text-ink text-center max-w-[30rem] mx-auto">{c.philosophy}</p>
    </div>
  );
}

// Picked for you: four pictured stories, shown before the atelier. Each
// opens its ritual in the atelier below.
export function CarePicked() {
  const { lang } = useLanguage();
  const c = COPY[lang as Lang] ?? COPY.en;
  return (
    <section aria-labelledby="picked-title" className="mt-12">
      <h3 id="picked-title" className="font-sans text-[12px] uppercase tracking-[0.3em] text-ink mb-4">{c.picked} <span aria-hidden="true" className="text-clay">›</span></h3>
      <div className="grid grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-2.5 md:gap-3">
        {TILES.map((tile, i) => (
          <button key={tile.img} type="button" onClick={() => window.dispatchEvent(new CustomEvent(RITUAL_EVENT, { detail: tile.ritual }))} className={`group relative overflow-hidden rounded-[4px] bg-ink/[0.06] text-left ${i === 0 ? "col-span-2 row-span-2 aspect-[4/5] md:aspect-auto" : i === 3 ? "col-span-2 aspect-[2/1]" : "aspect-square"}`}>
            <img src={tile.img} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
            <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(20,16,14,0.6),rgba(20,16,14,0)_55%)]" />
            <span className="absolute left-4 right-4 bottom-4 font-sans text-[12px] md:text-[13px] font-medium uppercase tracking-[0.2em] leading-tight text-white">{c.tiles[i]}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
