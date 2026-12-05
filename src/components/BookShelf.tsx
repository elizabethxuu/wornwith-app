import { useState } from "react";
import { bookTag, type Book } from "../lib/reading";

// Today's three books as a row of cloth-coloured panels: one open, the others
// folded into tall spines with the title running up them. Tap a spine to
// open it. Fiction wine, non-fiction ink, business sage, each lit by a soft
// glow so they read like book jackets under a lamp.

const CLOTH: Record<Book["kind"], { base: string; glow: string; glow2: string }> = {
  fiction: { base: "#5E2232", glow: "rgba(214,140,150,0.55)", glow2: "rgba(201,169,110,0.35)" },
  nonfiction: { base: "#221E1B", glow: "rgba(190,170,150,0.35)", glow2: "rgba(120,110,140,0.35)" },
  business: { base: "#33463A", glow: "rgba(169,194,164,0.5)", glow2: "rgba(201,169,110,0.3)" },
};

const COPY = {
  en: { find: "Find the book", open: (t: string) => `Open ${t}` },
  fr: { find: "Trouver le livre", open: (t: string) => `Ouvrir ${t}` },
  pt: { find: "Encontrar o livro", open: (t: string) => `Abrir ${t}` },
} as const;

const jacket = (k: Book["kind"]) => {
  const c = CLOTH[k];
  return `radial-gradient(120% 80% at 15% 20%, ${c.glow} 0%, transparent 55%), radial-gradient(90% 70% at 90% 85%, ${c.glow2} 0%, transparent 60%), linear-gradient(160deg, ${c.base}, #141110)`;
};

export function BookShelf({ books, lang }: { books: Book[]; lang: string }) {
  const [open, setOpen] = useState(0);
  const c = COPY[lang as keyof typeof COPY] ?? COPY.en;

  return (
    <div className="flex gap-2 h-[340px]">
      {books.map((b, i) => {
        const on = i === open;
        return (
          <div
            key={b.title}
            className={`relative overflow-hidden rounded-[18px] text-white transition-[flex-grow,flex-basis] duration-500 ease-out ${on ? "grow basis-0" : "grow-0 basis-[56px] shrink-0"}`}
            style={{ background: jacket(b.kind) }}
          >
            {on ? (
              <div key="open" className="fade-up absolute inset-0 flex flex-col p-5">
                <p className="font-sans text-[12px] leading-snug text-white/85 max-w-[15rem]">{bookTag(b, lang)}</p>
                <div className="mt-auto">
                  <h4 className="font-display italic text-[28px] leading-[1.08]">{b.title}</h4>
                  <p className="mt-1.5 font-sans text-[13px] text-white/90">{b.author}</p>
                  <a
                    href={`https://bookshop.org/search?keywords=${encodeURIComponent(`${b.title} ${b.author}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block rounded-full bg-white text-[#2B2622] font-sans text-[13px] px-4 py-2 transition-opacity hover:opacity-90"
                  >
                    {c.find} ↗
                  </a>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={c.open(b.title)}
                className="absolute inset-0 flex flex-col items-center justify-end pb-5 transition-opacity hover:opacity-90"
              >
                <span
                  className="font-display italic text-[16px] leading-none whitespace-nowrap overflow-hidden text-ellipsis max-h-[290px]"
                  style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                >
                  {b.title}
                </span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
