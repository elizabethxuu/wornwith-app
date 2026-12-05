import { useState } from "react";
import { useLanguage } from "../lib/i18n";

// "What happens next" as one quiet question over a photograph: pick a path,
// the picture changes with it, and one button takes you there. Loaded with
// the chapter, so its copy lives here rather than in the main dictionary.

export type NextOption = { title: string; sub: string; href?: string; searchTerm?: string };

const IMAGES = ["/images/next/resell.webp", "/images/next/thrift.webp", "/images/next/repair.webp", "/images/next/recycle.webp"];

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: {
    ask: "I'd like this coat to…",
    picks: ["find a new owner", "help someone nearby", "be mended", "become new wool"],
    go: ["Open Vestiaire Collective", "Find a donation spot", "Find a tailor nearby", "Return it to COS"],
  },
  fr: {
    ask: "J'aimerais que ce manteau…",
    picks: ["trouve un nouveau propriétaire", "aide quelqu'un près de chez moi", "soit réparé", "redevienne de la laine"],
    go: ["Ouvrir Vestiaire Collective", "Trouver un point de don", "Trouver un tailleur", "Le rapporter chez COS"],
  },
  pt: {
    ask: "Gostaria que este casaco…",
    picks: ["encontrasse um novo dono", "ajudasse alguém por perto", "fosse consertado", "voltasse a ser lã"],
    go: ["Abrir a Vestiaire Collective", "Encontrar um ponto de doação", "Encontrar um costureiro", "Devolver à COS"],
  },
} as const;

export default function NextChooser({ options, onLocation, note }: { options: NextOption[]; onLocation: (term: string) => void; note: string }) {
  const { lang } = useLanguage();
  const c = COPY[lang as Lang] ?? COPY.en;
  const [sel, setSel] = useState(0);
  const o = options[sel];

  const go = () => {
    if (o.searchTerm) onLocation(o.searchTerm);
    else if (o.href) window.open(o.href, "_blank", "noopener,noreferrer");
  };

  return (
    <section aria-labelledby="next-ask" className="relative overflow-hidden rounded-[22px] min-h-[560px] md:min-h-[520px] flex items-end md:items-center md:justify-start p-3 md:p-10 bg-[#2B2622]">
      {IMAGES.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover object-[72%_50%] md:object-center transition-[opacity,transform] duration-[1200ms] ease-out ${i === sel ? "opacity-100 scale-100" : "opacity-0 scale-[1.03]"}`}
        />
      ))}
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(20,16,14,0.55),rgba(20,16,14,0.05)_60%)] md:bg-[linear-gradient(to_right,rgba(20,16,14,0.45),rgba(20,16,14,0)_65%)]" />

      <div className="relative w-full md:w-[440px] rounded-[16px] px-5 py-7 md:px-9 md:py-10 text-center text-white backdrop-blur-md" style={{ background: "rgba(74,64,56,0.62)" }}>
        <p className="font-sans text-[13px] tracking-[0.08em] opacity-90">{sel + 1}/{options.length}</p>
        <h3 id="next-ask" className="mt-2 font-display text-[26px] md:text-[32px] leading-[1.15]">{c.ask}</h3>

        <div role="radiogroup" aria-labelledby="next-ask" className="mt-6 flex flex-wrap justify-center gap-2">
          {options.map((opt, i) => (
            <button
              key={opt.title}
              type="button"
              role="radio"
              aria-checked={i === sel}
              onClick={() => setSel(i)}
              className={`rounded-[6px] px-3.5 py-2 font-sans text-[13px] md:text-[14px] transition-colors ${i === sel ? "bg-white text-[#2B2622]" : "bg-white/[0.16] text-white hover:bg-white/[0.26]"}`}
            >
              {c.picks[i]}
            </button>
          ))}
        </div>

        <p className="mt-5 font-sans text-[13px] opacity-90">{opt(o)}</p>

        <button
          type="button"
          onClick={go}
          className="mt-6 w-full rounded-[6px] bg-white text-[#2B2622] font-sans text-[14px] md:text-[15px] py-3.5 transition-opacity hover:opacity-90"
        >
          {c.go[sel]}{o.href ? " ↗" : ""}
        </button>
        {o.searchTerm && <p className="mt-3 font-sans text-[12px] leading-snug opacity-80">{note}</p>}
      </div>
    </section>
  );
}

const opt = (o: NextOption) => `${o.title} · ${o.sub}`;
