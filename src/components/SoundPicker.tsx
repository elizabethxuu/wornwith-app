import { useEffect, useState } from "react";
import { GENRES, genreLabel, yourSoundLabel, loadGenre, saveGenre, SOUND_CHANGED, type Genre } from "../lib/soundtrack";

// The listener's genre, shared by the menu card and the Listening Room.
export function useGenre(): [Genre, (g: Genre) => void] {
  const [genre, setGenre] = useState<Genre>(loadGenre);
  useEffect(() => {
    const on = (e: Event) => setGenre((e as CustomEvent<Genre>).detail);
    window.addEventListener(SOUND_CHANGED, on);
    return () => window.removeEventListener(SOUND_CHANGED, on);
  }, []);
  return [genre, saveGenre];
}

// A row of chips: Mix, Indie & folk, Rap, House, R&B & soul, Jazz, Piano & ambient.
export function SoundPicker({ lang, tone = "light", accent = "#2B2622" }: { lang: string; tone?: "light" | "dark"; accent?: string }) {
  const [genre, setGenre] = useGenre();
  const off = tone === "dark" ? "text-white/75 border-white/20" : "text-ink/75 border-line";
  return (
    <div role="radiogroup" aria-label={yourSoundLabel(lang)}>
      <p className={`font-sans text-[10px] uppercase tracking-[0.14em] font-semibold mb-2 ${tone === "dark" ? "text-white/60" : "text-clay"}`}>
        {yourSoundLabel(lang)}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {GENRES.map((g) => {
          const on = g === genre;
          return (
            <button
              key={g}
              role="radio"
              aria-checked={on}
              onClick={() => setGenre(g)}
              className={`font-sans text-[12px] rounded-full border px-3 py-1.5 transition-colors ${on ? "text-white border-transparent" : off}`}
              style={on ? { backgroundColor: accent } : undefined}
            >
              {genreLabel(g, lang)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
