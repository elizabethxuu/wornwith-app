import { useRef, useState } from "react";
import { Droplets, Wind, Brush, Shirt, Package, Scissors, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "../lib/i18n";

// The Care chapter's atelier: six rituals as a row of quiet tiles, one
// feature card that slides between them, what wear does to the coat's
// footprint as three folding panels, and four pictured stories. Loaded with
// the chapter, so its copy lives here.

type Lang = "en" | "fr" | "pt";
const PHOTOS = ["wash", "steam", "brush", "hang", "store", "mend"].map((n) => `/images/care/${n}.webp`);
const ICONS = [Droplets, Wind, Brush, Shirt, Package, Scissors];
const num = (i: number) => String(i + 1).padStart(2, "0");

const COPY = {
  en: {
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

const TILES = [
  { img: "/images/care/brush.webp", ritual: 2 },
  { img: "/images/next/repair.webp", ritual: 5 },
  { img: "/images/wardrobe/mood-sm.webp", ritual: 1 },
  { img: "/images/next/resell.webp", ritual: 4 },
];

const WEAR = [
  { n: "5", base: "#5E2232", glow: "rgba(214,140,150,0.5)" },
  { n: "30", base: "#4A3A33", glow: "rgba(201,169,110,0.45)" },
  { n: "100", base: "#33463A", glow: "rgba(169,194,164,0.5)" },
];

export default function CareStudio({ wearLabels }: { wearLabels: string[] }) {
  const { lang } = useLanguage();
  const c = COPY[lang as Lang] ?? COPY.en;
  const [at, setAt] = useState(2);
  const [more, setMore] = useState(false);
  const [wear, setWear] = useState(-1);
  const card = useRef<HTMLElement>(null);
  const n = c.rituals.length;
  const pick = (i: number, scroll = false) => {
    setAt((i + n) % n);
    setMore(false);
    if (scroll) card.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const r = c.rituals[at];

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

      {/* The feature: an editorial spread that turns with the index. */}
      <section ref={card} aria-roledescription="carousel" aria-label={c.tools.join(", ")} className="mt-8">
        <div key={at} className="grid md:grid-cols-[1fr_1fr] gap-6 md:gap-12 items-center">
          <div className="relative overflow-hidden rounded-[4px] aspect-[4/5] bg-ink/[0.06]">
            <img src={PHOTOS[at]} alt="" className="absolute inset-0 w-full h-full object-cover care-zoom" />
            <span className="absolute left-4 top-4 rounded-full bg-black/30 backdrop-blur-sm px-3 py-1 font-sans text-[11px] uppercase tracking-[0.3em] text-white">N° {num(at)} / {num(n - 1)}</span>
          </div>
          <div className="fade-up">
            <p className="font-sans text-[12px] uppercase tracking-[0.3em] text-clay">{c.tools[at]} · {r.mood}</p>
            <h3 className="mt-4 font-display text-[40px] md:text-[58px] leading-[0.98] tracking-[-0.01em] text-ink">{r.title}</h3>
            <p className="mt-5 font-sans text-[15px] md:text-[16px] leading-relaxed text-ink/75 max-w-[26rem]">{r.line}</p>
            {more && <p className="fade-up mt-3 font-display italic text-[18px] md:text-[20px] leading-snug text-ink max-w-[26rem]">{c.moreLine[at]}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <button type="button" onClick={() => document.getElementById("care-check")?.scrollIntoView({ behavior: "smooth", block: "start" })} className="whitespace-nowrap bg-ink text-paper font-sans text-[12px] uppercase tracking-[0.2em] px-6 py-3.5 transition-opacity hover:opacity-85">
                {c.check}
              </button>
              <button type="button" onClick={() => setMore((m) => !m)} aria-expanded={more} className="whitespace-nowrap font-sans text-[12px] uppercase tracking-[0.2em] text-ink border-b border-ink pb-0.5 hover:opacity-70">
                {more ? c.less : c.more}
              </button>
            </div>
          </div>
        </div>
      </section>
      <div className="mt-6 flex justify-center md:justify-start">
        <div className="inline-flex items-center gap-1 rounded-full bg-paper px-1.5 py-1 shadow-[0_0_0_1px_rgb(var(--c-line)),0_2px_8px_-4px_rgba(43,38,34,0.2)]">
          <button type="button" onClick={() => pick(at - 1)} aria-label={c.prev} className="w-8 h-8 flex items-center justify-center text-clay hover:text-ink"><ChevronLeft size={16} strokeWidth={1.8} /></button>
          {c.rituals.map((_, i) => (
            <button key={i} type="button" onClick={() => pick(i)} aria-label={c.go(i + 1)} aria-current={i === at} className="w-6 h-8 flex items-center justify-center">
              <span className={`block rounded-full transition-all ${i === at ? "w-2 h-2 bg-ink" : "w-1.5 h-1.5 bg-ink/25"}`} />
            </button>
          ))}
          <button type="button" onClick={() => pick(at + 1)} aria-label={c.next} className="w-8 h-8 flex items-center justify-center text-clay hover:text-ink"><ChevronRight size={16} strokeWidth={1.8} /></button>
        </div>
      </div>

      {/* What wear does: three gradient panels, a + to read each. */}
      <section aria-labelledby="wear-title" className="mt-14">
        <h3 id="wear-title" className="font-sans text-[12px] uppercase tracking-[0.3em] text-clay mb-5">{c.wearTitle}</h3>
        <ul className="-mx-5 px-5 md:mx-0 md:px-0 flex md:grid md:grid-cols-3 gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {WEAR.map((w, i) => {
            const on = i === wear;
            const bg = `radial-gradient(110% 70% at 20% 15%, ${w.glow} 0%, transparent 60%), linear-gradient(165deg, ${w.base}, #141110)`;
            return (
              <li key={w.n} className="snap-start shrink-0 w-[78%] md:w-auto">
                <div className="relative aspect-[3/4] overflow-hidden text-white" style={{ background: bg }}>
                  <span className="absolute left-5 top-5 font-sans text-[11px] uppercase tracking-[0.3em] text-white/85">{c.impact[i]}</span>
                  <span className={`absolute left-5 bottom-6 font-display italic text-[88px] md:text-[104px] leading-none text-white/95 transition-opacity duration-300 ${on ? "opacity-0" : "opacity-100"}`}>{w.n}</span>
                  {on && (
                    <p className="fade-up absolute inset-x-0 bottom-0 px-5 pt-16 pb-20 pr-16 font-display italic text-[19px] md:text-[21px] leading-snug bg-[linear-gradient(to_top,rgba(14,11,10,0.9),rgba(14,11,10,0.65)_60%,transparent)]">{c.wearLines[i]}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => setWear(on ? -1 : i)}
                    aria-expanded={on}
                    aria-label={wearLabels[i]}
                    className="absolute right-4 bottom-4 w-10 h-10 rounded-full bg-white/90 text-[#2B2622] flex items-center justify-center text-[20px] leading-none transition-transform duration-300 hover:scale-105"
                  >
                    <span aria-hidden="true" className={`transition-transform duration-300 ${on ? "rotate-45" : ""}`}>+</span>
                  </button>
                </div>
                <p className="mt-3 font-display italic text-[17px] md:text-[18px] text-ink">{wearLabels[i]}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 font-display italic text-[18px] md:text-[20px] text-ink">{c.wearIntro}</p>
        <p className="mt-1 font-sans text-[12px] text-clay">{c.wearNote}</p>
      </section>

      {/* Picked for you: four pictured stories. */}
      <section aria-labelledby="picked-title" className="mt-12">
        <h3 id="picked-title" className="font-sans text-[12px] uppercase tracking-[0.3em] text-ink mb-4">{c.picked} <span aria-hidden="true" className="text-clay">›</span></h3>
        <div className="grid grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-2.5 md:gap-3">
          {TILES.map((tile, i) => (
            <button key={tile.img} type="button" onClick={() => pick(tile.ritual, true)} className={`group relative overflow-hidden rounded-[4px] bg-ink/[0.06] text-left ${i === 0 ? "col-span-2 row-span-2 aspect-[4/5] md:aspect-auto" : i === 3 ? "col-span-2 aspect-[2/1]" : "aspect-square"}`}>
              <img src={tile.img} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
              <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(20,16,14,0.6),rgba(20,16,14,0)_55%)]" />
              <span className="absolute left-4 right-4 bottom-4 font-sans text-[12px] md:text-[13px] font-medium uppercase tracking-[0.2em] leading-tight text-white">{c.tiles[i]}</span>
            </button>
          ))}
        </div>
      </section>

      <p className="mt-12 font-display italic text-[20px] md:text-[24px] leading-snug text-ink text-center max-w-[30rem] mx-auto">{c.philosophy}</p>
    </div>
  );
}
