import { useState } from "react";
import { Plus } from "lucide-react";
import { useLanguage } from "../lib/i18n";

// "Discover the world of Worn With Care": the section right after the opening
// photograph. One wide still life (the wool, where it begins), then three
// editorial pictures in the spirit of a métiers d'art show. Each picture has a
// + that reveals a short line and a way into the right chapter. Loaded with
// the section, so the first visit stays light.

const go = (chapter: number) => window.dispatchEvent(new CustomEvent("wwc:go", { detail: chapter }));

const COPY = {
  en: {
    title: "Discover the world of Worn With Care",
    sub: "Where the wool begins, the hands that shape it, and the life it goes on to live.",
    wool: { label: "The wool", line: "70% recycled wool, first grown on the Canterbury Plains.", cta: "Its journey", to: 2 },
    cards: [
      { alt: "A model in the black wool coat, collar up, in warm stage light", label: "The coat", line: "A funnel neck made to be worn for eight to ten years.", cta: "Passport details", to: 3 },
      { alt: "A tailor's hands stitching the collar of the black wool coat", label: "The atelier", line: "Cut and sewn by hand in Porto, Portugal.", cta: "Who made it", to: 3 },
      { alt: "A model walking in the black wool coat through a grand stone hall", label: "The walk", line: "Made to move, and to be worn again and again.", cta: "Your wardrobe", to: 9 },
    ],
    open: "Show details",
    close: "Hide details",
    note: "Pictures imagined for this prototype.",
  },
  fr: {
    title: "Découvrez l'univers de Worn With Care",
    sub: "Là où naît la laine, les mains qui la façonnent, et la vie qu'elle mène ensuite.",
    wool: { label: "La laine", line: "70 % de laine recyclée, née dans les plaines de Canterbury.", cta: "Son parcours", to: 2 },
    cards: [
      { alt: "Un mannequin dans le manteau en laine noire, col relevé, sous une lumière chaude", label: "Le manteau", line: "Un col cheminée fait pour être porté huit à dix ans.", cta: "Le passeport", to: 3 },
      { alt: "Les mains d'un tailleur cousant le col du manteau en laine noire", label: "L'atelier", line: "Coupé et cousu à la main à Porto, au Portugal.", cta: "Qui l'a fait", to: 3 },
      { alt: "Un mannequin marchant dans le manteau en laine noire dans une grande salle en pierre", label: "La marche", line: "Fait pour bouger, et pour être porté encore et encore.", cta: "Votre garde-robe", to: 9 },
    ],
    open: "Voir les détails",
    close: "Masquer les détails",
    note: "Images imaginées pour ce prototype.",
  },
  pt: {
    title: "Descubra o mundo da Worn With Care",
    sub: "Onde a lã começa, as mãos que lhe dão forma e a vida que vai viver.",
    wool: { label: "A lã", line: "70% de lã reciclada, nascida nas planícies de Canterbury.", cta: "O percurso", to: 2 },
    cards: [
      { alt: "Uma modelo com o casaco de lã preta, gola levantada, sob luz quente", label: "O casaco", line: "Uma gola alta feita para ser usada oito a dez anos.", cta: "O passaporte", to: 3 },
      { alt: "As mãos de um alfaiate a coser a gola do casaco de lã preta", label: "O ateliê", line: "Cortado e cosido à mão no Porto, Portugal.", cta: "Quem o fez", to: 3 },
      { alt: "Uma modelo a caminhar com o casaco de lã preta num grande salão de pedra", label: "O andar", line: "Feito para se mover, e para ser usado vezes sem conta.", cta: "O seu guarda-roupa", to: 9 },
    ],
    open: "Ver detalhes",
    close: "Ocultar detalhes",
    note: "Imagens imaginadas para este protótipo.",
  },
} as const;

const CARD_SRC = ["/images/world/portrait.webp", "/images/world/atelier.webp", "/images/world/runway.webp"];

export default function DiscoverWorld() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [open, setOpen] = useState<number | null>(null);

  const plus = (i: number, label: string) => (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); setOpen(open === i ? null : i); }}
      aria-expanded={open === i}
      aria-label={`${open === i ? c.close : c.open}: ${label}`}
      className="absolute bottom-3 right-3 z-10 w-11 h-11 flex items-center justify-center"
    >
      <span className="w-8 h-8 rounded-full bg-white/85 backdrop-blur-sm text-ink flex items-center justify-center shadow-sm transition-transform duration-300" style={{ transform: open === i ? "rotate(45deg)" : "none" }}>
        <Plus size={16} strokeWidth={1.5} />
      </span>
    </button>
  );

  const detail = (i: number, line: string, cta: string, to: number) =>
    open === i && (
      <div className="absolute inset-x-0 bottom-0 z-[5] px-4 pt-10 pb-4 pr-16 fade-up" style={{ background: "linear-gradient(180deg, transparent, rgba(20,16,12,0.72))" }}>
        <p className="font-display italic text-[17px] leading-snug text-white">{line}</p>
        <button type="button" onClick={(e) => { e.stopPropagation(); go(to); }} className="mt-2 font-sans text-[11px] uppercase tracking-[0.16em] text-white underline underline-offset-4 decoration-white/50 min-h-[32px]">
          {cta} →
        </button>
      </div>
    );

  return (
    <section aria-labelledby="world-title" className="bg-paper pt-14 md:pt-20 pb-6">
      <h2 id="world-title" className="px-6 text-center font-display italic text-[clamp(1.9rem,6vw,3.2rem)] leading-tight text-ink">{c.title}</h2>
      <p className="px-6 mt-3 mx-auto max-w-[34rem] text-center font-sans text-[14px] leading-relaxed text-clay">{c.sub}</p>

      {/* The wool, wide, with its label in a white box like a shop window card. */}
      <div className="relative mt-9 md:mt-12 mx-auto max-w-[1280px] md:px-6">
        <div className="relative overflow-hidden aspect-[4/5] md:aspect-[16/8]">
          <img src="/images/world/wool-sm.webp" srcSet="/images/world/wool-sm.webp 1100w, /images/world/wool.webp 2000w" sizes="(min-width: 768px) 1280px, 100vw" alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-[50%_60%]" />
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); go(c.wool.to); }}
            className="absolute left-1/2 -translate-x-1/2 bottom-[9%] z-10 bg-white text-ink px-7 py-3.5 min-h-[44px] font-sans text-[12px] uppercase tracking-[0.16em] font-medium hover:bg-cream transition-colors"
          >
            {c.wool.label}
          </button>
          {plus(0, c.wool.label)}
          {detail(0, c.wool.line, c.wool.cta, c.wool.to)}
        </div>
      </div>

      {/* Three pictures from the show, side by side on wide screens, a swipeable row on phones. */}
      <div className="mt-3 md:mt-6 mx-auto max-w-[1280px] md:px-6">
        <ul className="flex md:grid md:grid-cols-3 gap-3 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory px-5 md:px-0 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {c.cards.map((card, i) => (
            <li key={card.label} className="snap-center shrink-0 w-[78%] md:w-auto">
              <div className="relative overflow-hidden aspect-[3/4] bg-[#2B2622]">
                <img src={CARD_SRC[i]} alt={card.alt} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
                {plus(i + 1, card.label)}
                {detail(i + 1, card.line, card.cta, card.to)}
              </div>
              <p className="mt-2.5 font-display italic text-[15px] text-ink">{card.label}</p>
            </li>
          ))}
        </ul>
        <p className="px-5 md:px-0 mt-4 font-sans text-[11px] text-clay">{c.note}</p>
      </div>
    </section>
  );
}
