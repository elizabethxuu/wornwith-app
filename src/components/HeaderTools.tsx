import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search, AudioLines, Moon, Sun, Globe, X as CloseIcon } from "lucide-react";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { loadWardrobe } from "../lib/persistence";
import { searchEntries, type SearchEntry } from "../lib/searchIndex";
import type { ChapterTexts, ChapterHit } from "../lib/searchChapters";
import type { Theme } from "../lib/theme";
import { loadable } from "../lib/loadable";

// Mic and + beside the search field; downloaded when search first opens.
const SearchActions = loadable(() => import("./SearchActions").then((m) => m.default));

// Live screen numbers: 1 overview, 2 journey, 3 materials, 4 care,
// 5 environment, 7 story, 8 ownership, 9 wardrobe.
const SECTIONS: { key: TranslationKey; hint: TranslationKey; screen: number }[] = [
  { key: "contents_overview", hint: "search_hint_overview", screen: 1 },
  { key: "contents_journey", hint: "search_hint_journey", screen: 2 },
  { key: "contents_materials", hint: "search_hint_materials", screen: 3 },
  { key: "contents_care", hint: "search_hint_care", screen: 4 },
  { key: "contents_environment", hint: "search_hint_environment", screen: 5 },
  { key: "contents_next_chapter", hint: "contents_next_chapter", screen: 6 },
  { key: "contents_story", hint: "search_hint_story", screen: 7 },
  { key: "contents_ownership", hint: "search_hint_ownership", screen: 8 },
  { key: "section_wardrobe", hint: "search_hint_wardrobe", screen: 9 },
];
const WARDROBE_SCREEN = 9;
// Page names for full-text results.
const CHAPTER_LABELS: Record<number, TranslationKey> = {
  ...Object.fromEntries(SECTIONS.map((s) => [s.screen, s.key])),
  10: "story_continues_title",
};
const LANGS = ["en", "fr", "pt"] as const;

const iconBtn = "w-10 h-10 items-center justify-center text-ink rounded-full";

export function SearchSheet({ open, onClose, onGoTo }: { open: boolean; onClose: () => void; onGoTo: (screen: number) => void }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [below, setBelow] = useState<HTMLDivElement | null>(null);
  // Every word on every chapter, loaded the first time search opens.
  const [corpus, setCorpus] = useState<{ chapters: ChapterTexts[]; find: (c: ChapterTexts[], q: string) => ChapterHit[] } | null>(null);
  useEffect(() => {
    if (!open) return;
    let live = true;
    import("../lib/searchCorpus").then(({ buildCorpus, searchChapters }) => { if (live) setCorpus({ chapters: buildCorpus(t, CHAPTER_LABELS), find: searchChapters }); }).catch(() => {});
    return () => { live = false; };
  }, [open, t]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const { sections, pages, garments } = useMemo(() => {
    const sectionEntries: SearchEntry[] = SECTIONS.map((s) => ({ id: s.key, label: t(s.key), hint: t(s.hint), screen: s.screen }));
    const garmentEntries: SearchEntry[] = open
      ? loadWardrobe().map((g, i) => ({
          id: `g${i}`,
          label: g.nameKey ? t(g.nameKey) || g.name : g.name,
          hint: `${g.brand ?? ""} ${g.nameKey && g.noteKey ? t(g.noteKey) : g.note}`,
          screen: WARDROBE_SCREEN,
        }))
      : [];
    const sections = searchEntries(sectionEntries, query);
    // Pages whose own text holds the words; a page already listed as a
    // section match still shows where the word appears.
    const pages = corpus ? corpus.find(corpus.chapters, query) : [];
    return { sections: sections.filter((e) => !pages.some((p) => p.screen === e.screen)), pages, garments: searchEntries(garmentEntries, query) };
    // t changes with the language, which is what should refresh the index
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, open, t, corpus]);

  if (!open) return null;
  const go = (screen: number) => { onClose(); onGoTo(screen); };
  const none = query.trim() !== "" && sections.length === 0 && pages.length === 0 && garments.length === 0;

  return createPortal(
    <div className="fixed inset-0 h-[100dvh] w-full z-50">
      <button type="button" aria-label={t("close_label")} className="absolute inset-0 w-full h-full bg-ink/25" onClick={onClose} />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={t("tool_search")}
        className="glass-panel absolute top-0 inset-x-0 md:max-w-[520px] md:mx-auto max-h-[80dvh] overflow-y-auto rounded-b-[28px] px-4 pb-3 fade-up"
        style={{ paddingTop: "max(env(safe-area-inset-top), 12px)" }}
      >
        {/* Frosted-glass pill, in the manner of Apple's search fields. */}
        <div className="glass-pill flex items-center gap-1.5 rounded-full pl-4 pr-1.5 h-11 mt-1">
          <Search size={17} strokeWidth={1.6} className="text-clay shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("tool_search_placeholder")}
            aria-label={t("tool_search_placeholder")}
            className="flex-1 min-w-0 bg-transparent font-sans text-[15px] text-ink placeholder:text-clay/80 outline-none"
          />
          <SearchActions onText={(text) => { setQuery(text); inputRef.current?.focus(); }} onGo={(screen) => go(screen)} below={below} />
          <button onClick={onClose} aria-label={t("close_label")} className="w-8 h-8 rounded-full flex items-center justify-center text-clay shrink-0">
            <CloseIcon size={15} strokeWidth={1.75} />
          </button>
        </div>
        <div ref={setBelow} />
        <ul className={`px-1 ${sections.length || pages.length || garments.length ? "mt-3 pb-2" : ""}`} aria-live="polite">
          {sections.map((e) => (
            <li key={e.id}>
              <button onClick={() => go(e.screen)} className="w-full text-left py-3 border-b border-line/70 font-display italic text-[1.25rem] text-ink">
                {e.label}
              </button>
            </li>
          ))}
          {pages.map((p) => (
            <li key={`p${p.screen}`}>
              <button onClick={() => go(p.screen)} className="w-full text-left py-3 border-b border-line/70">
                <span className="block font-display italic text-[1.25rem] text-ink leading-tight">{p.label}</span>
                {p.snippets.map((sn, i) => (
                  <span key={i} className="block font-sans text-[12px] text-clay leading-snug mt-1 line-clamp-2">
                    {sn.before}<mark className="bg-transparent text-ink font-semibold">{sn.match}</mark>{sn.after}
                  </span>
                ))}
              </button>
            </li>
          ))}
          {garments.length > 0 && (
            <li className="pt-4 pb-1 font-sans text-[10px] uppercase tracking-[0.2em] text-clay">{t("tool_search_wardrobe")}</li>
          )}
          {garments.map((e) => (
            <li key={e.id}>
              <button onClick={() => go(e.screen)} className="w-full text-left py-3 border-b border-line/70 font-sans text-[13px] text-ink">
                {e.label}
              </button>
            </li>
          ))}
        </ul>
        {none && <p className="py-4 font-sans text-[12px] text-clay">{t("tool_search_none")}</p>}
      </section>
    </div>,
    document.body
  );
}

/**
 * Voice, theme and language, sitting in the main header to the left of
 * Share. On phones only the language switch shows; voice and theme move into
 * the menu so the header stays on one line.
 */
export default function HeaderTools({
  onGoTo,
  theme,
  onToggleTheme,
  compact = false,
}: {
  onGoTo: (screen: number) => void;
  theme: Theme;
  onToggleTheme: () => void;
  compact?: boolean;
}) {
  const wideOnly = compact ? "hidden" : "hidden md:flex";
  const { t, lang, setLang } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!langOpen) return;
    const onDown = (e: MouseEvent) => { if (!langRef.current?.contains(e.target as Node)) setLangOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setLangOpen(false); };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); window.removeEventListener("keydown", onKey); };
  }, [langOpen]);

  return (
    <>
      <button onClick={() => onGoTo(WARDROBE_SCREEN)} aria-label={t("tool_voice")} title={t("tool_voice")} className={`${iconBtn} ${wideOnly}`}>
        <AudioLines size={19} strokeWidth={1.25} />
      </button>
      <button
        onClick={onToggleTheme}
        aria-label={theme === "dark" ? t("tool_light") : t("tool_dark")}
        title={theme === "dark" ? t("tool_light") : t("tool_dark")}
        aria-pressed={theme === "dark"}
        className={`${iconBtn} ${wideOnly}`}
      >
        {theme === "dark" ? <Sun size={18} strokeWidth={1.25} /> : <Moon size={18} strokeWidth={1.25} />}
      </button>
      <div className="relative" ref={langRef}>
        <button
          onClick={() => setLangOpen((o) => !o)}
          aria-label={`${lang} · ${t("tool_language")}`}
          aria-expanded={langOpen}
          className={`h-10 w-10 ${compact ? "" : "md:w-auto md:pl-1.5 md:pr-2"} flex items-center justify-center gap-1 text-ink rounded-full`}
        >
          <Globe size={18} strokeWidth={1.25} />
          <span className={`hidden ${compact ? "" : "md:inline"} font-sans text-[10px] uppercase tracking-[0.18em]`}>{lang}</span>
        </button>
        {langOpen && (
          <div role="group" aria-label={t("tool_language")} className="absolute right-0 top-full mt-1 z-40 min-w-[88px] bg-paper border border-line rounded-[14px] shadow-[0_10px_30px_-12px_rgba(43,38,34,0.35)] py-1">
            {LANGS.map((l) => (
              <button
                key={l}
                onClick={() => { setLang(l); setLangOpen(false); }}
                aria-pressed={lang === l}
                className={`w-full text-left px-4 py-2.5 font-sans text-[11px] uppercase tracking-[0.22em] ${lang === l ? "text-ink font-semibold" : "text-clay"}`}
              >
                {l}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
