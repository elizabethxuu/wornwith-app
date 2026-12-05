import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "../lib/i18n";

// The coat's four places, one photograph each, as a quiet slider: swipe or
// use the arrows. Imagined pictures, and labelled as such.

const SLIDES = [
  { place: "nz", sm: "/images/chain/nz-wide-sm.webp", lg: "/images/chain/nz-wide.webp" },
  { place: "it", sm: "/images/chain/italy-wide-sm.webp", lg: "/images/chain/italy-wide.webp" },
  { place: "pt", sm: "/images/chain/portugal-wide-sm.webp", lg: "/images/chain/portugal-wide.webp" },
  { place: "fr", sm: "/images/paris-boutique-sm.webp", lg: "/images/paris-boutique.webp" },
];

const COPY = {
  en: {
    note: "Pictures imagined for this prototype", label: "The coat's four places", prev: "Previous place", next: "Next place", go: (n: number) => `Show place ${n}`,
    slides: [
      { name: "Canterbury Plains", line: "where the wool was grown", alt: "A merino sheep grazing in a misty field, mountains far behind" },
      { name: "Biella", line: "where it was spun and woven", alt: "Rows of cream and charcoal yarn cones in an old stone wool mill" },
      { name: "Porto", line: "where it was cut and sewn", alt: "A black wool coat on a dress form in an atelier above Porto's rooftops" },
      { name: "Paris", line: "where its journey reached you", alt: "A Paris boutique at sunset, black mannequins in the wool coat, the Eiffel Tower through an arched window" },
    ],
  },
  fr: {
    note: "Images imaginées pour ce prototype", label: "Les quatre lieux du manteau", prev: "Lieu précédent", next: "Lieu suivant", go: (n: number) => `Afficher le lieu ${n}`,
    slides: [
      { name: "Plaines de Canterbury", line: "là où la laine a poussé", alt: "Un mouton mérinos dans un pré brumeux, des montagnes au loin" },
      { name: "Biella", line: "là où elle a été filée et tissée", alt: "Des cônes de fil crème et anthracite dans une ancienne filature en pierre" },
      { name: "Porto", line: "là où il a été coupé et cousu", alt: "Un manteau en laine noire sur un mannequin, dans un atelier au-dessus des toits de Porto" },
      { name: "Paris", line: "là où son voyage vous a rejoint", alt: "Une boutique parisienne au coucher du soleil, des mannequins noirs et la tour Eiffel par une fenêtre cintrée" },
    ],
  },
  pt: {
    note: "Imagens imaginadas para este protótipo", label: "Os quatro lugares do casaco", prev: "Lugar anterior", next: "Lugar seguinte", go: (n: number) => `Mostrar o lugar ${n}`,
    slides: [
      { name: "Planícies de Canterbury", line: "onde a lã cresceu", alt: "Uma ovelha merino a pastar num campo enevoado, montanhas ao longe" },
      { name: "Biella", line: "onde foi fiada e tecida", alt: "Cones de fio creme e antracite numa antiga fábrica de lã em pedra" },
      { name: "Porto", line: "onde foi cortado e cosido", alt: "Um casaco de lã preta num manequim, num ateliê sobre os telhados do Porto" },
      { name: "Paris", line: "onde a viagem chegou até si", alt: "Uma boutique em Paris ao pôr do sol, manequins pretos e a Torre Eiffel por uma janela em arco" },
    ],
  },
} as const;

export default function ParisBoutique() {
  const { lang } = useLanguage();
  const c = COPY[lang as keyof typeof COPY] ?? COPY.en;
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const n = (i + SLIDES.length) % SLIDES.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  };
  const onScroll = () => {
    const el = track.current;
    if (el) setAt(Math.round(el.scrollLeft / el.clientWidth));
  };
  const s = c.slides[at] ?? c.slides[0];

  return (
    <figure className="-mx-5 md:mx-0 mb-8 md:mb-12" aria-roledescription="carousel" aria-label={c.label}>
      <div className="group relative overflow-hidden md:rounded-[18px] aspect-[16/9] bg-ink/[0.05]">
        <div
          ref={track}
          onScroll={onScroll}
          tabIndex={0}
          aria-label={c.label}
          onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); } }}
          className="absolute inset-0 flex overflow-x-auto snap-x snap-mandatory focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {SLIDES.map((sl, i) => (
            <img
              key={sl.place}
              src={sl.sm}
              srcSet={`${sl.sm} 800w, ${sl.lg} 1360w`}
              sizes="(min-width: 768px) 960px, 100vw"
              alt={c.slides[i].alt}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              aria-hidden={i !== at}
              className="w-full h-full shrink-0 snap-center object-cover"
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(at - 1)}
          aria-label={c.prev}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-white bg-black/25 backdrop-blur-sm transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100"
        >
          <ChevronLeft size={18} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={() => go(at + 1)}
          aria-label={c.next}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-white bg-black/25 backdrop-blur-sm transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100"
        >
          <ChevronRight size={18} strokeWidth={1.5} />
        </button>
        <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
          {SLIDES.map((sl, i) => (
            <button
              key={sl.place}
              type="button"
              onClick={() => go(i)}
              aria-label={c.go(i + 1)}
              aria-current={i === at}
              className="p-1.5"
            >
              <span className={`block h-[3px] rounded-full bg-white transition-all duration-300 ${i === at ? "w-6 opacity-100" : "w-3 opacity-60"}`} />
            </button>
          ))}
        </div>
      </div>
      <figcaption aria-live="polite" className="px-5 md:px-0 mt-2.5 flex items-baseline justify-between gap-3 font-sans text-[12px] text-clay">
        <span><span className="font-display italic text-[15px] text-ink">{s.name}</span> · {s.line}</span>
        <span className="shrink-0 text-right">{c.note}</span>
      </figcaption>
    </figure>
  );
}
