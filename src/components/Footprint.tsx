import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import { IMPACT } from "../lib/passportRecord";

// A quiet interlude before the product details: the coat's footprint, one
// number under a slow alpine stream.
// Figures are the passport's illustrative estimates, and labelled as such.

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: {
    eyebrow: "CO₂ footprint",
    film: ["Play the stream", "Pause the stream"],
    title: "One coat, measured",
    intro: "The carbon of making, packing and shipping this coat, shared before you read a single detail.",
    gwp: "Global warming potential",
    unit: "kg CO₂e",
    facts: (pct: number, water: string) => [`${pct}% below a typical wool coat`, "70% recycled wool", `${water} L of water saved`],
    note: "Illustrative estimates for this prototype.",
  },
  fr: {
    eyebrow: "Empreinte CO₂",
    film: ["Lire la vidéo du ruisseau", "Mettre en pause la vidéo du ruisseau"],
    title: "Un manteau, mesuré",
    intro: "Le carbone de la fabrication, de l'emballage et du transport de ce manteau, partagé avant le moindre détail.",
    gwp: "Potentiel de réchauffement global",
    unit: "kg CO₂e",
    facts: (pct: number, water: string) => [`${pct} % de moins qu'un manteau en laine type`, "70 % de laine recyclée", `${water} L d'eau économisés`],
    note: "Estimations indicatives pour ce prototype.",
  },
  pt: {
    eyebrow: "Pegada de CO₂",
    film: ["Reproduzir o vídeo do ribeiro", "Pausar o vídeo do ribeiro"],
    title: "Um casaco, medido",
    intro: "O carbono de fazer, embalar e enviar este casaco, partilhado antes de qualquer detalhe.",
    gwp: "Potencial de aquecimento global",
    unit: "kg CO₂e",
    facts: (pct: number, water: string) => [`${pct}% abaixo de um casaco de lã típico`, "70% de lã reciclada", `${water} L de água poupados`],
    note: "Estimativas ilustrativas para este protótipo.",
  },
} as const;

const LOCALE = { en: "en-US", fr: "fr-FR", pt: "pt-PT" } as const;

export default function Footprint() {
  const { lang } = useLanguage();
  const l = (lang as Lang) in COPY ? (lang as Lang) : "en";
  const c = COPY[l];
  const kg = (IMPACT.co2CategoryAverageKg - IMPACT.co2SavedKg).toLocaleString(LOCALE[l], { maximumFractionDigits: 1 });
  const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const water = IMPACT.waterSavedLitres.toLocaleString(LOCALE[l]);
  // Load the stream only as it nears the screen; on data-saver or slow
  // connections keep just the still.
  const vid = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  const toggle = () => { const v = vid.current; if (!v) return; if (v.paused) { if (!v.src) setNear(true); v.play().catch(() => undefined); } else v.pause(); };
  const conn = typeof navigator !== "undefined" ? (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection : undefined;
  const lite = !!conn && (conn.saveData === true || /2g/.test(conn.effectiveType ?? ""));
  useEffect(() => {
    const v = vid.current;
    if (!v || typeof IntersectionObserver === "undefined") { setNear(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "300px 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="footprint-title" className="bg-paper px-5 pt-20 pb-16 md:pt-28 md:pb-24 text-center">
      <p className="font-sans text-[12px] uppercase tracking-[0.3em] sage-ink">{c.eyebrow}</p>
      <h2 id="footprint-title" className="mt-4 font-display text-[36px] md:text-[52px] leading-[1.05] text-ink">{c.title}</h2>
      <p className="mt-4 mx-auto max-w-[30rem] font-display italic text-[17px] md:text-[20px] leading-snug text-ink/75">{c.intro}</p>

      {/* An alpine stream, looping quietly; still for reduced motion. */}
      <div className="relative mx-auto mt-10 md:mt-12 max-w-[880px] aspect-[16/9] overflow-hidden rounded-[4px] bg-ink/[0.06]">
        <video
          ref={vid}
          src={near && !lite ? "/videos/footprint-stream.mp4" : undefined}
          poster={near ? "/videos/footprint-stream-poster.webp" : undefined}
          autoPlay={!still && !lite}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="absolute inset-0 w-full h-full object-cover"
        />
        {!lite && (
          <button type="button" onClick={toggle} aria-label={playing ? c.film[1] : c.film[0]} className="absolute right-3 bottom-3 md:right-5 md:bottom-5 z-10 w-11 h-11 flex items-center justify-center text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] hover:opacity-80 transition-opacity">
            {playing ? <Pause size={22} strokeWidth={1.4} /> : <Play size={22} strokeWidth={1.4} />}
          </button>
        )}
      </div>

      <p className="mt-8 font-sans text-[12px] md:text-[13px] uppercase tracking-[0.24em] text-ink">{c.gwp}</p>
      <p className="mt-2 font-display text-[84px] md:text-[112px] leading-none text-ink">{kg}</p>
      <p className="mt-2 font-sans text-[15px] md:text-[17px] text-ink/80">{c.unit}</p>

      <ul className="mt-10 mx-auto max-w-[760px] flex flex-wrap justify-center gap-x-10 gap-y-3">
        {c.facts(IMPACT.co2VsCategoryPercent, water).map((f) => (
          <li key={f} className="font-display italic text-[17px] md:text-[19px] text-ink">{f}</li>
        ))}
      </ul>
      <p className="mt-4 font-sans text-[12px] text-clay">{c.note}</p>
    </section>
  );
}
