import { useEffect, useRef, useState } from "react";
import { CalendarPlus, Brush, CloudFog, Archive, Leaf } from "lucide-react";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { CARE_REMINDERS, firstOccurrence, type CareReminder } from "../lib/careReminders";
import { downloadCareCalendar, takeRemindersFocus, FOCUS_REMINDERS } from "../lib/reminders";

// Near the top of the Care screen: the coat's care rhythm as a card you can
// see at a glance. The next reminder leads, with its date; the four sit
// below as small tiles; one button adds them all to your own calendar.

const ICON = { brush: Brush, steam: CloudFog, store: Archive, return: Leaf } as const;
const LOCALE = { en: "en-GB", fr: "fr-FR", pt: "pt-PT" } as const;
const COPY = {
  en: { next: "Next up", today: "Today", tomorrow: "Tomorrow", inDays: (n: number) => `In ${n} days` },
  fr: { next: "Prochain rappel", today: "Aujourd'hui", tomorrow: "Demain", inDays: (n: number) => `Dans ${n} jours` },
  pt: { next: "A seguir", today: "Hoje", tomorrow: "Amanhã", inDays: (n: number) => `Daqui a ${n} dias` },
} as const;

export function CareReminders() {
  const { t, lang } = useLanguage();
  const c = COPY[lang as keyof typeof COPY] ?? COPY.en;
  const loc = LOCALE[lang as keyof typeof LOCALE] ?? "en-GB";
  const [note, setNote] = useState<TranslationKey | null>(null);

  const text = (r: CareReminder) => ({
    title: t(`rem_${r.key}_title` as TranslationKey),
    body: t(`rem_${r.key}_body` as TranslationKey),
  });

  // The soonest reminder from now.
  const now = new Date();
  const upcoming = CARE_REMINDERS.map((r) => ({ r, at: firstOccurrence(r.rule, now) })).sort((a, b) => +a.at - +b.at);
  const next = upcoming[0];
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOf(next.at) - startOf(now)) / 86400000);
  const when = days === 0 ? c.today : days === 1 ? c.tomorrow : c.inDays(days);
  const NextIcon = ICON[next.r.key];

  // Opened from the menu's bell: bring the card into view and give it a
  // brief glow.
  const cardRef = useRef<HTMLElement>(null);
  const [glow, setGlow] = useState(false);
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const focus = () => {
      if (!takeRemindersFocus()) return;
      timers.push(setTimeout(() => {
        cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        setGlow(true);
      }, 450));
      timers.push(setTimeout(() => setGlow(false), 2400));
    };
    focus();
    window.addEventListener(FOCUS_REMINDERS, focus);
    return () => { window.removeEventListener(FOCUS_REMINDERS, focus); timers.forEach(clearTimeout); };
  }, []);

  return (
    <section
      ref={cardRef}
      id="care-reminders"
      aria-labelledby="care-reminders-title"
      className="glass-card rounded-[26px] p-5 md:p-7 mb-6 transition-shadow duration-700"
      style={{ transform: "none", ...(glow ? { boxShadow: "0 0 0 2px rgba(142,61,82,0.35)" } : {}) }}
    >
      <p id="care-reminders-title" className="font-sans text-[11px] md:text-[12px] uppercase tracking-[0.18em] text-clay">{t("rem_title")}</p>

      {/* The next one, with its date like a calendar tile. */}
      <div className="mt-3 flex items-center gap-4">
        <div className="shrink-0 w-[64px] md:w-[76px] rounded-2xl overflow-hidden text-center bg-paper shadow-[0_0_0_1px_rgba(43,38,34,0.08),0_8px_20px_-14px_rgba(43,38,34,0.5)]">
          <p className="bg-[#8E3D52] text-white font-sans text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.08em] py-1">
            {next.at.toLocaleDateString(loc, { month: "short" }).replace(".", "")}
          </p>
          <p className="font-display text-[30px] md:text-[36px] leading-[1.15] text-ink tabular-nums">{next.at.getDate()}</p>
        </div>
        <div className="min-w-0">
          <p className="font-sans text-[11px] md:text-[12px] uppercase tracking-[0.14em]" style={{ color: "#8E3D52" }}>{c.next} · {when}</p>
          <p className="font-display italic text-[22px] md:text-[28px] leading-tight text-ink mt-0.5 flex items-center gap-2">
            <NextIcon size={18} strokeWidth={1.4} className="shrink-0 text-clay" aria-hidden="true" />
            {t(`rem_${next.r.key}_title` as TranslationKey)}
          </p>
          <p className="font-sans text-[12px] md:text-[14px] text-clay leading-snug mt-1">{t(`rem_${next.r.key}_body` as TranslationKey)}</p>
        </div>
      </div>

      {/* All four, as tiles. */}
      <ul className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-2.5">
        {CARE_REMINDERS.map((r) => {
          const Icon = ICON[r.key];
          const isNext = r.id === next.r.id;
          return (
            <li
              key={r.id}
              className={`rounded-2xl px-3.5 py-3 md:py-3.5 ${isNext ? "bg-[#8E3D52]/[0.07]" : "bg-ink/[0.04]"}`}
              style={isNext ? { boxShadow: "inset 0 0 0 1px rgba(142,61,82,0.22)" } : undefined}
            >
              <Icon size={17} strokeWidth={1.4} className={isNext ? "text-[#8E3D52]" : "text-clay"} aria-hidden="true" />
              <p className="font-sans text-[13px] md:text-[14px] font-medium text-ink mt-2 leading-snug">{t(`rem_${r.key}_title` as TranslationKey)}</p>
              <p className="font-sans text-[12px] md:text-[13px] text-clay mt-0.5">{t(`rem_${r.key}_when` as TranslationKey)}</p>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          onClick={() => { downloadCareCalendar(text); setNote("rem_calendar_note"); }}
          className="btn-primary"
        >
          <CalendarPlus size={14} strokeWidth={1.6} />
          {t("rem_add_calendar")}
        </button>
        <p className="font-sans text-[12px] md:text-[13px] text-clay" role="status">{note ? t(note) : t("rem_sub")}</p>
      </div>
    </section>
  );
}
