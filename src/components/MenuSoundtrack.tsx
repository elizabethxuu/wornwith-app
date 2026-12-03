import { useEffect, useMemo, useRef, useState } from "react";
import { AudioLines, Play, Pause, CloudRain, Wind, Droplets, MapPin, ArrowUpRight } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import { fetchWeather, type WeatherData } from "../lib/todaysEdit";
import { getTimeOfDay, selectAtmosphere } from "../lib/interlude";
import { soundFor, soundSearchUrl } from "../lib/soundtrack";
import { SoundPicker, useGenre } from "./SoundPicker";
import { getCurrentSeason } from "../lib/careRecommendation";
import { loadSpotifyApi, type SpotifyController } from "../lib/spotifyEmbed";

// The menu's Today's Soundtrack card. It reads the forecast on its own only
// when location access was already granted, so opening the menu never
// triggers a permission prompt; the "Show today's weather" tap can.
export default function MenuSoundtrack({ onEnterRoom }: { onEnterRoom: () => void }) {
  const { t, lang } = useLanguage();
  const [menuWeather, setMenuWeather] = useState<WeatherData | null>(null);
  useEffect(() => {
    if (menuWeather || !navigator.permissions?.query) return;
    let live = true;
    navigator.permissions
      .query({ name: "geolocation" as PermissionName })
      .then((p) => (p.state === "granted" ? fetchWeather() : null))
      .then((w) => { if (live && w) setMenuWeather(w); })
      .catch(() => {});
    return () => { live = false; };
  }, [menuWeather]);
  // Asked for from the card itself, so this is the one place the menu may
  // trigger the location prompt: only on a tap.
  const [weatherAsked, setWeatherAsked] = useState(false);
  const askWeather = () => {
    setWeatherAsked(true);
    fetchWeather().then((w) => { if (w) setMenuWeather(w); else setWeatherAsked(false); }).catch(() => setWeatherAsked(false));
  };

  // Play: Spotify's embed player, started from the button tap. It lives in
  // the card, so closing the menu stops it.
  const [roomChoiceOpen, setRoomChoiceOpen] = useState(false);
  const [playerOn, setPlayerOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const playerEl = useRef<HTMLDivElement>(null);
  const playerCtl = useRef<SpotifyController | null>(null);
  useEffect(() => () => { playerCtl.current?.destroy(); playerCtl.current = null; }, []);

  const menuAtmosphere = selectAtmosphere(getCurrentSeason(), getTimeOfDay(), menuWeather?.rainLikely ?? false);
  const menuTemp = menuWeather
    ? lang === "en"
      ? `${menuWeather.tempF}°`
      : `${Math.round(((menuWeather.tempF - 32) * 5) / 9)}°`
    : null;
  const menuWind = menuWeather
    ? lang === "en" ? `${menuWeather.windMph} mph` : `${Math.round(menuWeather.windMph * 1.609)} km/h`
    : null;

  // Today's atmosphere, in the listener's own sound (Mix, Rap, House...).
  const [genre] = useGenre();
  const sound = useMemo(() => soundFor(menuAtmosphere, genre), [menuAtmosphere, genre]);
  const menuArtist = sound.spotifyArtist;
  const artistId = menuArtist?.id;
  // A new sound replaces whatever was playing.
  useEffect(() => {
    playerCtl.current?.destroy();
    playerCtl.current = null;
    setPlayerOn(false);
    setPlaying(false);
  }, [artistId]);
  useEffect(() => {
    if (!playerOn || !artistId || playerCtl.current || !playerEl.current) return;
    let live = true;
    const el = document.createElement("div");
    playerEl.current.appendChild(el);
    loadSpotifyApi()
      .then((api) => {
        if (!live) return;
        api.createController(el, { uri: `spotify:artist:${artistId}`, width: "100%", height: 80 }, (ctl) => {
          if (!live) { ctl.destroy(); return; }
          playerCtl.current = ctl;
          ctl.addListener("ready", () => ctl.play());
          ctl.addListener("playback_update", (e) => setPlaying(!e.data.isPaused));
        });
      })
      .catch(() => { if (live) { setPlayerOn(false); setPlaying(false); window.open(soundSearchUrl(sound), "_blank", "noopener"); } });
    return () => { live = false; };
  }, [playerOn, artistId, sound]);

  const onPlay = () => {
    if (!menuArtist) { window.open(soundSearchUrl(sound), "_blank", "noopener"); return; }
    if (playerCtl.current) { playerCtl.current.togglePlay(); return; }
    setPlayerOn(true);
    setPlaying(true);
  };


  return (
    <>
    {/* Today's soundtrack: the Listening Room's pick for right now
        (season, time of day and rain), on the Ask card's film
        backdrop. Weather sits on top; the card asks Room or
        Spotify; play starts the artist right here. */}
    <div className="menu-ai-card relative rounded-[22px] p-4 mb-8">
      <span aria-hidden="true" className="absolute inset-0 rounded-[22px] overflow-hidden" style={{ backgroundColor: "#16110F", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.09)" }}>
        <span className="absolute inset-0 bg-cover bg-center scale-110" style={{ backgroundImage: "url(/images/overview-hero.webp)", filter: "blur(16px) brightness(0.5) saturate(0.9)" }} />
        <span className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(22,17,15,0.25), rgba(22,17,15,0.8))" }} />
      </span>
      <div className="relative flex items-center gap-3 pb-3 mb-3 border-b border-white/10 font-sans text-[11px] text-white/70 min-h-[22px]">
        {menuWeather ? (
          <>
            <span className="font-display italic text-[20px] leading-none text-white">{menuTemp}</span>
            <span className="flex items-center gap-1"><CloudRain size={12} strokeWidth={1.6} />{t("menu_weather_rain").replace("{n}", String(menuWeather.precipProbability))}</span>
            <span className="flex items-center gap-1"><Wind size={12} strokeWidth={1.6} />{t("menu_weather_wind").replace("{n}", menuWind ?? "")}</span>
            <span className="hidden min-[380px]:flex items-center gap-1"><Droplets size={12} strokeWidth={1.6} />{t("menu_weather_humidity").replace("{n}", String(menuWeather.humidity))}</span>
          </>
        ) : (
          <button onClick={askWeather} disabled={weatherAsked} className="flex items-center gap-1.5 text-white/75 disabled:opacity-60">
            <MapPin size={12} strokeWidth={1.6} />{t("menu_weather_locate")}
          </button>
        )}
      </div>
      <button
        onClick={() => setRoomChoiceOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${t("menu_soundtrack_label")}: ${t(menuAtmosphere.titleKey)}, ${sound.artists.join(", ")}`}
        className="relative w-full text-left flex items-center gap-3"
      >
        <span aria-hidden="true" className="relative w-12 h-12 shrink-0">
          <span className="menu-record"><span className="menu-record-label"><img src="/images/wornwith-logo-sm.webp" alt="" /></span></span>
        </span>
        <span aria-hidden="true" className="min-w-0 leading-tight">
          <span className="block font-sans text-[9px] uppercase tracking-[0.22em] text-[#FF4D9D] truncate">{t("menu_soundtrack_label")}</span>
          <span className="block font-display italic text-[19px] text-white mt-1 truncate">{t(menuAtmosphere.titleKey)}</span>
          <span className="block font-sans text-[11px] text-white/60 mt-0.5 truncate">{sound.artists.join(" · ")}</span>
        </span>
      </button>
      <div className="relative mt-3.5 flex items-center gap-2">
        <button
          onClick={() => setRoomChoiceOpen(true)}
          aria-haspopup="dialog"
          className="flex-1 min-w-0 flex items-center gap-3 rounded-full pl-4 pr-3 py-2.5 text-left"
          style={{ background: "rgba(255,255,255,0.08)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14)" }}
        >
          <span className="flex-1 min-w-0 font-sans text-[13px] text-white/80 truncate">{t("enter_listening_room")}</span>
          <span aria-hidden="true" className={`menu-ai-wave ${playing ? "" : "is-still"}`}><i /><i /><i /><i /><i /></span>
        </button>
        <button
          onClick={onPlay}
          aria-pressed={playing}
          aria-label={playing ? t("menu_pause") : t("menu_play_artist").replace("{artist}", menuArtist?.name ?? sound.artists[0])}
          className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center bg-[#FF4D9D] text-white active:scale-95 transition-transform"
        >
          {playing ? <Pause size={16} strokeWidth={1.8} fill="currentColor" /> : <Play size={16} strokeWidth={1.8} fill="currentColor" className="translate-x-[1px]" />}
        </button>
      </div>
      {playerOn && <div ref={playerEl} className="relative mt-3 rounded-[12px] overflow-hidden min-h-[80px]" />}
    </div>
    {roomChoiceOpen && (
      <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40 fade-up" onClick={() => setRoomChoiceOpen(false)}>
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("menu_room_or_spotify")}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-paper rounded-t-[24px] px-5 pt-5 pb-[max(env(safe-area-inset-bottom),1.25rem)]"
        >
          <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-clay">{t("menu_soundtrack_label")}</p>
          <p className="font-display italic text-[1.5rem] leading-tight text-ink mt-1 mb-4">{t("menu_room_or_spotify")}</p>
          <div className="mb-5">
            <SoundPicker lang={lang} />
          </div>
          <button
            autoFocus
            onClick={() => { setRoomChoiceOpen(false); onEnterRoom(); }}
            className="w-full flex items-center justify-between rounded-full px-5 py-3.5 bg-ink text-paper font-sans text-[14px]"
          >
            {t("enter_listening_room")}<AudioLines size={16} strokeWidth={1.6} />
          </button>
          <a
            href={soundSearchUrl(sound)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setRoomChoiceOpen(false)}
            className="mt-2.5 w-full flex items-center justify-between rounded-full px-5 py-3.5 border border-line text-ink font-sans text-[14px]"
          >
            {t("menu_go_spotify")}<ArrowUpRight size={16} strokeWidth={1.6} />
          </a>
          <button onClick={() => setRoomChoiceOpen(false)} className="mt-2 w-full py-3 font-sans text-[12px] uppercase tracking-[0.2em] text-clay">
            {t("cancel_label")}
          </button>
        </div>
      </div>
    )}
    </>
  );
}
