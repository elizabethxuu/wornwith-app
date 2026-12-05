import { useEffect, useRef, useState } from "react";
import { Plus, Play, Pause } from "lucide-react";
import { useLanguage } from "../lib/i18n";

// "Discover Worn With Care": the section right after the opening
// photograph. One wide still life (the wool, where it begins), then three
// editorial pictures in the spirit of a métiers d'art show. Each picture has a
// + that reveals a short line and a way into the right chapter. Loaded with
// the section, so the first visit stays light.

// The wool still dissolves into the spinning close-up, then the spool on the
// workshop floor, and back to the still, so the loop has no seam. The film
// loads only once the picture is near the screen, plays only while it is in
// view, and never plays for anyone who has asked for reduced motion: they
// keep the still.
function WoolFilm({ labels }: { labels: readonly string[] }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | undefined>();
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(false);
  const [reduced] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  // Whether the film should run: on by default, off once paused by hand
  // (and off from the start under reduced motion, until played by hand).
  const wantRef = useRef(!reduced);
  const inView = useRef(false);

  const tryPlay = () => {
    const v = ref.current;
    if (!v) return;
    setSrc("/videos/wool-film.mp4");
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => undefined);
  };

  useEffect(() => {
    const v = ref.current;
    if (!v || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting;
      if (e.isIntersecting && wantRef.current) tryPlay();
      else if (!e.isIntersecting) v.pause();
    }, { rootMargin: "200px 0px", threshold: 0.01 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = ref.current;
    if (!v) return;
    if (playing) { wantRef.current = false; v.pause(); }
    else { wantRef.current = true; tryPlay(); }
  };

  return (
    <>
      <video
        ref={ref}
        src={src}
        muted
        playsInline
        loop
        autoPlay
        preload="none"
        aria-hidden="true"
        onPlaying={() => { setPlaying(true); setShown(true); }}
        onPause={() => setPlaying(false)}
        className={`absolute inset-0 w-full h-full object-cover object-[50%_60%] transition-opacity duration-700 ${shown ? "opacity-100" : "opacity-0"}`}
      />
      {/* Play and pause, as a bare white glyph like a maison's film player. */}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? labels[1] : labels[0]}
        className="absolute right-3 bottom-3 md:right-5 md:bottom-5 z-10 w-11 h-11 flex items-center justify-center text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] hover:opacity-80 transition-opacity"
      >
        {playing ? <Pause size={22} strokeWidth={1.4} /> : <Play size={22} strokeWidth={1.4} />}
      </button>
    </>
  );
}

const go = (chapter: number) => window.dispatchEvent(new CustomEvent("wwc:go", { detail: chapter }));

const COPY = {
  en: {
    title: "Discover Worn With Care",
    sub: "Where the wool begins, the hands that shape it, and the life it goes on to live.",
    wool: { label: "The story", line: "From a Canterbury fleece to your wardrobe: the people and places behind the coat.", cta: "Read its story", to: 7 },
    film: ["Play the film", "Pause the film"],
    tabs: ["How it's worn", "How it's made"],
    rows: [
      {
        caption: "The coat, imagined on the runway.",
        cards: [
          { src: "/images/world/bloom.webp", alt: "A model in the black wool coat with mint fabric flowers on the collar and a petal bonnet, on a palazzo runway", label: "The bloom", line: "Flowers cut from the coat's own offcuts, so nothing goes to waste.", cta: "Its next chapter", to: 6 },
          { src: "/images/world/runway.webp", alt: "A model walking in the black wool coat through a grand stone hall", label: "The walk", line: "Made to move, and to be worn again and again.", cta: "Your wardrobe", to: 9 },
          { src: "/images/world/pearl.webp", alt: "Mother-of-pearl buttons being set by hand on black wool", label: "The details", line: "Small things, done slowly, so it outlasts the season.", cta: "How to care for it", to: 4 },
        ],
      },
      {
        caption: "The making of a flower, from the coat's own offcuts.",
        cards: [
          { src: "/images/world/petal.webp", alt: "Hands shaping a blush silk petal with a warm ball tool", label: "The petal", line: "Each petal curled by hand with a warm iron.", cta: "Who made it", to: 3 },
          { src: "/images/world/atelier.webp", alt: "A tailor's hands stitching the collar of the black wool coat", label: "The atelier", line: "Cut and sewn by hand in Porto, Portugal.", cta: "Who made it", to: 3 },
          { src: "/images/world/offcuts.webp", alt: "Petals cut from black wool offcuts and silk, sorted into wooden trays beside petal presses", label: "The offcuts", line: "Leftover wool, cut into flowers instead of thrown away.", cta: "Its footprint", to: 5 },
        ],
      },
    ],
    open: "Show details",
    close: "Hide details",
    note: "Pictures imagined for this prototype.",
  },
  fr: {
    title: "Découvrez Worn With Care",
    sub: "Là où naît la laine, les mains qui la façonnent, et la vie qu'elle mène ensuite.",
    wool: { label: "L'histoire", line: "D'une toison de Canterbury à votre garde-robe : les personnes et les lieux derrière le manteau.", cta: "Lire son histoire", to: 7 },
    film: ["Lire le film", "Mettre le film en pause"],
    tabs: ["Comment il se porte", "Comment il est fait"],
    rows: [
      {
        caption: "Le manteau, imaginé sur le défilé.",
        cards: [
          { src: "/images/world/bloom.webp", alt: "Un mannequin dans le manteau en laine noire, fleurs de tissu menthe au col et bonnet de pétales, sur un défilé dans un palais", label: "La floraison", line: "Des fleurs taillées dans les chutes du manteau : rien ne se perd.", cta: "Sa prochaine vie", to: 6 },
          { src: "/images/world/runway.webp", alt: "Un mannequin marchant dans le manteau en laine noire dans une grande salle en pierre", label: "La marche", line: "Fait pour bouger, et pour être porté encore et encore.", cta: "Votre garde-robe", to: 9 },
          { src: "/images/world/pearl.webp", alt: "Des boutons en nacre posés à la main sur de la laine noire", label: "Les détails", line: "Les petites choses, faites lentement, pour durer au-delà d'une saison.", cta: "En prendre soin", to: 4 },
        ],
      },
      {
        caption: "La fabrication d'une fleur, à partir des chutes du manteau.",
        cards: [
          { src: "/images/world/petal.webp", alt: "Des mains façonnant un pétale de soie rose poudré avec un outil boule chauffé", label: "Le pétale", line: "Chaque pétale bombé à la main avec un fer chaud.", cta: "Qui l'a fait", to: 3 },
          { src: "/images/world/atelier.webp", alt: "Les mains d'un tailleur cousant le col du manteau en laine noire", label: "L'atelier", line: "Coupé et cousu à la main à Porto, au Portugal.", cta: "Qui l'a fait", to: 3 },
          { src: "/images/world/offcuts.webp", alt: "Des pétales taillés dans des chutes de laine noire et de soie, rangés dans des plateaux en bois près de presses", label: "Les chutes", line: "La laine restante, taillée en fleurs plutôt que jetée.", cta: "Son empreinte", to: 5 },
        ],
      },
    ],
    open: "Voir les détails",
    close: "Masquer les détails",
    note: "Images imaginées pour ce prototype.",
  },
  pt: {
    title: "Descubra a Worn With Care",
    sub: "Onde a lã começa, as mãos que lhe dão forma e a vida que vai viver.",
    wool: { label: "A história", line: "De um velo de Canterbury ao seu guarda-roupa: as pessoas e os lugares por trás do casaco.", cta: "Ler a história", to: 7 },
    film: ["Reproduzir o filme", "Pausar o filme"],
    tabs: ["Como se usa", "Como é feito"],
    rows: [
      {
        caption: "O casaco, imaginado na passerelle.",
        cards: [
          { src: "/images/world/bloom.webp", alt: "Uma modelo com o casaco de lã preta, flores de tecido menta na gola e um gorro de pétalas, numa passerelle num palácio", label: "A flor", line: "Flores cortadas dos retalhos do próprio casaco: nada se perde.", cta: "O próximo capítulo", to: 6 },
          { src: "/images/world/runway.webp", alt: "Uma modelo a caminhar com o casaco de lã preta num grande salão de pedra", label: "O andar", line: "Feito para se mover, e para ser usado vezes sem conta.", cta: "O seu guarda-roupa", to: 9 },
          { src: "/images/world/pearl.webp", alt: "Botões de madrepérola a serem colocados à mão em lã preta", label: "Os detalhes", line: "As pequenas coisas, feitas devagar, para durar além da estação.", cta: "Como cuidar", to: 4 },
        ],
      },
      {
        caption: "A criação de uma flor, a partir dos retalhos do casaco.",
        cards: [
          { src: "/images/world/petal.webp", alt: "Mãos a moldar uma pétala de seda rosa com uma ferramenta de bola aquecida", label: "A pétala", line: "Cada pétala curvada à mão com um ferro quente.", cta: "Quem o fez", to: 3 },
          { src: "/images/world/atelier.webp", alt: "As mãos de um alfaiate a coser a gola do casaco de lã preta", label: "O ateliê", line: "Cortado e cosido à mão no Porto, Portugal.", cta: "Quem o fez", to: 3 },
          { src: "/images/world/offcuts.webp", alt: "Pétalas cortadas de retalhos de lã preta e seda, em tabuleiros de madeira junto a prensas", label: "Os retalhos", line: "A lã que sobra, cortada em flores em vez de deitada fora.", cta: "A pegada", to: 5 },
        ],
      },
    ],
    open: "Ver detalhes",
    close: "Ocultar detalhes",
    note: "Imagens imaginadas para este protótipo.",
  },
} as const;


export default function DiscoverWorld() {
  const { lang, t } = useLanguage();
  const c = COPY[lang];
  const [open, setOpen] = useState<number | null>(null);
  const [tab, setTab] = useState(0);
  const row = c.rows[tab];

  const plus = (i: number, label: string, pos = "bottom-3 right-3") => (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); setOpen(open === i ? null : i); }}
      aria-expanded={open === i}
      aria-label={`${open === i ? c.close : c.open}: ${label}`}
      className={`absolute ${pos} z-10 w-11 h-11 flex items-center justify-center`}
    >
      <span className="w-8 h-8 rounded-full bg-white/85 backdrop-blur-sm text-[#2B2622] flex items-center justify-center shadow-sm transition-transform duration-300" style={{ transform: open === i ? "rotate(45deg)" : "none" }}>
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
      <p className="px-6 mt-3 mx-auto max-w-[30rem] text-center font-display italic text-[17px] md:text-[20px] leading-snug text-ink/80 text-balance">{t("hero_what")}</p>
      <p className="px-6 mt-3 mx-auto max-w-[34rem] text-center font-sans text-[14px] leading-relaxed text-clay text-balance">{c.sub}</p>

      {/* The wool, wide, with its label in a white box like a shop window card. */}
      <div className="relative mt-9 md:mt-12 mx-auto max-w-[1280px] md:px-6">
        <div className="relative overflow-hidden aspect-[4/5] md:aspect-[16/8]">
          <img src="/images/world/wool-sm.webp" srcSet="/images/world/wool-sm.webp 1100w, /images/world/wool.webp 2000w" sizes="(min-width: 768px) 1280px, 90vw" alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-[50%_60%]" />
          <WoolFilm labels={c.film} />
          {open !== 0 && <button
            type="button"
            onClick={(e) => { e.stopPropagation(); go(c.wool.to); }}
            className="absolute left-1/2 -translate-x-1/2 bottom-[9%] z-10 bg-white text-[#2B2622] px-7 py-3.5 min-h-[44px] font-sans text-[12px] uppercase tracking-[0.16em] font-medium hover:bg-[#F4EFEA] transition-colors"
          >
            {c.wool.label}
          </button>}
          {plus(0, c.wool.label, "top-3 right-3 md:top-5 md:right-5")}
          {detail(0, c.wool.line, c.wool.cta, c.wool.to)}
        </div>
      </div>

      {/* Two rows of three, like a show's collection and savoir-faire pages. */}
      <div className="mt-10 md:mt-14 mx-auto max-w-[1280px] md:px-6">
        <div className="flex justify-center mb-6">
        <div role="tablist" aria-label={c.title} className="inline-flex items-center gap-8">
          {c.tabs.map((name, i) => (
            <button
              key={name}
              role="tab"
              type="button"
              aria-selected={tab === i}
              onClick={(e) => { e.stopPropagation(); setTab(i); setOpen(null); }}
              className={`min-h-[44px] font-display italic text-[19px] md:text-[21px] leading-none underline-offset-[8px] decoration-1 transition-colors duration-300 ${tab === i ? "text-ink underline" : "text-clay hover:text-ink"}`}
            >
              {name}
            </button>
          ))}
        </div>
        </div>
        <div key={tab} role="tabpanel" aria-label={c.tabs[tab]} className="fade-up">
        <ul className="flex md:grid md:grid-cols-3 gap-3 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory px-5 md:px-0 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {row.cards.map((card, i) => (
            <li key={card.label} className="snap-center shrink-0 w-[78%] md:w-auto">
              <div className="relative overflow-hidden aspect-[3/4] bg-[#2B2622]">
                <img src={card.src} srcSet={`${card.src.replace(".webp", "-sm.webp")} 600w, ${card.src} 900w`} sizes="(min-width: 768px) 400px, 78vw" alt={card.alt} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
                {plus(i + 1, card.label)}
                {detail(i + 1, card.line, card.cta, card.to)}
              </div>
              <p className="mt-2.5 font-display italic text-[15px] text-ink">{card.label}</p>
            </li>
          ))}
        </ul>
        </div>
        <p className="px-5 md:px-0 mt-3 font-display italic text-[16px] text-ink">{row.caption}</p>
        <p className="px-5 md:px-0 mt-2 font-sans text-[11px] text-clay">{c.note}</p>
      </div>
    </section>
  );
}
