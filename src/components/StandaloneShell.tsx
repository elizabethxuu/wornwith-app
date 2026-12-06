import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import { DemoBanner } from "./DemoBanner";

// The frame for pages that sit outside the chapters: scan, add a garment,
// item passports, the brand portal.
export default function StandaloneShell({ right, children }: { right?: ReactNode; children: ReactNode }) {
  const { lang } = useLanguage();
  return (
    <div className="min-h-screen bg-paper text-ink">
      <DemoBanner />
      <header className="sticky top-0 z-20 bg-paper/90 backdrop-blur-md border-b border-line">
        <div className="mx-auto max-w-[1100px] h-14 px-4 flex items-center justify-between gap-3">
          <a href={`/${lang}`} className="flex items-center gap-2 min-h-[44px] text-clay hover:text-ink">
            <ArrowLeft size={16} strokeWidth={1.4} aria-hidden="true" />
            <span className="font-display italic text-[20px] text-ink">wornwith.care</span>
          </a>
          {right && <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-clay text-right">{right}</span>}
        </div>
      </header>
      <main id="main" className="mx-auto max-w-[1100px] px-5 md:px-8 pb-20">{children}</main>
    </div>
  );
}
