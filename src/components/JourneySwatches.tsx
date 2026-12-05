import { Sprout, Scissors } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import ThreadSpoolIcon from "./ThreadSpoolIcon";
import TrenchCoatIcon from "./TrenchCoatIcon";

// The Journey's opening: a quiet headline, a short paragraph, and the four
// stops as round swatches, like pans in a palette, each tinted the colour of
// what the coat was at that stop (fleece, yarn, cloth, coat) with its emblem
// pressed into the powder. Tapping one opens that stop in the timeline.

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

// Each pan: a top light, the colour of the material, and a darker rim.
const PANS = [
  { from: "#F3ECE1", to: "#D8C8B2", emboss: "rgba(120,96,70,0.28)" }, // fleece
  { from: "#D6AF7C", to: "#A97D4B", emboss: "rgba(255,255,255,0.42)" }, // yarn
  { from: "#4A4440", to: "#1F1C1A", emboss: "rgba(255,255,255,0.26)" }, // cloth
  { from: "#B48F97", to: "#7E5E66", emboss: "rgba(255,255,255,0.40)" }, // coat
];
const ICONS = [
  <Sprout key="0" size={30} strokeWidth={1.1} />,
  <ThreadSpoolIcon key="1" size={28} />,
  <Scissors key="2" size={28} strokeWidth={1.1} />,
  <TrenchCoatIcon key="3" size={32} />,
];
// A fine powder grain, drawn once as an SVG noise texture.
const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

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

      <ul className="mt-10 md:mt-14 grid grid-cols-2 md:grid-cols-4 gap-y-9 gap-x-4 md:gap-x-10 max-w-[56rem] mx-auto">
        {PANS.map((pan, i) => {
          const on = selected === i;
          return (
            <li key={i}>
              <button type="button" onClick={(e) => { e.stopPropagation(); onPick(i); }} aria-pressed={on} aria-label={`${c.open(c.names[i])}, ${c.places[i]}`} className="group flex flex-col items-center w-full">
                <span
                  aria-hidden="true"
                  className="relative w-[104px] h-[104px] md:w-[124px] md:h-[124px] rounded-full transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
                  style={{
                    background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,0.55), rgba(255,255,255,0) 42%), radial-gradient(circle at 50% 50%, ${pan.from}, ${pan.to} 78%)`,
                    boxShadow: `inset 0 -8px 18px rgba(0,0,0,0.20), inset 0 3px 8px rgba(255,255,255,0.35), 0 16px 30px -18px rgba(43,38,34,0.6)${on ? ", 0 0 0 5px rgb(var(--c-paper)), 0 0 0 6px rgb(var(--c-ink) / 0.55)" : ""}`,
                  }}
                >
                  {/* the powder grain */}
                  <span className="absolute inset-0 rounded-full opacity-[0.22] mix-blend-multiply" style={{ backgroundImage: GRAIN, backgroundSize: "120px 120px" }} />
                  {/* the emblem, pressed into the pan */}
                  <span className="absolute inset-0 flex items-center justify-center" style={{ color: pan.emboss, filter: "drop-shadow(0 1px 0 rgba(255,255,255,0.18))" }}>
                    {ICONS[i]}
                  </span>
                </span>
                <span className={`mt-4 font-sans text-[14px] md:text-[16px] ${on ? "text-ink" : "text-ink/80"} underline-offset-[6px] decoration-1 ${on ? "underline" : "group-hover:underline"}`}>{c.names[i]}</span>
                <span className="mt-1 font-display italic text-[13px] md:text-[15px] text-clay">{c.places[i]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
