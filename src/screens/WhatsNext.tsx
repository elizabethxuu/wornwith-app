import { useState } from "react";
import { Eyebrow, Card, EmptyState } from "../components/UI";
import { useLanguage } from "../lib/i18n";
import { loadable } from "../lib/loadable";
import { MapPinOff } from "lucide-react";


// One coat, many lives: the thread and the per-wear slider, loaded with the chapter.
const NextChooser = loadable(() => import("../components/NextChooser").then((m) => m.default), { loading: <div className="min-h-[600px] md:min-h-[640px] rounded-[22px] bg-ink/[0.05]" /> });
const LifeThread = loadable(() => import("../components/LifeThread").then((m) => m.default), { loading: <div className="h-[420px] mb-5" /> });

/* 9: WHAT'S NEXT */
export function WhatsNext() {
  const { t } = useLanguage();
  const [locationQuery, setLocationQuery] = useState<string | null>(null);
  const [manualLocation, setManualLocation] = useState("");

  const options = [
    {
      title: t("resell"),
      sub: "Vestiaire Collective",
      href: "https://www.vestiairecollective.com",
    },
    {
      title: t("thrift"),
      sub: t("donate_locally"),
      searchTerm: "thrift store donation near me",
    },
    {
      title: t("repair"),
      sub: t("find_tailor"),
      searchTerm: "tailor clothing repair near me",
    },
    {
      title: t("recycle"),
      sub: t("return_to_cos"),
      href: "https://www.cos.com",
    },
  ];

  const handleLocationAction = (searchTerm: string) => {
    if (!navigator.geolocation) {
      setLocationQuery(searchTerm);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        window.open(
          `https://www.google.com/maps/search/${encodeURIComponent(searchTerm)}/@${pos.coords.latitude},${pos.coords.longitude},14z`,
          "_blank"
        );
      },
      () => setLocationQuery(searchTerm),
      { timeout: 6000 }
    );
  };

  const submitManualLocation = () => {
    if (!locationQuery || !manualLocation.trim()) return;
    window.open(
      `https://www.google.com/maps/search/${encodeURIComponent(`${locationQuery} near ${manualLocation}`)}`,
      "_blank"
    );
    setLocationQuery(null);
    setManualLocation("");
  };

  if (locationQuery) {
    return (
      <EmptyState
        icon={MapPinOff}
        eyebrow={t("location_error_eyebrow")}
        title={t("location_error_title")}
        subtitle={t("location_error_subtitle")}
      >
        <div className="flex items-center gap-2 mt-5 w-full max-w-[260px]">
          <input
            value={manualLocation}
            onChange={(e) => setManualLocation(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitManualLocation()}
            placeholder={t("city_postcode")}
            className="flex-1 border border-line rounded-full px-4 py-2.5 font-sans text-[12px] text-ink focus:outline-none focus:border-sage"
          />
        </div>
        <div className="flex gap-3 mt-3">
          <button
            onClick={submitManualLocation}
            className="bg-ink text-cream font-sans text-[12px] font-semibold px-5 py-2.5 rounded-full"
          >
            {t("search_button")}
          </button>
          <button
            onClick={() => { setLocationQuery(null); setManualLocation(""); }}
            className="font-sans text-[12px] text-clay px-2 py-2.5"
          >
            {t("back_button")}
          </button>
        </div>
      </EmptyState>
    );
  }

  return (
    <div className="h-full px-5 py-6 md:py-12 fade-up">
      <Eyebrow>{t("section_next_chapter")}</Eyebrow>
      <h2 className="font-display italic text-[1.9rem] md:text-[2.6rem] text-ink leading-tight mt-1">
        {t("ready_pass_on")}
      </h2>
      <p className="font-sans text-[13px] md:text-[16px] text-clay mt-1.5 md:mt-2 mb-5 md:mb-8 max-w-[34rem]">{t("choose_next")}</p>
      <div className="mb-6"><NextChooser options={options} onLocation={handleLocationAction} note={t("location_note")} /></div>
      <LifeThread />
      <Card className="mt-4">
        <Eyebrow>{t("why_brands_participate")}</Eyebrow>
        <p className="font-sans text-[11px] text-clay leading-relaxed mt-2">
          {t("brand_incentive_note")}
        </p>
      </Card>
    </div>
  );
}
