import { useEffect, useState } from "react";
import { loadable } from "../lib/loadable";
import { useLanguage } from "../lib/i18n";
import { collectStamp } from "../lib/stamps";
import { JOURNEY } from "../lib/passportRecord";
import { Sprout, Scissors } from "lucide-react";
import ThreadSpoolIcon from "../components/ThreadSpoolIcon";
import TrenchCoatIcon from "../components/TrenchCoatIcon";



// The palette of swatches that opens the chapter, loaded with it.
const JourneySwatches = loadable(() => import("../components/JourneySwatches").then((m) => m.default), { loading: <div className="h-[520px]" /> });

const MAUVE = "#8E6B72";
const SINCE = { en: "since", fr: "depuis le", pt: "desde" } as const;

/* 5: PRODUCT LIFECYCLE */
export function ProductLifecycle({ onViewChapter, onOpenMapStop }: { onViewChapter?: () => void; onOpenMapStop?: (stop: number) => void } = {}) {
  const { t, lang } = useLanguage();
  const stops = [
    { icon: <Sprout size={18} strokeWidth={1.25} />, title: t("wool_farming"), place: t("place_full_nz_short") },
    { icon: <ThreadSpoolIcon size={17} />, title: t("spinning_weaving"), place: t("place_full_italy") },
    { icon: <Scissors size={18} strokeWidth={1.25} />, title: t("cutting_construction"), place: t("place_full_portugal") },
    { icon: <TrenchCoatIcon size={21} />, title: t("with_you_now"), place: t("place_full_paris") },
  ];
  // The timeline's last stop ("With you now") is where the garment
  // currently is, so that's the sensible default selection, but every
  // row is tappable, and the card beneath adapts to whichever chapter is
  // selected rather than always describing the wool farm.
  const [selected, setSelected] = useState(stops.length - 1);
  // Opening a stop collects its passport stamp (see the hidden last page).
  useEffect(() => { collectStamp(selected); }, [selected]);

  const stopDetails = [
    {
      cardTitle: t("wool_farming_card_title"),
      rows: [
        [t("wool_farming_cert_label"), t("wool_farming_cert_value")],
        [t("wool_farming_region_label"), t("wool_farming_region_value")],
        [t("wool_farming_climate_label"), t("wool_farming_climate_value")],
        [t("wool_farming_season_label"), t("wool_farming_season_value")],
      ] as [string, string][],
      learnMoreLabel: t("learn_wool_farm"),
      learnMoreHref: "https://responsiblewool.org",
    },
    {
      cardTitle: t("manufacturing_card_title"),
      rows: [
        [t("manufacturing_mill_label"), t("manufacturing_mill_value")],
        [t("manufacturing_family_label"), t("manufacturing_family_value")],
        [t("manufacturing_since_label"), t("manufacturing_since_value")],
        [t("manufacturing_renewable_label"), t("manufacturing_renewable_value")],
      ] as [string, string][],
      learnMoreLabel: undefined,
      learnMoreHref: undefined,
    },
    {
      cardTitle: t("atelier_card_title"),
      rows: [
        [t("atelier_name_label"), t("atelier_name_value")],
        [t("atelier_founded_label"), t("atelier_founded_value")],
        [t("atelier_specialism_label"), t("atelier_specialism_value")],
        [t("atelier_hands_label"), t("atelier_hands_value")],
      ] as [string, string][],
      learnMoreLabel: undefined,
      learnMoreHref: undefined,
    },
    {
      cardTitle: t("chapter_card_title"),
      rows: [
        [t("chapter_status_label"), t("chapter_status_value")],
        [t("chapter_verified_label"), t("owned_since_date")],
        [t("chapter_owner_label"), t("chapter_owner_value")],
      ] as [string, string][],
      learnMoreLabel: t("view_this_chapter"),
      onLearnMoreClick: onViewChapter,
    },
  ];

  // Each leg's distance comes from the passport record, so the timeline
  // always adds up to the headline total.
  const numLocale = lang === "fr" ? "fr-FR" : lang === "pt" ? "pt-PT" : "en-US";
  const legs = JOURNEY.legsKm.map((km, i) => `≈ ${km.toLocaleString(numLocale)} km${i === 0 ? ` · ${t("by_sea")}` : ""}`);
  const blurbs = [t("stop_blurb_nz"), t("stop_blurb_italy"), t("stop_blurb_portugal"), t("stop_blurb_paris")];

  const since = SINCE[(lang as keyof typeof SINCE)] ?? SINCE.en;
  const last = stops.length - 1;

  const ONWARD = { en: "Onward", fr: "Ensuite", pt: "A seguir" } as const;
  const MAP = { en: "Show on map", fr: "Voir sur la carte", pt: "Ver no mapa" } as const;
  const L = (lang as keyof typeof ONWARD) in ONWARD ? (lang as keyof typeof ONWARD) : "en";
  const d = stopDetails[selected];
  const isLast = selected === last;

  return (
    <div className="h-full px-6 pt-8 pb-12">
      <JourneySwatches selected={selected} onPick={setSelected} />

      {/* The chosen stop, told plainly beneath the swatches. */}
      <section key={selected} aria-live="polite" className="fade-up mx-auto max-w-[34rem] text-center">
        <span aria-hidden="true" className="mx-auto mb-4 w-12 h-12 rounded-full bg-paper flex items-center justify-center text-ink/70 [&_svg]:scale-110 shadow-[inset_0_0_0_1px_rgb(var(--c-line)),0_6px_18px_-12px_rgba(43,38,34,0.45)]">
          {stops[selected].icon}
        </span>
        <p className="font-sans text-[10px] md:text-[11px] uppercase tracking-[0.24em] text-clay">{stops[selected].place}</p>
        <h3 className="mt-2 font-display italic text-[26px] md:text-[32px] leading-tight text-ink">
          {stops[selected].title}
        </h3>
        {isLast && <p className="mt-1 font-sans text-[13px] md:text-[15px]" style={{ color: MAUVE }}>{t("chapter_status_value")} {since} {t("owned_since_date")}</p>}
        <p className="mt-3 font-sans text-[14px] md:text-[16px] leading-relaxed text-ink/80 text-balance">{blurbs[selected]}</p>
        <dl className="mt-6 mx-auto max-w-[26rem] grid grid-cols-2 gap-x-6 gap-y-4 text-left">
          {d.rows.filter(([k]) => !isLast || k !== t("chapter_status_label")).map(([k, v]) => (
            <div key={k}>
              <dt className="font-sans text-[11px] md:text-[12px] text-clay">{k}</dt>
              <dd className="mt-0.5 font-sans text-[14px] md:text-[15px] text-ink">{v}</dd>
            </div>
          ))}
          {!isLast && (
            <div>
              <dt className="font-sans text-[11px] md:text-[12px] text-clay">{ONWARD[L]}</dt>
              <dd className="mt-0.5 font-sans text-[14px] md:text-[15px] text-ink">{legs[selected].replace("≈ ", "")}</dd>
            </div>
          )}
        </dl>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {d.learnMoreHref && (
            <a href={d.learnMoreHref} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="font-sans text-[11px] md:text-[12px] uppercase tracking-[0.16em] text-ink underline underline-offset-4 decoration-line">{d.learnMoreLabel} ↗</a>
          )}
          {d.onLearnMoreClick && (
            <button type="button" onClick={(e) => { e.stopPropagation(); d.onLearnMoreClick?.(); }} className="font-sans text-[11px] md:text-[12px] uppercase tracking-[0.16em] text-ink underline underline-offset-4 decoration-line">{d.learnMoreLabel} →</button>
          )}
          {onOpenMapStop && (
            <button type="button" onClick={(e) => { e.stopPropagation(); onOpenMapStop(selected); }} className="font-sans text-[11px] md:text-[12px] uppercase tracking-[0.16em] text-ink underline underline-offset-4 decoration-line">{MAP[L]}</button>
          )}
        </div>
      </section>
    </div>
  );
}
