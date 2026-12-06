import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Menu as MenuIcon, X as CloseIcon, Share, Search, AudioLines, Moon, Sun, Bell, ScanLine } from "lucide-react";
import { requestRemindersFocus } from "../lib/reminders";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { ShareSheet } from "./UI";
import HeaderTools, { SearchSheet } from "./HeaderTools";
import { LEGAL_LINKS, type LegalPage } from "../lib/uiPrefs";
import { applyTheme, readStoredTheme, saveTheme, type Theme } from "../lib/theme";
import { openStampsPage } from "../lib/stamps";
import { requestRoomOpen } from "../lib/interlude";

// Loaded when the menu first opens, so it stays out of the first visit.
const MenuSoundtrack = lazy(() => import("./MenuSoundtrack"));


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
  floating = false,
  clear = false,
}: {
  /** Float over the page instead of taking its own row (the overview photo runs under it). */
  floating?: boolean;
  /** Let the photo show through; turns white again once the page scrolls. */
  clear?: boolean;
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
    <p className="font-display italic font-semibold text-[clamp(1.1rem,4.8vw,1.7rem)] leading-none text-ink whitespace-nowrap">wornwith.care</p>
  );

  return (
    <>
      <header
        className={`shrink-0 grid grid-cols-[1fr_auto_1fr] items-center gap-1 px-2 min-[400px]:px-3 pb-2 print:hidden border-b transition-[background-color,border-color] duration-500 ease-out ${floating ? "absolute inset-x-0 top-0 z-30" : ""} ${clear ? "header-clear bg-transparent border-transparent" : "bg-paper border-line"}`}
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
          <nav className="flex-1 overflow-y-auto px-6 pt-6 max-w-md w-full mx-auto md:max-w-[1040px] md:px-10 md:pt-14 flex flex-col md:grid md:grid-cols-[380px_minmax(0,1fr)] md:gap-x-20 md:items-start">
            <div className="contents md:block md:col-start-1 md:row-start-1">
            {/* Quick actions, icons only, side by side at the top. */}
            <div className="order-1 flex flex-wrap items-center gap-3 mb-5">
              {/* Care reminders: opens the Care screen at the reminders card. */}
              <button
                onClick={() => { requestRemindersFocus(); setMenuOpen(false); onGoTo(4); }}
                aria-label={t("rem_title")}
                title={t("rem_title")}
                className="menu-icon-btn relative"
              >
                <Bell size={18} strokeWidth={1.4} />
              </button>
              {/* Scan any tag: QR codes, barcodes, NFC links. */}
              <a href={`/${lang}?mode=scan`} aria-label={t("tool_scan")} title={t("tool_scan")} className="menu-icon-btn relative">
                <ScanLine size={18} strokeWidth={1.4} />
              </a>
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
            <div className="order-2">
            <Suspense fallback={<div className="h-[188px] mb-8 rounded-[22px] bg-[#16110F]" />}>
              <MenuSoundtrack onEnterRoom={() => { setMenuOpen(false); requestRoomOpen(); onGoTo(9); }} onGo={(i) => { setMenuOpen(false); onGoTo(i); }} />
            </Suspense>
            </div>
            <div className="order-4 mt-8 flex items-center gap-3 font-sans text-[10px] uppercase tracking-[0.28em] text-clay" role="group" aria-label={t("tool_language")}>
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
              <div className="order-5 mt-8 pb-8">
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
            </div>
            <div className="order-3 md:col-start-2 md:row-start-1">
            <p className="font-sans text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-clay mb-2">{t("contents_title")}</p>
            <div className="border-t border-line">
              {MENU_ITEMS.map(([key, screen]) => (
                <button
                  key={key}
                  onClick={() => { setMenuOpen(false); onGoTo(screen); }}
                  className="group w-full flex items-baseline gap-4 md:gap-6 py-3.5 md:py-[1.1rem] border-b border-line text-left"
                >
                  <span className="font-sans text-[10px] md:text-[11px] tracking-[0.2em] text-clay w-5 md:w-7">{String(screen).padStart(2, "0")}</span>
                  <span className="font-display italic text-[1.5rem] md:text-[2.15rem] leading-tight text-ink transition-transform duration-300 md:group-hover:translate-x-1.5">{t(key)}</span>
                </button>
              ))}
            </div>
            </div>
          </nav>
        </div>
      )}
      {showTools && <SearchSheet open={searchOpen} onClose={() => setSearchOpen(false)} onGoTo={onGoTo} />}
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} />
    </>
  );
}
