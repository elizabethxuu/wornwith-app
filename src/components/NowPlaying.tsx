import { useEffect, useRef, useState } from "react";
import { Pause, Play, X, ChevronUp } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import { loadSpotifyApi, type SpotifyController } from "../lib/spotifyEmbed";
import { NP_TOGGLE, setPlaying, stopPlayback, togglePlayback, useNowPlaying } from "../lib/nowPlaying";

// The soundtrack that keeps playing. Mounted once at the app root while a
// track is loaded, so closing the menu or turning a chapter never stops it.
// A small dark pill in the corner: the record turns while it plays; pause,
// show the Spotify player, or stop.

const COPY = {
  en: { now: "Now playing", pause: "Pause", play: "Play", stop: "Stop the music", show: "Show player", hide: "Hide player" },
  fr: { now: "En écoute", pause: "Pause", play: "Lecture", stop: "Arrêter la musique", show: "Afficher le lecteur", hide: "Masquer le lecteur" },
  pt: { now: "A tocar", pause: "Pausar", play: "Tocar", stop: "Parar a música", show: "Mostrar leitor", hide: "Ocultar leitor" },
} as const;

export default function NowPlaying() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const { track, playing } = useNowPlaying();
  const host = useRef<HTMLDivElement>(null);
  const ctl = useRef<SpotifyController | null>(null);
  const [open, setOpen] = useState(false);

  // One Spotify player per track; it starts on its own once ready.
  useEffect(() => {
    if (!track || !host.current) return;
    let live = true;
    const el = document.createElement("div");
    host.current.replaceChildren(el);
    loadSpotifyApi()
      .then((api) => {
        if (!live) return;
        api.createController(el, { uri: track.uri, width: "100%", height: 80 }, (controller) => {
          if (!live) { controller.destroy(); return; }
          ctl.current = controller;
          controller.addListener("ready", () => controller.play());
          controller.addListener("playback_update", (e) => setPlaying(!e.data.isPaused));
        });
      })
      .catch(() => {
        if (!live) return;
        window.open(track.fallbackUrl, "_blank", "noopener");
        stopPlayback();
      });
    return () => {
      live = false;
      ctl.current?.destroy();
      ctl.current = null;
    };
  }, [track]);

  useEffect(() => {
    const onToggle = () => ctl.current?.togglePlay();
    window.addEventListener(NP_TOGGLE, onToggle);
    return () => window.removeEventListener(NP_TOGGLE, onToggle);
  }, []);

  if (!track) return null;
  return (
    <div
      role="region"
      aria-label={`${c.now}: ${track.title}, ${track.artist}`}
      className="fixed z-40 left-3 bottom-[calc(max(env(safe-area-inset-bottom),0px)+4.75rem)] w-[min(320px,calc(100vw-1.5rem))] rounded-[20px] text-white fade-up"
      style={{ background: "rgba(22,17,15,0.92)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1), 0 18px 40px -18px rgba(0,0,0,0.55)", backdropFilter: "blur(14px)" }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-3 pl-2.5 pr-2 py-2">
        <img
          src="/images/soundtrack-record.webp"
          alt=""
          width={36}
          height={36}
          className={`w-9 h-9 rounded-full shrink-0 now-spin ${playing ? "" : "is-paused"}`}
        />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block font-sans text-[8.5px] uppercase tracking-[0.22em] text-[#FF4D9D]">{c.now}</span>
          <span className="block font-display italic text-[15px] truncate">{track.title}</span>
          <span className="block font-sans text-[10.5px] text-white/60 truncate">{track.artist}</span>
        </span>
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={playing ? c.pause : c.play}
          aria-pressed={playing}
          className="w-9 h-9 rounded-full flex items-center justify-center bg-[#FF4D9D] text-white shrink-0 active:scale-95 transition-transform"
        >
          {playing ? <Pause size={14} strokeWidth={1.8} fill="currentColor" /> : <Play size={14} strokeWidth={1.8} fill="currentColor" className="translate-x-[1px]" />}
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? c.hide : c.show}
          aria-expanded={open}
          className="w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white shrink-0"
        >
          <ChevronUp size={15} strokeWidth={1.75} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <button type="button" onClick={stopPlayback} aria-label={c.stop} className="w-8 h-8 rounded-full flex items-center justify-center text-white/60 hover:text-white shrink-0">
          <X size={14} strokeWidth={1.75} />
        </button>
      </div>
      {/* The Spotify player itself: tucked away until asked for, but always
          in the page so it keeps playing. */}
      <div className={`overflow-hidden transition-[height] duration-300 ${open ? "h-[88px]" : "h-0"}`}>
        <div ref={host} className="px-2 pb-2 rounded-[12px] overflow-hidden" />
      </div>
    </div>
  );
}
