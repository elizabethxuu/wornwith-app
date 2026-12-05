import { Eyebrow, ExpandableCard, SignedRecordLink } from "../components/UI";
import { useLanguage } from "../lib/i18n";
import { loadable } from "../lib/loadable";

// The carbon ring and the comparison chart, loaded with the chapter.
const CarbonCharts = loadable(() => import("../components/CarbonCharts").then((m) => m.default), { loading: <div className="h-[560px]" /> });


/* 8: SUSTAINABILITY METRICS */
export function SustainabilityMetrics() {
  const { t } = useLanguage();
  return (
    <div className="h-full px-5 py-6 md:py-12 fade-up">
      <Eyebrow>{t("sustainability")}</Eyebrow>
      <h2 className="font-display italic text-[1.9rem] md:text-[2.6rem] text-ink mt-1">{t("impact_metrics")}</h2>
      <p className="text-[13px] md:text-[16px] text-clay font-sans mt-1.5 md:mt-2 max-w-[34rem]">{t("impact_supporting_line")}</p>
      <p className="text-[12px] md:text-[13px] text-clay font-sans mt-2 mb-6 md:mb-8 leading-relaxed max-w-[34rem]">{t("impact_illustrative_note")}</p>
      <CarbonCharts />

      <ExpandableCard
        title={t("env_performance_title")}
        bodyText={t("env_performance_body")}
      >
        <ul className="space-y-2 mb-1">
          {[
            [t("env_metric_carbon_value"), t("env_metric_carbon")],
            [t("env_metric_recyclable_value"), t("env_metric_recyclable")],
            [t("env_metric_renewable_value"), t("env_metric_renewable")],
            [t("env_metric_sourced_value"), t("env_metric_sourced")],
            [t("env_metric_water_value"), t("env_metric_water")],
            [t("env_metric_service_value"), t("env_metric_service")],
          ].map(([value, label]) => (
            <li key={label} className="flex items-baseline gap-2 font-sans text-[12px] text-ink/85">
              <span className="shrink-0 w-1 h-1 rounded-full bg-[#8E6B72] translate-y-[-3px]" />
              <span>
                <span className="font-semibold text-ink">{value}</span> {label}
              </span>
            </li>
          ))}
        </ul>
      </ExpandableCard>
      <SignedRecordLink subKey="sr_sub_environment" />
    </div>
  );
}
