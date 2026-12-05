import { useEffect, useRef, useState } from "react";
import { loadable } from "../lib/loadable";
import { useLanguage } from "../lib/i18n";
import { collectStamp } from "../lib/stamps";
import { JOURNEY } from "../lib/passportRecord";
import { Sprout, Scissors } from "lucide-react";
import ThreadSpoolIcon from "../components/ThreadSpoolIcon";
import TrenchCoatIcon from "../components/TrenchCoatIcon";


// The route sketch beside the timeline, loaded with the chapter.
const JourneyRoute = loadable(() => import("../components/JourneyRoute").then((m) => m.default), { loading: <div className="aspect-[4/3] rounded-[26px] bg-ink/[0.03]" /> });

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

  // One continuous, unhurried reveal: heading, then the timeline line
  // draws down and each stop settles in after it.
  const at = (ms: number) => ({ animationDelay: `${ms}ms` });
  const rootRef = useRef<HTMLDivElement>(null);
  const since = SINCE[(lang as keyof typeof SINCE)] ?? SINCE.en;
  const last = stops.length - 1;

  return (
    <div ref={rootRef} className="h-full px-6 pt-8 pb-10">
      <JourneySwatches
        selected={selected}
        onPick={(i) => {
          setSelected(i);
          setTimeout(() => document.getElementById(`journey-stop-${i}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
        }}
      />
      <div className="md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-14 md:items-start">
      <div>
      <h3 className="sr-only">{t("where_from")}</h3>

      {/* On phones the route sits under the heading; on desktop it is the right column. */}
      <div className="md:hidden mb-9 reveal-soft" style={at(320)}>
        <JourneyRoute onOpenMapStop={onOpenMapStop} watch={rootRef} />
      </div>

      <div className="relative">
        <div className="absolute left-[19px] top-5 bottom-5 w-px bg-ink/15 line-draw" style={at(820)} />
        <ol>
          {stops.map((s, i) => {
            const isLast = i === last;
            const on = selected === i;
            const d = stopDetails[i];
            return (
              <li key={s.title} id={`journey-stop-${i}`}>
                <button
                  onClick={() => setSelected(i)}
                  aria-expanded={on}
                  style={at(900 + i * 220)}
                  className="reveal-soft relative flex items-center gap-4 w-full text-left py-1.5 group"
                >
                  <span
                    className="relative w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition-all duration-500"
                    style={
                      isLast
                        ? { color: "#fff", background: MAUVE, boxShadow: on ? `0 0 0 5px ${MAUVE}26` : "none" }
                        : on
                          ? { color: "rgb(var(--c-paper))", background: "rgb(var(--c-ink))" }
                          : { color: "rgb(var(--c-ink) / 0.7)", background: "rgb(var(--c-paper))", boxShadow: "inset 0 0 0 1px rgb(var(--c-ink) / 0.22)" }
                    }
                  >
                    {s.icon}
                  </span>
                  <span className="min-w-0">
                    <span className={`block font-sans text-[15px] md:text-[17px] text-ink ${on ? "font-semibold" : "font-medium"} group-hover:underline underline-offset-4 decoration-line`}>
                      {s.title}{isLast && <span className="font-normal text-clay"> · {s.place}</span>}
                    </span>
                    <span className="block text-[13px] md:text-[14px] text-clay font-sans mt-0.5">
                      {isLast ? `${t("chapter_status_value")} ${since} ${t("owned_since_date")}` : s.place}
                    </span>
                  </span>
                </button>

                {/* The chosen stop opens in place: one line of story and its facts. */}
                {on && (
                  <div className="fade-up ml-[56px] mt-2 mb-3 max-w-[30rem]">
                    <p className="font-sans text-[13px] md:text-[15px] leading-relaxed text-ink/80">{blurbs[i]}</p>
                    <dl className="mt-3 grid grid-cols-[auto,1fr] gap-x-5 gap-y-1.5 font-sans text-[12px] md:text-[14px]">
                      {d.rows.filter(([k]) => !isLast || k !== t("chapter_status_label")).map(([k, v]) => (
                        <div key={k} className="contents">
                          <dt className="text-clay">{k}</dt>
                          <dd className="text-ink text-right">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    {d.learnMoreHref && (
                      <a href={d.learnMoreHref} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-block mt-3 font-sans text-[11px] md:text-[12px] uppercase tracking-[0.16em] text-ink underline underline-offset-4 decoration-line">{d.learnMoreLabel} ↗</a>
                    )}
                    {d.onLearnMoreClick && (
                      <button type="button" onClick={(e) => { e.stopPropagation(); d.onLearnMoreClick?.(); }} className="inline-block mt-3 font-sans text-[11px] md:text-[12px] uppercase tracking-[0.16em] text-ink underline underline-offset-4 decoration-line">{d.learnMoreLabel} →</button>
                    )}
                  </div>
                )}

                {/* The leg to the next stop, written on the thread. */}
                {i < last && (
                  <p className="reveal-soft relative py-2.5" style={at(1000 + i * 220)}>
                    <span className="relative ml-[7px] inline-block bg-paper py-0.5 pr-2 font-display italic text-[15px] md:text-[17px] text-ink/70">
                      <span aria-hidden="true" className="inline-block w-[25px] h-px align-middle mr-2 bg-ink/25" />
                      {legs[i].replace("≈ ", "")}
                    </span>
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      </div>

      {/* Desktop: the route, kept in view while the timeline scrolls. */}
      <div className="hidden md:block md:sticky md:top-6">
        <JourneyRoute onOpenMapStop={onOpenMapStop} watch={rootRef} />
      </div>
      </div>
    </div>
  );
}
