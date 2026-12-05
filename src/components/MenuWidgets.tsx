import { Cloud, CloudRain, Sun, MapPin, ArrowUpRight } from "lucide-react";
import type { WeatherData } from "../lib/todaysEdit";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { CARE_REMINDERS, firstOccurrence } from "../lib/careReminders";
import { requestRemindersFocus } from "../lib/reminders";

// Two small cards above the menu's soundtrack card, in the house style
// rather than a phone's: a care diary (today's date and the coat's next
// care moment, which opens the reminders) and today's weather told as
// whether it's coat weather (which opens Today's edit in the wardrobe).

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: {
    diary: "Care diary", next: "Next", today: "Today", tomorrow: "Tomorrow", inDays: (n: number) => `In ${n} days`,
    outside: "Outside today", rain: (n: number) => `Rain ${n}%`, show: "Show weather",
    wet: "Coat weather, with rain.", cold: "Coat weather.", mild: "Let the coat rest.",
    openDiary: "Open care reminders", openEdit: "Open today's edit",
  },
  fr: {
    diary: "Carnet d'entretien", next: "Prochain", today: "Aujourd'hui", tomorrow: "Demain", inDays: (n: number) => `Dans ${n} jours`,
    outside: "Dehors aujourd'hui", rain: (n: number) => `Pluie ${n} %`, show: "Voir la météo",
    wet: "Temps à manteau, et pluie.", cold: "Temps à manteau.", mild: "Le manteau se repose.",
    openDiary: "Ouvrir les rappels d'entretien", openEdit: "Ouvrir la sélection du jour",
  },
  pt: {
    diary: "Diário de cuidados", next: "A seguir", today: "Hoje", tomorrow: "Amanhã", inDays: (n: number) => `Daqui a ${n} dias`,
    outside: "Lá fora hoje", rain: (n: number) => `Chuva ${n}%`, show: "Ver o tempo",
    wet: "Tempo de casaco, com chuva.", cold: "Tempo de casaco.", mild: "O casaco descansa.",
    openDiary: "Abrir lembretes de cuidado", openEdit: "Abrir a seleção do dia",
  },
} as const;
const LOCALE: Record<Lang, string> = { en: "en-US", fr: "fr-FR", pt: "pt-PT" };
const CARE = 4;
const WARDROBE = 9;

export default function MenuWidgets({ weather, asked, onAsk, onGo }: { weather: WeatherData | null; asked: boolean; onAsk: () => void; onGo: (chapter: number) => void }) {
  const { t, lang } = useLanguage();
  const L = (["en", "fr", "pt"].includes(lang) ? lang : "en") as Lang;
  const c = COPY[L];
  const now = new Date();
    const month = new Intl.DateTimeFormat(LOCALE[L], { month: "long" }).format(now);
  const y = now.getFullYear(), m = now.getMonth(), today = now.getDate();
  const mondayFirst = L !== "en";
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const lead = mondayFirst ? (new Date(y, m, 1).getDay() + 6) % 7 : new Date(y, m, 1).getDay();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const fmtDay = new Intl.DateTimeFormat(LOCALE[L], { weekday: "narrow" });
  const heads = Array.from({ length: 7 }, (_, i) => fmtDay.format(new Date(2024, 0, (mondayFirst ? 1 : 7) + i)));
  const weekend = (idx: number) => (mondayFirst ? idx % 7 >= 5 : idx % 7 === 0 || idx % 7 === 6);

  const next = CARE_REMINDERS.map((r) => ({ r, at: firstOccurrence(r.rule, now) })).sort((a, b) => +a.at - +b.at)[0];
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOf(next.at) - startOf(now)) / 86400000);
  const nextDay = next.at.getMonth() === m && next.at.getFullYear() === y ? next.at.getDate() : null;
  const when = days === 0 ? c.today : days === 1 ? c.tomorrow : c.inDays(days);

  const temp = weather ? (L === "en" ? weather.tempF : Math.round(((weather.tempF - 32) * 5) / 9)) : null;
  const WeatherIcon = !weather ? Cloud : weather.rainLikely ? CloudRain : weather.precipProbability > 30 ? Cloud : Sun;
  const advice = !weather ? "" : weather.rainLikely ? c.wet : weather.tempF < 60 ? c.cold : c.mild;

  const card = "relative min-h-[172px] md:min-h-[200px] rounded-[20px] p-4 md:p-5 flex flex-col text-left transition-transform duration-300 hover:-translate-y-0.5";

  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4 mb-4">
      {/* Care diary: today, and the coat's next care moment. */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); requestRemindersFocus(); onGo(CARE); }}
        aria-label={`${c.diary}. ${c.next}: ${t(`rem_${next.r.key}_title` as TranslationKey)}, ${when}. ${c.openDiary}`}
        className={`${card} bg-paper text-ink shadow-[inset_0_0_0_1px_rgb(var(--c-line)),0_14px_30px_-20px_rgba(43,38,34,0.45)]`}
      >
        <span className="flex items-center justify-between">
          <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-clay">{month}</span>
          <ArrowUpRight size={14} strokeWidth={1.5} className="text-clay" aria-hidden="true" />
        </span>
        <span aria-hidden="true" className="mt-2 grid grid-cols-7 text-center font-sans">
          {heads.map((h, i) => <span key={`h${i}`} className="text-[10px] text-clay leading-[1.8]">{h}</span>)}
        </span>
        <span aria-hidden="true" className="flex-1 grid grid-cols-7 text-center font-sans tabular-nums [grid-auto-rows:minmax(0,1fr)]">
          {cells.map((d, i) => (
            <span key={i} className={`text-[11px] md:text-[12px] leading-none flex items-center justify-center ${weekend(i) ? "text-clay" : "text-ink"}`}>
              {d && (d === today
                ? <span className="w-[1.4rem] h-[1.4rem] rounded-full bg-ink text-paper flex items-center justify-center">{d}</span>
                : d === nextDay ? <span className="w-[1.4rem] h-[1.4rem] rounded-full flex items-center justify-center shadow-[inset_0_0_0_1px_rgb(var(--c-ink)/0.4)]">{d}</span> : d)}
            </span>
          ))}
        </span>
      </button>

      {/* Outside today: is it coat weather? */}
      {weather ? (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onGo(WARDROBE); }}
          aria-label={`${c.outside}: ${temp}°. ${advice} ${c.openEdit}`}
          className={`${card} bg-[#2B2622] text-white shadow-[0_14px_30px_-18px_rgba(43,38,34,0.65)]`}
        >
          <span className="flex items-center justify-between">
            <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-white/70">{c.outside}</span>
            <ArrowUpRight size={14} strokeWidth={1.5} className="text-white/70" aria-hidden="true" />
          </span>
          <span className="mt-3 flex items-start gap-2">
            <span className="font-sans font-light text-[46px] md:text-[54px] leading-none tracking-[-0.02em] tabular-nums">{temp}°</span>
            <WeatherIcon size={18} strokeWidth={1.4} className="mt-1 text-white/75" aria-hidden="true" />
          </span>
          <span className="mt-auto pt-3">
            <span className="block font-sans text-[13px] md:text-[14px] leading-snug text-white/90">{advice}</span>
          </span>
        </button>
      ) : (
        <div className={`${card} hover:translate-y-0 bg-[#2B2622] text-white`}>
          <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-white/70">{c.outside}</span>
          <div className="mt-auto">
            <Cloud size={26} strokeWidth={1.3} className="text-white/80 mb-2" aria-hidden="true" />
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onAsk(); }}
              disabled={asked}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 font-sans text-[12px] text-white disabled:opacity-60 transition-colors"
            >
              <MapPin size={13} strokeWidth={1.8} aria-hidden="true" />{c.show}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
