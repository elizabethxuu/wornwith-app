import { Eyebrow } from "../components/UI";
import { useLanguage } from "../lib/i18n";
import { loadable } from "../lib/loadable";

// Care: the reminders first, then the atelier (rituals, what wear does,
// pictured stories), then the AI photo check. Each loaded with the chapter.
const CareReminders = loadable(() => import("../components/CareReminders").then((m) => m.CareReminders), { loading: <div className="h-[300px] mb-6" /> });
const CareStudio = loadable(() => import("../components/CareStudio").then((m) => m.default), { loading: <div className="h-[900px]" /> });
const CarePicked = loadable(() => import("../components/CareStudio").then((m) => m.CarePicked), { loading: <div className="h-[520px]" /> });
const CareCheck = loadable(() => import("../components/CareCheck").then((m) => m.default));

/* 7: CARE TO EXTEND LIFE */
export function CareGuide() {
  const { t } = useLanguage();
  return (
    <div className="h-full px-5 py-6 md:py-12 fade-up">
      <Eyebrow>{t("care")}</Eyebrow>
      <h2 className="font-display italic text-[1.9rem] md:text-[2.6rem] text-ink leading-tight mt-1">
        {t("designed_years")}
      </h2>
      <p className="text-[13px] md:text-[16px] text-clay font-sans mt-1.5 md:mt-2 mb-5 max-w-[34rem]">{t("care_supporting_line")}</p>

      <CareReminders />

      <CarePicked />

      <div className="mt-10">
        <Eyebrow>{t("atelier_title")}</Eyebrow>
        <CareStudio
          wearLabels={[t("wears_5"), t("wears_30"), t("wears_100")]}
        />
      </div>

      <div id="care-check" className="mt-12 scroll-mt-20">
        <CareCheck />
      </div>
    </div>
  );
}
