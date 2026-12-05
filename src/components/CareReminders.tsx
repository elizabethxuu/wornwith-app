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
      className="mt-10 mb-6 rounded-[4px] transition-shadow duration-700"
      style={glow ? { boxShadow: "0 0 0 2px rgba(142,61,82,0.35)" } : undefined}
    >
      <p id="care-reminders-title" className="font-sans text-[12px] uppercase tracking-[0.3em] text-clay">{t("rem_title")}</p>

      {/* The next one, in a single line. */}
      <p className="mt-4 font-sans text-[12px] uppercase tracking-[0.2em] text-ink">
        {c.next} · {when} · {next.at.toLocaleDateString(loc, { day: "numeric", month: "long" })}
      </p>
      <p className="mt-1.5 font-display text-[26px] md:text-[32px] leading-tight text-ink">{t(`rem_${next.r.key}_title` as TranslationKey)}</p>
      <p className="mt-1 font-sans text-[14px] md:text-[15px] text-clay leading-snug max-w-[34rem]">{t(`rem_${next.r.key}_body` as TranslationKey)}</p>

      {/* All four, as the same quiet tiles as the atelier. */}
      <ul className="mt-6 grid grid-cols-4 gap-2 md:gap-3">
        {CARE_REMINDERS.map((r) => {
          const Icon = ICON[r.key];
          const isNext = r.id === next.r.id;
          return (
            <li key={r.id} className="flex flex-col items-center text-center gap-2">
              <span className={`w-12 h-12 md:w-14 md:h-14 rounded-[14px] flex items-center justify-center ${isNext ? "bg-ink text-paper" : "bg-paper text-ink shadow-[0_0_0_1px_rgb(var(--c-line)),0_2px_6px_-3px_rgba(43,38,34,0.18)]"}`}>
                <Icon size={19} strokeWidth={1.4} aria-hidden="true" />
              </span>
              <span className="font-sans text-[12px] md:text-[14px] leading-tight text-ink">{t(`rem_${r.key}_title` as TranslationKey)}</span>
              <span className="-mt-1 font-sans text-[12px] md:text-[13px] leading-tight text-clay">{t(`rem_${r.key}_when` as TranslationKey)}</span>
            </li>
          );
        })}
      </ul>

      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="button"
          onClick={() => { downloadCareCalendar(text); setNote("rem_calendar_note"); }}
          className="inline-flex items-center gap-2 whitespace-nowrap bg-ink text-paper font-sans text-[12px] uppercase tracking-[0.2em] px-6 py-3.5 transition-opacity hover:opacity-85"
        >
          <CalendarPlus size={14} strokeWidth={1.6} />
          {t("rem_add_calendar")}
        </button>
        <p className="font-sans text-[12px] md:text-[13px] text-clay" role="status">{note ? t(note) : t("rem_sub")}</p>
      </div>
    </section>
  );
}
