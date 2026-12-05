import { useState } from "react";
import { useLanguage } from "../lib/i18n";

// "What happens next" as one quiet question over a photograph: pick a path,
// the picture changes with it, and one button takes you there. Loaded with
// the chapter, so its copy lives here rather than in the main dictionary.

export type NextOption = { title: string; sub: string; href?: string; searchTerm?: string };

const IMAGES = ["/images/next/resell.webp", "/images/next/gift.webp", "/images/next/thrift.webp", "/images/next/repair.webp", "/images/next/recycle.webp"];

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: {
    gift: { title: "Gift", sub: "Pass it to someone you love", subject: "A coat for you", body: "I'd love for you to have my black wool coat. Its whole story travels with it:" },
    ask: "I'd like this coat to…",
    picks: ["find a new owner", "be a gift", "help someone nearby", "be mended", "become new wool"],
    go: ["Open Vestiaire Collective", "Write a gift note", "Find a donation spot", "Find a tailor nearby", "Return it to COS"],
  },
  fr: {
    gift: { title: "Offrir", sub: "Le transmettre à quelqu'un que vous aimez", subject: "Un manteau pour toi", body: "J'aimerais que tu aies mon manteau en laine noire. Toute son histoire voyage avec lui :" },
    ask: "J'aimerais que ce manteau…",
    picks: ["trouve un nouveau propriétaire", "soit offert", "aide quelqu'un près de chez moi", "soit réparé", "redevienne de la laine"],
    go: ["Ouvrir Vestiaire Collective", "Écrire un mot", "Trouver un point de don", "Trouver un tailleur", "Le rapporter chez COS"],
  },
  pt: {
    gift: { title: "Presentear", sub: "Passá-lo a alguém que ama", subject: "Um casaco para ti", body: "Gostava que ficasses com o meu casaco de lã preta. Toda a sua história vai com ele:" },
    ask: "Gostaria que este casaco…",
    picks: ["encontrasse um novo dono", "fosse um presente", "ajudasse alguém por perto", "fosse consertado", "voltasse a ser lã"],
    go: ["Abrir a Vestiaire Collective", "Escrever uma nota", "Encontrar um ponto de doação", "Encontrar um costureiro", "Devolver à COS"],
  },
} as const;

export default function NextChooser({ options: given, onLocation, note }: { options: NextOption[]; onLocation: (term: string) => void; note: string }) {
  const { lang } = useLanguage();
  const c = COPY[lang as Lang] ?? COPY.en;
  // A gift opens a short note in the person's own mail app, with the passport link.
  const passport = typeof window !== "undefined" ? window.location.origin : "https://wornwith.care";
  const gift: NextOption = { title: c.gift.title, sub: c.gift.sub, href: `mailto:?subject=${encodeURIComponent(c.gift.subject)}&body=${encodeURIComponent(`${c.gift.body} ${passport}`)}` };
  const options = [given[0], gift, ...given.slice(1)];
  const [sel, setSel] = useState(0);
  const o = options[sel];

  const go = () => {
    if (o.searchTerm) onLocation(o.searchTerm);
    else if (o.href?.startsWith("mailto:")) window.location.href = o.href;
    else if (o.href) window.open(o.href, "_blank", "noopener,noreferrer");
  };

  return (
    <section aria-labelledby="next-ask" className="relative overflow-hidden rounded-[22px] min-h-[600px] md:min-h-[640px] flex items-end md:items-center md:justify-start p-3 md:p-14 bg-[#2B2622]">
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

      <div className="relative w-full md:w-[460px] rounded-[16px] px-5 py-7 md:px-10 md:py-12 text-center text-white backdrop-blur-md" style={{ background: "rgba(74,64,56,0.62)" }}>
        <p className="font-sans text-[13px] tracking-[0.08em] opacity-90">{sel + 1}/{options.length}</p>
        <h3 id="next-ask" className="mt-2 font-display text-[28px] md:text-[40px] leading-[1.15]">{c.ask}</h3>

        <div role="radiogroup" aria-labelledby="next-ask" className="mt-6 flex flex-wrap justify-center gap-2">
          {options.map((opt, i) => (
            <button
              key={opt.title}
              type="button"
              role="radio"
              aria-checked={i === sel}
              onClick={() => setSel(i)}
              className={`rounded-full px-4 py-2 md:px-4 md:py-2.5 font-sans text-[13px] md:text-[15px] transition-colors ${i === sel ? "bg-white text-[#2B2622]" : "bg-white/[0.16] text-white hover:bg-white/[0.26]"}`}
            >
              {c.picks[i]}
            </button>
          ))}
        </div>

        <p className="mt-5 font-sans text-[13px] md:text-[14px] opacity-90">{opt(o)}</p>

        <button
          type="button"
          onClick={go}
          className="mt-6 w-full min-h-[44px] rounded-full bg-white text-[#2B2622] font-sans text-[11px] md:text-[12px] font-medium uppercase tracking-[0.12em] py-3.5 md:py-4 transition-opacity hover:opacity-90"
        >
          {c.go[sel]}{o.href && !o.href.startsWith("mailto:") ? " ↗" : ""}
        </button>
        {o.searchTerm && <p className="mt-3 font-sans text-[12px] leading-snug opacity-80">{note}</p>}
      </div>
    </section>
  );
}

const opt = (o: NextOption) => `${o.title} · ${o.sub}`;
