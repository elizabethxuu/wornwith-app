import { Cloud, CloudRain, Sun, MapPin } from "lucide-react";
import type { WeatherData } from "../lib/todaysEdit";
import { requestRemindersFocus } from "../lib/reminders";

// Two small widgets above the menu's soundtrack card, in the manner of a
// phone's home screen: this month with today ringed, and today's weather.
// The weather comes from the same forecast the soundtrack card reads; until
// location is allowed it offers a tap instead of asking on its own.

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: { today: "Today", near: "Where you are", rain: "Chance of rain", inDay: (n: number) => `${n}% today`, show: "Show weather", calendar: "Calendar", openReminders: "Open care reminders", openEdit: "Open today's edit" },
  fr: { today: "Aujourd'hui", near: "Près de vous", rain: "Risque de pluie", inDay: (n: number) => `${n} % aujourd'hui`, show: "Voir la météo", calendar: "Calendrier", openReminders: "Ouvrir les rappels d'entretien", openEdit: "Ouvrir la sélection du jour" },
  pt: { today: "Hoje", near: "Onde está", rain: "Probabilidade de chuva", inDay: (n: number) => `${n}% hoje`, show: "Ver o tempo", calendar: "Calendário", openReminders: "Abrir lembretes de cuidado", openEdit: "Abrir a seleção do dia" },
} as const;
const LOCALE: Record<Lang, string> = { en: "en-US", fr: "fr-FR", pt: "pt-PT" };

function Glass({ children, className = "", onClick, label }: { children: React.ReactNode; className?: string; onClick?: () => void; label?: string }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick: (e: React.MouseEvent) => { e.stopPropagation(); onClick(); }, "aria-label": label } : {})}
      className={`relative block w-full text-left aspect-square rounded-[24px] overflow-hidden text-white ${onClick ? "transition-transform duration-300 hover:-translate-y-0.5 hover:brightness-110" : ""} ${className}`} style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.22), 0 14px 30px -18px rgba(43,38,34,0.55)" }}>
      <span aria-hidden="true" className="absolute inset-0 bg-cover bg-center scale-125" style={{ backgroundImage: "url(/images/overview-hero.webp)", filter: "blur(18px) saturate(0.8)" }} />
      <span aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(160deg, rgba(122,92,86,0.78), rgba(92,70,66,0.86))" }} />
      <div className="relative h-full p-3.5 md:p-4 flex flex-col">{children}</div>
    </Tag>
  );
}

export default function MenuWidgets({ weather, asked, onAsk, lang, onGo }: { weather: WeatherData | null; asked: boolean; onAsk: () => void; lang: string; onGo: (chapter: number) => void }) {
  const L = (["en", "fr", "pt"].includes(lang) ? lang : "en") as Lang;
  const c = COPY[L];
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth(), today = now.getDate();
  const mondayFirst = L !== "en";
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const firstDow = new Date(y, m, 1).getDay(); // 0 Sunday
  const lead = mondayFirst ? (firstDow + 6) % 7 : firstDow;
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const fmtDay = new Intl.DateTimeFormat(LOCALE[L], { weekday: "narrow" });
  const heads = Array.from({ length: 7 }, (_, i) => fmtDay.format(new Date(2024, 0, (mondayFirst ? 1 : 7) + i))); // 1 Jan 2024 was a Monday
  const monthName = new Intl.DateTimeFormat(LOCALE[L], { month: "long" }).format(now);
  const weekend = (idx: number) => (mondayFirst ? idx % 7 >= 5 : idx % 7 === 0 || idx % 7 === 6);

  const temp = weather ? (L === "en" ? weather.tempF : Math.round(((weather.tempF - 32) * 5) / 9)) : null;
  const WeatherIcon = !weather ? Cloud : weather.rainLikely ? CloudRain : weather.precipProbability > 30 ? Cloud : Sun;

  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4 mb-4">
      {/* This month: opens the care reminders. */}
      <Glass onClick={() => { requestRemindersFocus(); onGo(4); }} label={`${c.calendar}: ${new Intl.DateTimeFormat(LOCALE[L], { dateStyle: "full" }).format(now)}. ${c.openReminders}`}>
        <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-white/90">{monthName}</p>
        <div className="mt-1.5 flex-1 min-h-0 flex flex-col" aria-hidden="true">
          <div className="grid grid-cols-7 text-center font-sans" aria-hidden="true">
            {heads.map((h, i) => (
              <span key={`h${i}`} className="text-[9px] font-semibold text-white/60 leading-[1.6]">{h}</span>
            ))}
          </div>
          <div className="flex-1 min-h-0 grid grid-cols-7 text-center font-sans tabular-nums [grid-auto-rows:minmax(0,1fr)]" aria-hidden="true">
            {cells.map((d, i) => (
              <span key={i} className={`text-[10px] md:text-[11px] font-semibold leading-none flex items-center justify-center ${weekend(i) ? "text-white/60" : "text-white/95"}`}>
                {d && (d === today
                  ? <span className="w-[1.25rem] h-[1.25rem] md:w-[1.4rem] md:h-[1.4rem] rounded-full bg-white text-[#5C4642] flex items-center justify-center">{d}</span>
                  : d)}
              </span>
            ))}
          </div>
        </div>
      </Glass>

      {/* Today's weather: opens Today's edit in the wardrobe. */}
      <Glass {...(weather ? { onClick: () => onGo(9), label: `${c.near}: ${temp}°. ${c.rain} ${c.inDay(weather.precipProbability)}. ${c.openEdit}` } : {})}>
        <p className="font-sans text-[13px] md:text-[14px] font-semibold text-white">{weather ? c.near : c.today}</p>
        {weather ? (
          <>
            <p className="font-sans font-light text-[3rem] md:text-[3.6rem] leading-none mt-1 tracking-[-0.02em]">{temp}°</p>
            <div className="mt-auto">
              <WeatherIcon size={20} strokeWidth={1.6} className="text-white/90" aria-hidden="true" />
              <p className="font-sans text-[12px] md:text-[13px] font-semibold leading-snug mt-1 text-white/95">{c.rain}</p>
              <p className="font-sans text-[12px] md:text-[13px] font-semibold leading-snug text-white/95">{c.inDay(weather.precipProbability)}</p>
            </div>
          </>
        ) : (
          <div className="mt-auto">
            <Cloud size={28} strokeWidth={1.4} className="text-white/85 mb-2" aria-hidden="true" />
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onAsk(); }}
              disabled={asked}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-full bg-white/20 hover:bg-white/30 px-3 font-sans text-[12px] font-semibold text-white disabled:opacity-60 transition-colors"
            >
              <MapPin size={13} strokeWidth={1.8} aria-hidden="true" />{c.show}
            </button>
          </div>
        )}
      </Glass>
    </div>
  );
}
