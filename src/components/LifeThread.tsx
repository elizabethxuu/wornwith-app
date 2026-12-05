import { useState } from "react";
import { useLanguage } from "../lib/i18n";
import { IMPACT } from "../lib/passportRecord";
import { GARMENT } from "../lib/garment";
import { loadOwnershipRecord } from "../lib/persistence";

// "One coat, many lives", laid out like a floating review panel: a status
// chip, a title, small meta chips and a segmented slider that
// spreads the footprint across lifetime wears.

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: {
    status: "In circulation",
    title: "One coat, many lives",
    wears: "wears", saved: "saved",
    slider: "Wears over its whole life",
    perWear: "kg CO₂e per wear",
    lighter: (x: number) => (x > 1.05 ? `${x.toFixed(x < 10 ? 1 : 0)}× lighter than today` : "Every wear makes each one lighter"),
    note: "Estimate: the coat's 8.5 kg footprint shared across every wear.",
  },
  fr: {
    status: "En circulation",
    title: "Un manteau, plusieurs vies",
    wears: "ports", saved: "économisés",
    slider: "Ports sur toute sa vie",
    perWear: "kg CO₂e par port",
    lighter: (x: number) => (x > 1.05 ? `${x.toFixed(x < 10 ? 1 : 0).replace(".", ",")}× plus léger qu'aujourd'hui` : "Chaque port allège tous les autres"),
    note: "Estimation : l'empreinte de 8,5 kg du manteau répartie sur chaque port.",
  },
  pt: {
    status: "Em circulação",
    title: "Um casaco, muitas vidas",
    wears: "usos", saved: "poupados",
    slider: "Usos ao longo de toda a vida",
    perWear: "kg CO₂e por uso",
    lighter: (x: number) => (x > 1.05 ? `${x.toFixed(x < 10 ? 1 : 0).replace(".", ",")}× mais leve do que hoje` : "Cada uso torna cada um mais leve"),
    note: "Estimativa: a pegada de 8,5 kg do casaco repartida por cada uso.",
  },
} as const;

const MAUVE = "#8E6B72";
const locale = (lang: string) => (lang === "fr" ? "fr-FR" : lang === "pt" ? "pt-PT" : "en-US");
const fmt2 = (n: number, lang: string) => n.toLocaleString(locale(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function LifeThread() {
  const { lang, t } = useLanguage();
  const c = COPY[lang as Lang] ?? COPY.en;
  const total = Math.round((IMPACT.co2CategoryAverageKg - IMPACT.co2SavedKg) * 10) / 10; // 8.5 kg
  const wornNow = Number(String(loadOwnershipRecord().wearCount || GARMENT.timesWorn).replace(/[^\d]/g, "")) || 18;
  const MAX = 500;
  const [wears, setWears] = useState(Math.max(wornNow, 120));
  const perWear = total / wears;
  const fill = ((wears - wornNow) / (MAX - wornNow)) * 100;

  return (
    <section
      aria-labelledby="life-thread-title"
      className="relative mb-5 rounded-[22px] bg-paper p-5 md:p-6 shadow-[0_0_0_1px_rgba(43,38,34,0.07),0_24px_60px_-28px_rgba(43,38,34,0.35)]"
    >
      {/* status chip */}
      <p className="inline-flex items-center gap-2 font-sans text-[12px]">
        <span className="relative flex w-2 h-2">
          <span className="absolute inset-0 rounded-full thread-pulse" style={{ background: MAUVE }} />
          <span className="relative w-2 h-2 rounded-full" style={{ background: MAUVE }} />
        </span>
        <span className="font-medium mauve-text">{c.status}</span>
        <span className="text-clay">· DPP-204839</span>
      </p>

      <h3 id="life-thread-title" className="font-display italic text-[26px] leading-tight text-ink mt-2">{c.title}</h3>

      {/* meta chips */}
      <div className="mt-2.5 flex flex-wrap items-center gap-2 font-sans text-[12px] text-clay">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-full bg-ink text-paper flex items-center justify-center font-display italic text-[12px]">W</span>
          {t("owned_since_date")}
        </span>
        <span className="rounded-md bg-ink/[0.05] px-2 py-0.5 text-ink">{wornNow} {c.wears}</span>
        <span className="rounded-md bg-ink/[0.05] px-2 py-0.5 text-ink">{total.toLocaleString(locale(lang))} kg CO₂e</span>
        <span className="tabular-nums"><span className="mauve-text">−{IMPACT.co2SavedKg.toLocaleString(locale(lang))} kg</span> {c.saved}</span>
      </div>

      {/* segmented slider */}
      <div className="mt-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-display italic text-[38px] leading-none text-ink tabular-nums">{fmt2(perWear, lang)}</p>
            <p className="font-sans text-[11px] text-clay mt-1">{c.perWear}</p>
          </div>
          <div className="text-right">
            <p className="font-sans text-[12px] text-ink tabular-nums"><span className="font-display italic text-[22px]">{wears}</span> {c.wears}</p>
            <p className="font-sans text-[11px] mauve-text">{c.lighter(wears / wornNow)}</p>
          </div>
        </div>
        <label htmlFor="life-wears" className="block font-sans text-[11px] text-clay mt-3">{c.slider}</label>
        <input
          id="life-wears"
          type="range"
          min={wornNow}
          max={MAX}
          step={1}
          value={wears}
          onChange={(e) => setWears(Number(e.target.value))}
          onClick={(e) => e.stopPropagation()}
          aria-valuetext={`${wears} ${c.wears}, ${fmt2(perWear, lang)} ${c.perWear}`}
          className="life-range seg w-full mt-1"
          style={{ "--fill": `${fill}%` } as React.CSSProperties}
        />
      </div>
      <p className="font-sans text-[11px] text-clay mt-2">{c.note}</p>
    </section>
  );
}
