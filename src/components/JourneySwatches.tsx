import { useLanguage } from "../lib/i18n";

// The Journey: a quiet headline, a short paragraph, and the four stops as
// flat round photographs (fleece, yarn, cloth, coat). Tapping one shows
// that stop beneath.

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: {
    eyebrow: "Product lifecycle",
    title: ["Every coat begins", "as a handful of wool"],
    body: "Fleece from the Canterbury Plains, yarn spun in Biella, cloth cut and sewn in Porto, and a coat worn in Paris. Four places, four colours, one coat that carries them all.",
    names: ["The fleece", "The yarn", "The cloth", "The coat"],
    places: ["Canterbury Plains", "Biella", "Porto", "Paris"],
    open: (n: string) => `Open ${n}`,
  },
  fr: {
    eyebrow: "Cycle de vie",
    title: ["Chaque manteau commence", "par une poignée de laine"],
    body: "Une toison des plaines de Canterbury, un fil filé à Biella, une étoffe coupée et cousue à Porto, et un manteau porté à Paris. Quatre lieux, quatre couleurs, un manteau qui les porte tous.",
    names: ["La toison", "Le fil", "L'étoffe", "Le manteau"],
    places: ["Plaines de Canterbury", "Biella", "Porto", "Paris"],
    open: (n: string) => `Ouvrir ${n}`,
  },
  pt: {
    eyebrow: "Ciclo de vida",
    title: ["Todo o casaco começa", "com um punhado de lã"],
    body: "Velo das planícies de Canterbury, fio fiado em Biella, tecido cortado e cosido no Porto, e um casaco usado em Paris. Quatro lugares, quatro cores, um casaco que os leva a todos.",
    names: ["O velo", "O fio", "O tecido", "O casaco"],
    places: ["Planícies de Canterbury", "Biella", "Porto", "Paris"],
    open: (n: string) => `Abrir ${n}`,
  },
} as const;

// Each stop as a flat, round photograph of what the coat was there.
const IMAGES = ["/images/journey/fleece.webp", "/images/journey/yarn.webp", "/images/journey/cloth.webp", "/images/journey/coat.webp"];

export default function JourneySwatches({ selected, onPick }: { selected: number; onPick: (i: number) => void }) {
  const { lang } = useLanguage();
  const c = COPY[lang as Lang] ?? COPY.en;
  return (
    <section aria-labelledby="journey-intro-title" className="text-center px-2 pt-4 pb-10 md:pt-8 md:pb-16">
      <p className="font-sans text-[10px] md:text-[11px] uppercase tracking-[0.26em] text-clay">{c.eyebrow}</p>
      <h2 id="journey-intro-title" className="mt-4 font-display uppercase tracking-[0.08em] leading-[1.08] text-ink text-[clamp(1.55rem,5vw,3rem)]">
        {c.title[0]}<br />{c.title[1]}
      </h2>
      <p className="mt-5 mx-auto max-w-[40rem] font-sans text-[14px] md:text-[16px] leading-relaxed text-clay text-balance">{c.body}</p>

      <ul className="mt-10 md:mt-14 grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-4 md:gap-x-10 max-w-[56rem] mx-auto">
        {IMAGES.map((src, i) => {
          const on = selected === i;
          return (
            <li key={i}>
              <button type="button" onClick={(e) => { e.stopPropagation(); onPick(i); }} aria-pressed={on} aria-label={`${c.open(c.names[i])}, ${c.places[i]}`} className="group flex flex-col items-center w-full">
                <span aria-hidden="true" className="block w-[104px] h-[104px] md:w-[120px] md:h-[120px] rounded-full overflow-hidden bg-ink/[0.05]">
                  <img src={src} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
                </span>
                <span className={`mt-5 font-sans text-[14px] md:text-[16px] text-ink underline-offset-[6px] decoration-1 ${on ? "underline" : "group-hover:underline"}`}>{c.names[i]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
