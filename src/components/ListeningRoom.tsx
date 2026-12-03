import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../lib/i18n";
import type { Atmosphere } from "../lib/interlude";
import { soundFor, soundSearchUrl } from "../lib/soundtrack";
import { SoundPicker, useGenre } from "./SoundPicker";
import { readingFor, bookTag } from "../lib/reading";
import { BookShelf } from "./BookShelf";

// The Listening Room: today's atmosphere, with notes, music and reading.
// Loaded on demand (it only appears after a tap or on its own link).
export function ListeningRoom({
  atmosphere,
  transitioning,
  onTransitionDone,
  onClose,
  accentColor,
  openedByKeyboard = false,
}: {
  atmosphere: Atmosphere;
  transitioning: boolean;
  onTransitionDone: () => void;
  onClose: () => void;
  accentColor: string;
  openedByKeyboard?: boolean;
}) {
  const { t, lang } = useLanguage();
  // Today's atmosphere in the listener's own sound; they can change it here.
  const [genre] = useGenre();
  const sound = soundFor(atmosphere, genre);
  const books = readingFor();
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnRef = useRef<HTMLButtonElement>(null);
  // Focus moves to Return for keyboard and screen reader users, but its
  // outline only shows once the keyboard is in use, so a tap or a link from a
  // post doesn't open the room with a box around Return.
  const [keyboardInUse, setKeyboardInUse] = useState(openedByKeyboard);
  useEffect(() => {
    if (keyboardInUse) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Tab" || e.key.startsWith("Arrow") || e.key === "Enter" || e.key === " ") setKeyboardInUse(true); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [keyboardInUse]);

  useEffect(() => {
    if (!transitioning) return;
    const timer = setTimeout(onTransitionDone, 1100);
    return () => clearTimeout(timer);
  }, [transitioning, onTransitionDone]);

  // The room is a panel over the page: the page behind is made inert, so Tab
  // and screen readers stay in the room; Escape closes it.
  useEffect(() => {
    const root = document.getElementById("root");
    root?.setAttribute("inert", "");
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { root?.removeAttribute("inert"); document.removeEventListener("keydown", onKey); };
  }, [onClose]);
  // Focus moves into the room: onto the panel while the title shows, then
  // onto Return once the room is open.
  useEffect(() => {
    if (transitioning) dialogRef.current?.focus({ preventScroll: true });
    else returnRef.current?.focus({ preventScroll: true });
  }, [transitioning]);

  // Rendered into <body>: inside the chapter, a parent's animation
  // (transform) made "fixed" stick to that parent instead of the screen, so
  // the room opened under the header with its top cut off.
  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="listening-room-title"
      tabIndex={-1}
      className="fixed inset-0 z-[70] bg-cream overflow-y-auto visible-scrollbar focus:outline-none"
    >
      {transitioning ? (
        <div className="h-full flex flex-col items-center justify-center px-8">
          <p
            className="font-sans text-[10px] uppercase tracking-[0.25em] font-semibold fade-up"
            style={{ color: accentColor }}
          >
            {t("interlude_title")}
          </p>
          <h2
            id="listening-room-title"
            className="font-display italic text-2xl text-ink mt-3 fade-up text-center font-normal"
            style={{ animationDelay: "300ms" }}
          >
            {t(atmosphere.titleKey)}
          </h2>
        </div>
      ) : (
        <div className="min-h-full px-6 py-10 max-w-md mx-auto">
          <button
            ref={returnRef}
            onClick={onClose}
            className={`font-sans text-[11px] text-clay mb-8 min-h-[24px] ${keyboardInUse ? "" : "outline-none"}`}
          >
            ← {t("return_to_todays_edit")}
          </button>

          <div className="fade-up">
            <p className="font-sans text-[10px] uppercase tracking-[0.14em] font-semibold" style={{ color: accentColor }}>
              {t("todays_atmosphere_title")}
            </p>
            <h2 id="listening-room-title" className="font-display italic text-3xl text-ink mt-2 font-normal">{t(atmosphere.titleKey)}</h2>
          </div>

          <div className="fade-up mt-10" style={{ animationDelay: "150ms" }}>
            <h3 className="font-sans text-[10px] uppercase tracking-[0.14em] font-semibold text-clay mb-3">
              {t("editorial_notes_title")}
            </h3>
            {atmosphere.descriptionKeys.map((key, i) => (
              <p key={i} className="font-display italic text-[15px] text-ink leading-loose">
                {t(key)}
              </p>
            ))}
          </div>

          <div className="fade-up mt-10" style={{ animationDelay: "300ms" }}>
            <h3 className="font-sans text-[10px] uppercase tracking-[0.14em] font-semibold text-clay mb-3">
              {t("listening_nearby_title")}
            </h3>
            <div className="space-y-1.5">
              {sound.artists.map((artist) => (
                <p key={artist} className="font-sans text-[13px] text-ink">{artist}</p>
              ))}
            </div>
            <div className="mt-5">
              <SoundPicker lang={lang} accent={accentColor} />
            </div>
          </div>

          <div className="fade-up mt-10" style={{ animationDelay: "450ms" }}>
            <h3 className="font-sans text-[10px] uppercase tracking-[0.14em] font-semibold text-clay mb-3">
              {t("reading_nearby_title")}
            </h3>
            {/* One novel, one non-fiction, one business book, new each day. */}
            <BookShelf books={books} />
            <div className="space-y-4">
              {books.map((book) => (
                <div key={book.title}>
                  <p className="font-sans text-[13px] text-ink font-medium">{book.author}</p>
                  <p className="font-display italic text-[13px] text-ink/80">{book.title}</p>
                  <p className="font-sans text-[11px] text-clay mt-0.5">{bookTag(book, lang)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="fade-up mt-10" style={{ animationDelay: "600ms" }}>
            <a
              href={soundSearchUrl(sound)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block border border-line rounded-full px-5 py-2.5 font-sans text-[12px] text-ink"
              style={{ borderColor: accentColor }}
            >
              {t("continue_listening_label")}
              <span className="sr-only"> {t("a11y_opens_spotify")}</span>
            </a>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
