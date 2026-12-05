import { useLanguage } from "../lib/i18n";

// Where the coat's journey reached its owner: a Paris boutique at sunset.
// An imagined picture, and labelled as one.
const COPY = {
  en: { line: "where its journey reached you", note: "Picture imagined for this prototype", alt: "A Paris boutique at sunset: a curved stone staircase with a black iron rail, black mannequins in the wool coat, and the Eiffel Tower through an arched window" },
  fr: { line: "là où son voyage vous a rejoint", note: "Image imaginée pour ce prototype", alt: "Une boutique parisienne au coucher du soleil : un escalier de pierre courbe à la rampe de fer noir, des mannequins noirs portant le manteau en laine et la tour Eiffel par une fenêtre cintrée" },
  pt: { line: "onde a viagem chegou até si", note: "Imagem imaginada para este protótipo", alt: "Uma boutique em Paris ao pôr do sol: uma escada curva de pedra com corrimão de ferro preto, manequins pretos com o casaco de lã e a Torre Eiffel por uma janela em arco" },
} as const;

export default function ParisBoutique() {
  const { lang } = useLanguage();
  const c = COPY[lang as keyof typeof COPY] ?? COPY.en;
  return (
    <figure className="-mx-5 md:mx-0 mb-8 md:mb-12">
      <div className="relative overflow-hidden md:rounded-[18px] aspect-[16/9] bg-ink/[0.05]">
        <img
          src="/images/paris-boutique-sm.webp"
          srcSet="/images/paris-boutique-sm.webp 800w, /images/paris-boutique.webp 1360w"
          sizes="(min-width: 768px) 960px, 100vw"
          alt={c.alt}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover paris-drift"
        />
      </div>
      <figcaption className="px-5 md:px-0 mt-2.5 flex items-baseline justify-between gap-3 font-sans text-[11px] text-clay">
        <span><span className="font-display italic text-[15px] text-ink">Paris</span> · {c.line}</span>
        <span className="shrink-0 text-right">{c.note}</span>
      </figcaption>
    </figure>
  );
}
