import type { Book } from "../lib/reading";

// Today's three books between two black lacquer bookends, on a fine ink
// ledge. Spines are cloth-bound: fiction wine, non-fiction ink, business
// sage, each with a gold rule top and bottom and the title in italic.
const SPINE: Record<Book["kind"], { bg: string; text: string; w: number; h: number }> = {
  fiction: { bg: "#7A2E43", text: "#F6EEE6", w: 34, h: 128 },
  nonfiction: { bg: "#2B2622", text: "#EFE6DA", w: 30, h: 116 },
  business: { bg: "#4F6652", text: "#F1EEE6", w: 36, h: 122 },
};
const GOLD = "#C9A96E";

function Bookend({ flip = false }: { flip?: boolean }) {
  // A sculpted arch in black lacquer: flat where it meets the books, a long
  // sweeping curve on the outside, and a gold hairline tracing the curve.
  return (
    <svg width="36" height="104" viewBox="0 0 36 104" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <defs>
        <linearGradient id="be-lacquer" x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0" stopColor="#0F0D0C" />
          <stop offset="0.7" stopColor="#3B332E" />
          <stop offset="1" stopColor="#1A1614" />
        </linearGradient>
      </defs>
      <path d="M36 104V4C20 4 2 34 0 104z" fill="url(#be-lacquer)" />
      <path d="M33 101V9C21 12 7 38 5 101" fill="none" stroke="#C9A96E" strokeWidth="0.8" opacity="0.85" />
    </svg>
  );
}

export function BookShelf({ books }: { books: Book[] }) {
  return (
    <div aria-hidden="true" className="mb-7 w-fit mx-auto">
      <div className="flex items-end gap-[3px] px-1">
        <Bookend />
        {books.map((b, i) => {
          const s = SPINE[b.kind];
          // The last book leans on the right bookend.
          const lean = i === books.length - 1;
          return (
            <div
              key={b.title}
              className="relative flex items-center justify-center rounded-[2px] overflow-hidden"
              style={{
                width: s.w,
                height: s.h,
                backgroundColor: s.bg,
                // cloth: a soft rounded spine catching light on one side
                backgroundImage: "linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.10) 28%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.22) 100%)",
                transform: lean ? "translateY(-2px) rotate(3deg)" : undefined,
                transformOrigin: "bottom left",
              }}
            >
              <span className="absolute inset-x-0 top-3 h-px" style={{ backgroundColor: GOLD }} />
              <span className="absolute inset-x-0 top-[15px] h-px opacity-50" style={{ backgroundColor: GOLD }} />
              <span className="absolute inset-x-0 bottom-[15px] h-px opacity-50" style={{ backgroundColor: GOLD }} />
              <span className="absolute inset-x-0 bottom-3 h-px" style={{ backgroundColor: GOLD }} />
              <span
                className="font-display italic text-[11px] leading-none whitespace-nowrap overflow-hidden text-ellipsis tracking-[0.02em]"
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", color: s.text, maxHeight: s.h - 44 }}
              >
                {b.title}
              </span>
            </div>
          );
        })}
        <div className="w-[3px]" />
        <Bookend flip />
      </div>
      {/* the ledge: a fine ink line with a long, soft shadow */}
      <div className="h-[2px] -mx-3 bg-ink" style={{ boxShadow: "0 10px 18px -8px rgba(43,38,34,0.45)" }} />
    </div>
  );
}
