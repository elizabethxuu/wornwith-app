import type { Book } from "../lib/reading";

// Today's three books, standing on a slim shelf between two arched
// bookends. Each spine carries its title; fiction is wine, non-fiction ink,
// business sage, with a fine gold band like a cloth binding.
const SPINE: Record<Book["kind"], { bg: string; text: string; w: number; h: number }> = {
  fiction: { bg: "#7A2E43", text: "#F6EEE6", w: 34, h: 128 },
  nonfiction: { bg: "#2B2622", text: "#F1E9DF", w: 30, h: 116 },
  business: { bg: "#5E7360", text: "#F3F0E8", w: 36, h: 122 },
};

function Bookend({ flip = false }: { flip?: boolean }) {
  // A quiet arch in travertine: flat base, curved shoulder, thin inner line.
  return (
    <svg width="30" height="104" viewBox="0 0 34 96" preserveAspectRatio="none" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <defs>
        <linearGradient id="be-stone" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#EFE8DE" />
          <stop offset="1" stopColor="#D8CDBE" />
        </linearGradient>
      </defs>
      <path d="M2 96V30C2 14.5 14.5 2 30 2h2v94z" fill="url(#be-stone)" stroke="#C8BBA9" strokeWidth="1" />
      <path d="M8 96V32C8 19 17 9 28 8" fill="none" stroke="#C8BBA9" strokeWidth="0.75" opacity="0.8" />
      <rect x="0" y="92" width="34" height="4" rx="1" fill="#CFC3B3" />
    </svg>
  );
}

export function BookShelf({ books }: { books: Book[] }) {
  return (
    <div aria-hidden="true" className="mb-6 w-fit mx-auto">
      <div className="flex items-end gap-[3px] px-3">
        <Bookend />
        {books.map((b, i) => {
          const s = SPINE[b.kind];
          // The last book leans gently against the right bookend.
          const lean = i === books.length - 1;
          return (
            <div
              key={b.title}
              className="relative flex items-center justify-center rounded-[3px] shadow-[inset_-3px_0_6px_rgba(0,0,0,0.18),inset_2px_0_0_rgba(255,255,255,0.08)]"
              style={{
                width: s.w,
                height: s.h,
                backgroundColor: s.bg,
                transform: lean ? "translateY(-2px) rotate(3deg)" : undefined,
                transformOrigin: "bottom left",
              }}
            >
              <span className="absolute inset-x-0 top-3 h-px" style={{ backgroundColor: "#C9A96E", opacity: 0.85 }} />
              <span className="absolute inset-x-0 top-[15px] h-px" style={{ backgroundColor: "#C9A96E", opacity: 0.5 }} />
              <span className="absolute inset-x-0 bottom-3 h-px" style={{ backgroundColor: "#C9A96E", opacity: 0.85 }} />
              <span
                className="font-display italic text-[11px] leading-none whitespace-nowrap overflow-hidden text-ellipsis"
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", color: s.text, maxHeight: s.h - 40 }}
              >
                {b.title}
              </span>
            </div>
          );
        })}
        {/* room for the lean: the top of the last book rests on the bookend */}
        <div className="w-[3px]" />
        <Bookend flip />
      </div>
      {/* the shelf: a slim oak ledge with a soft shadow beneath */}
      <div className="h-[6px] rounded-[2px]" style={{ background: "linear-gradient(180deg,#CBB59A,#A88E70)", boxShadow: "0 6px 12px -6px rgba(59,52,47,0.45)" }} />
    </div>
  );
}
