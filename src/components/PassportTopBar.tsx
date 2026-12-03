import { useEffect, useRef, useState } from "react";
import { Menu as MenuIcon, X as CloseIcon, Share, Search, AudioLines, Moon, Sun, Bell, Mic } from "lucide-react";
import { requestRemindersFocus } from "../lib/reminders";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { ShareSheet } from "./UI";
import HeaderTools, { SearchSheet } from "./HeaderTools";
import { LEGAL_LINKS, type LegalPage } from "../lib/uiPrefs";
import { applyTheme, readStoredTheme, saveTheme, type Theme } from "../lib/theme";
import { GARMENT } from "../lib/garment";
import { openStampsPage } from "../lib/stamps";
import { fetchWeather, type WeatherData } from "../lib/todaysEdit";

// Today's Edit, in brief, for the menu: one short line from the real
// forecast. The forecast is only read when location access was already
// granted, so opening the menu never triggers a permission prompt.
function menuTipKey(w: WeatherData | null): TranslationKey {
  if (!w) return "menu_tip_default";
  if (w.rainLikely) return "menu_tip_rain";
  if (w.afternoonTempF < 55) return "menu_tip_cold";
  if (w.afternoonTempF >= 72) return "menu_tip_warm";
  return "menu_tip_mild";
}

// Every chapter, in the app's order, numbered as the chapter itself is
// numbered (the "09" above Wardrobe matches "09" here).
const MENU_ITEMS: [TranslationKey, number][] = [
  ["contents_overview", 1],
  ["contents_journey", 2],
  ["contents_materials", 3],
  ["contents_care", 4],
  ["contents_environment", 5],
  ["contents_next_chapter", 6],
  ["contents_story", 7],
  ["contents_ownership", 8],
  ["contents_wardrobe", 9],
];

/**
 * The header that stays on every passport screen: menu on the left, logo and
 * wordmark in the middle, share on the right. It owns the menu and share
 * sheet so every screen gets the same behaviour. The menu is an absolute
 * layer, so the parent must be `relative`.
 */
export default function PassportTopBar({
  onGoTo,
  safeArea = true,
  overlayClassName = "top-0",
  showTools = false,
  compact = false,
  onOpenLegal,
}: {
  onGoTo: (screen: number) => void;
  safeArea?: boolean;
  overlayClassName?: string;
  showTools?: boolean;
  /** Always use the phone layout, e.g. when the page sits in a narrow column on desktop. */
  compact?: boolean;
  onOpenLegal?: (page: LegalPage) => void;
}) {
  const { t, lang, setLang } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme());
  useEffect(() => { applyTheme(theme); }, [theme]);
  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    saveTheme(next);
    setTheme(next);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const [menuWeather, setMenuWeather] = useState<WeatherData | null>(null);
  useEffect(() => {
    if (!menuOpen || menuWeather || !navigator.permissions?.query) return;
    let live = true;
    navigator.permissions
      .query({ name: "geolocation" as PermissionName })
      .then((p) => (p.state === "granted" ? fetchWeather() : null))
      .then((w) => { if (live && w) setMenuWeather(w); })
      .catch(() => {});
    return () => { live = false; };
  }, [menuOpen, menuWeather]);
  const menuTemp = menuWeather
    ? lang === "en"
      ? `${menuWeather.tempF}°`
      : `${Math.round(((menuWeather.tempF - 32) * 5) / 9)}°`
    : null;

  // A secret: three quick taps on the logo open the passport's hidden last
  // page. A single tap still goes to the overview.
  const logoTaps = useRef<number[]>([]);
  const onLogoTap = () => {
    const now = Date.now();
    logoTaps.current = [...logoTaps.current.filter((ts) => now - ts < 700), now];
    if (logoTaps.current.length >= 3) { logoTaps.current = []; openStampsPage(); return; }
    if (logoTaps.current.length === 1) onGoTo(1);
  };

  const barStyle = safeArea ? { paddingTop: "max(env(safe-area-inset-top), 0.5rem)" } : { paddingTop: "0.25rem" };
  const brand = (
    <div className="flex items-center gap-2">
      <img src="/images/wornwith-logo-sm.webp" width={155} height={120} alt="" aria-hidden="true" className={`h-6 min-[400px]:h-7 ${compact ? "" : "md:h-8"} w-auto`} />
      <p className="font-display italic text-[clamp(1.2rem,5.2vw,1.9rem)] leading-none text-ink whitespace-nowrap">wornwith.care</p>
    </div>
  );

  return (
    <>
      <header
        className={`shrink-0 grid grid-cols-[1fr_auto_1fr] items-center gap-1 px-2 min-[400px]:px-3 pb-2 bg-paper print:hidden border-b border-line`}
        style={barStyle}
      >
        <div className="flex items-center">
          <button
            onClick={() => setMenuOpen(true)}
            aria-label={t("hero_menu")}
            className="w-10 h-10 flex items-center justify-center text-ink"
          >
            <MenuIcon size={22} strokeWidth={1.25} />
          </button>
          {showTools && (
            <button
              onClick={() => setSearchOpen(true)}
              aria-label={t("tool_search")}
              className={`h-10 w-10 ${compact ? "" : "min-[480px]:w-auto min-[480px]:h-9 min-[480px]:ml-1.5 min-[480px]:pl-3 min-[480px]:pr-4 min-[480px]:rounded-full search-trigger-glass"} flex items-center justify-center gap-2 text-ink min-w-0`}
            >
              <Search size={compact ? 19 : 17} strokeWidth={1.4} className="shrink-0" />
              <span className={`hidden ${compact ? "" : "min-[480px]:block"} font-sans text-[13px] leading-none text-clay w-[clamp(3.5rem,14vw,10rem)] text-left`}>
                {t("tool_search")}
              </span>
            </button>
          )}
        </div>
        <button onClick={onLogoTap} aria-label={`wornwith.care, ${t("contents_overview")}`} className="flex items-center">
          {brand}
        </button>
        <div className="flex items-center justify-end">
          {showTools && <HeaderTools onGoTo={onGoTo} theme={theme} onToggleTheme={toggleTheme} compact={compact} />}
          <button
            onClick={() => setShareOpen(true)}
            aria-label={t("contents_share")}
            className="w-10 h-10 flex items-center justify-center text-ink"
          >
            <Share size={20} strokeWidth={1.25} />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div role="dialog" aria-modal="true" aria-label={t("hero_menu")} className={`absolute inset-x-0 bottom-0 ${overlayClassName} z-30 bg-paper flex flex-col fade-up`}>
          <div
            className="shrink-0 flex items-center justify-between px-3 pb-2 border-b border-line"
            style={barStyle}
          >
            <button
              onClick={() => setMenuOpen(false)}
              aria-label={t("close_label")}
              className="w-10 h-10 flex items-center justify-center text-ink"
            >
              <CloseIcon size={22} strokeWidth={1.25} />
            </button>
            {brand}
            <div className="w-10 h-10" aria-hidden="true" />
          </div>
          <nav className="flex-1 overflow-y-auto px-6 pt-6 max-w-md w-full mx-auto">
            {/* Quick actions, icons only, side by side at the top. */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <button
                onClick={() => { setMenuOpen(false); setShareOpen(true); }}
                aria-label={t("contents_share")}
                title={t("contents_share")}
                className="menu-icon-btn"
              >
                <Share size={18} strokeWidth={1.4} />
              </button>
              {/* Care reminders: opens the Care screen at the reminders card. */}
              <button
                onClick={() => { requestRemindersFocus(); setMenuOpen(false); onGoTo(4); }}
                aria-label={t("rem_title")}
                title={t("rem_title")}
                className="menu-icon-btn relative"
              >
                <Bell size={18} strokeWidth={1.4} />
              </button>
              {showTools && (
                <>
                  <button
                    onClick={() => { setMenuOpen(false); onGoTo(9); }}
                    aria-label={t("tool_voice")}
                    title={t("tool_voice")}
                    className={`menu-icon-btn ${compact ? "" : "md:hidden"}`}
                  >
                    <AudioLines size={18} strokeWidth={1.4} />
                  </button>
                  <button
                    onClick={toggleTheme}
                    aria-pressed={theme === "dark"}
                    aria-label={theme === "dark" ? t("tool_light") : t("tool_dark")}
                    title={theme === "dark" ? t("tool_light") : t("tool_dark")}
                    className={`menu-icon-btn ${compact ? "" : "md:hidden"}`}
                  >
                    {theme === "dark" ? <Sun size={18} strokeWidth={1.4} /> : <Moon size={18} strokeWidth={1.4} />}
                  </button>
                </>
              )}
            </div>
            {/* Today's Edit as a small "your wardrobe is listening" card: the
                coat with a soft pulse, today's line, and an Ask prompt that
                opens the Wardrobe chapter. Same film backdrop as the Ask card. */}
            <button
              onClick={() => { setMenuOpen(false); onGoTo(9); }}
              aria-label={`${t("menu_edit_label")}: ${t(menuTipKey(menuWeather))} ${t("ask_anything_placeholder")}`}
              className="menu-ai-card relative block w-full text-left rounded-[22px] p-4 mb-8"
            >
              <span aria-hidden="true" className="absolute inset-0 rounded-[22px] overflow-hidden" style={{ backgroundColor: "#16110F", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.09)" }}>
                <span className="absolute inset-0 bg-cover bg-center scale-110" style={{ backgroundImage: "url(/images/overview-hero.webp)", filter: "blur(16px) brightness(0.5) saturate(0.9)" }} />
                <span className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(22,17,15,0.25), rgba(22,17,15,0.8))" }} />
              </span>
              <span aria-hidden="true" className="relative flex items-center gap-3">
                <span className="relative w-12 h-12 shrink-0">
                  <span className="menu-ai-ring" />
                  <img src={GARMENT.image} alt="" className="relative w-12 h-12 rounded-full object-cover bg-white" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block font-sans text-[9px] uppercase tracking-[0.22em] text-[#E8B4C4] truncate">
                    {t("menu_edit_label")}{menuTemp ? ` · ${menuTemp}` : ""}
                  </span>
                  <span className="block font-display italic text-[19px] text-white mt-1 truncate">{t(menuTipKey(menuWeather))}</span>
                </span>
              </span>
              <span aria-hidden="true" className="relative mt-3.5 flex items-center gap-3 rounded-full pl-4 pr-3 py-2.5" style={{ background: "rgba(255,255,255,0.08)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14)" }}>
                <span className="flex-1 min-w-0 font-sans text-[13px] text-white/70 truncate">{t("ask_anything_placeholder")}</span>
                <span className="menu-ai-wave"><i /><i /><i /><i /><i /></span>
                <Mic size={16} strokeWidth={1.6} className="text-white/85 shrink-0" />
              </span>
            </button>
            <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-clay mb-2">{t("contents_title")}</p>
            <div className="border-t border-line">
              {MENU_ITEMS.map(([key, screen]) => (
                <button
                  key={key}
                  onClick={() => { setMenuOpen(false); onGoTo(screen); }}
                  className="w-full flex items-baseline gap-4 py-3.5 border-b border-line text-left"
                >
                  <span className="font-sans text-[10px] tracking-[0.2em] text-clay w-5">{String(screen).padStart(2, "0")}</span>
                  <span className="font-display italic text-[1.5rem] leading-tight text-ink">{t(key)}</span>
                </button>
              ))}
            </div>
            <div className="mt-8 flex items-center gap-3 font-sans text-[10px] uppercase tracking-[0.28em] text-clay" role="group" aria-label={t("tool_language")}>
              {(["en", "fr", "pt"] as const).map((l, k) => (
                <span key={l} className="flex items-center gap-3">
                  {k > 0 && <span aria-hidden>·</span>}
                  <button
                    onClick={() => setLang(l)}
                    aria-pressed={lang === l}
                    className={`uppercase tracking-[0.28em] py-2 ${lang === l ? "text-ink underline underline-offset-[6px] decoration-1" : "text-clay"}`}
                  >
                    {l}
                  </button>
                </span>
              ))}
            </div>
            {onOpenLegal && (
              <div className="mt-8 pb-8">
                <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-clay mb-2">{t("menu_legal")}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {LEGAL_LINKS.map(([key, page]) => (
                    <button
                      key={page}
                      onClick={() => { setMenuOpen(false); onOpenLegal(page); }}
                      className="font-sans text-[12px] text-clay hover:underline underline-offset-2 py-1.5"
                    >
                      {t(key)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </nav>
        </div>
      )}
      {showTools && <SearchSheet open={searchOpen} onClose={() => setSearchOpen(false)} onGoTo={onGoTo} />}
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} />
    </>
  );
}
