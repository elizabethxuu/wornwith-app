import { useState, useEffect } from "react";
import { loadable } from "../lib/loadable";
import { Card, useMountReveal, ShareSheet } from "../components/UI";
import { useChapterColor } from "../lib/chapterColor";
import { loadWardrobe, saveWardrobe, logWardrobeEvent } from "../lib/persistence";
import { GARMENT } from "../lib/garment";
import { useLanguage } from "../lib/i18n";

// The map library is large and only this screen needs it, so it loads on
// demand. Without a connection it says so, and fills in once one returns.
const JourneyMap = loadable(() => import("../components/JourneyMap").then((m) => m.default), {
  loading: <div className="w-full mb-4" style={{ minHeight: 340 }} aria-hidden="true" />,
  offline: (retry) => <MapOffline retry={retry} />,
});

function MapOffline({ retry }: { retry: () => void }) {
  const { t } = useLanguage();
  return (
    <div className="w-full mb-4 rounded-2xl border border-line bg-paper flex flex-col items-center justify-center gap-3 px-6 text-center" style={{ minHeight: 340 }}>
      <p className="font-display italic text-[20px] text-ink">{t("map_offline")}</p>
      <button
        onClick={(e) => { e.stopPropagation(); retry(); }}
        className="rounded-full border border-line px-5 py-2.5 font-sans text-[12px] text-ink"
      >
        {t("try_again")}
      </button>
    </div>
  );
}
import { Sparkles, Share, Bookmark } from "lucide-react";


/* 10: THE STORY BEHIND IT */
export function StoryBehindIt() {
  const { t } = useLanguage();
  const storyColor = useChapterColor();
  const [savedToWardrobe, setSavedToWardrobe] = useState(false);
  const [shareSheetOpen, setShareSheetOpen] = useState(false);

  const handleSaveToWardrobe = () => {
    const items = loadWardrobe();
    const alreadySaved = items.some((it) => it.name === GARMENT.name);
    if (!alreadySaved) {
      const newItem = { name: GARMENT.name, tag: "DPP", worn: GARMENT.timesWorn, note: "Saved from passport", brand: GARMENT.brand };
      const updated = [...items, newItem];
      saveWardrobe(updated);
      logWardrobeEvent(newItem);
    }
    setSavedToWardrobe(true);
  };

  const { stepStyle: reveal } = useMountReveal();
  // Half the original pacing, so the card never sits empty while someone scrolls.
  const storyReveal = (from: string, delay: number, dur: number) => reveal(from, Math.round(delay * 0.5), dur);
  const [sparklePlayed, setSparklePlayed] = useState(false);
  const [sparkleStart, setSparkleStart] = useState(false);

  // The sparkle needs its own delay synced to when the Story card actually
  // becomes visible, a CSS animation on a still-invisible element (parent
  // opacity: 0) runs to completion unseen, so without this it would
  // already be over by the time anyone could see it.
  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;
    const timer = setTimeout(() => setSparkleStart(true), 915);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="h-full px-5 py-6 md:py-12 fade-up">
      <JourneyMap />
      <div style={storyReveal("translateY(16px)", 1330, 500)}>
        <Card>
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles
              size={13}
              style={{ color: storyColor }}
              className={sparkleStart && !sparklePlayed ? "icon-sparkle-once" : ""}
              onAnimationEnd={() => setSparklePlayed(true)}
            />
            <p
              className="text-[10px] font-sans font-semibold text-clay uppercase tracking-wide"
              style={{ ...storyReveal("translateY(6px)", 2110, 300) }}
            >
              {t("story_behind_it")}
            </p>
          </div>
          <p className="font-display italic text-[15px] text-ink leading-relaxed" style={storyReveal("translateY(6px)", 2410, 300)}>
            {t("story_sentence_1")}
          </p>
          <p className="font-display italic text-[15px] text-ink leading-relaxed" style={storyReveal("translateY(6px)", 2530, 300)}>
            {t("story_sentence_2")}
          </p>
          <p className="font-display italic text-[15px] text-ink leading-relaxed" style={storyReveal("translateY(6px)", 2650, 300)}>
            {t("story_sentence_3")}
          </p>
          <p className="font-display italic text-[15px] text-ink leading-relaxed mt-3" style={storyReveal("translateY(6px)", 2770, 300)}>
            {t("story_p2")}
          </p>
          <p className="font-display italic text-[13px] text-ink mt-3" style={storyReveal("translateY(6px)", 2890, 300)}>
            {t("crafted_to_last")}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mt-4">
        <button
          onClick={handleSaveToWardrobe}
          disabled={savedToWardrobe}
          className="btn-primary px-2"
          style={storyReveal("translateY(8px)", 3190, 200)}
        >
          <Bookmark size={14} strokeWidth={1.5} />
          {savedToWardrobe ? t("saved") : t("save_to_wardrobe")}
        </button>
        <button
          onClick={() => setShareSheetOpen(true)}
          className="btn-secondary px-2"
          style={storyReveal("translateY(8px)", 3290, 200)}
        >
          <Share size={14} strokeWidth={1.5} />
          {t("share_passport")}
        </button>
      </div>
      <ShareSheet open={shareSheetOpen} onClose={() => setShareSheetOpen(false)} />
    </div>
  );
}
