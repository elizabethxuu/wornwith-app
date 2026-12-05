import { Fragment } from "react";
import { Eyebrow, ExpandableCard, StatusChip, SignedRecordLink } from "../components/UI";
import { useLanguage } from "../lib/i18n";
import { loadable } from "../lib/loadable";
import { JOURNEY, ETHICAL_AUDIT, CHEMICAL_COMPLIANCE, PASSPORT_RECORD } from "../lib/passportRecord";

// The recycled share, read from the record's composition ("70% Recycled Wool").
const recycledShare = PASSPORT_RECORD.product.composition.match(/\d+%/)?.[0] ?? "";
import type { TranslationKey } from "../lib/i18n";

// Where its journey reached its owner: the Paris boutique, loaded with the chapter.
const ParisBoutique = loadable(() => import("../components/ParisBoutique").then((m) => m.default), { loading: <div className="-mx-5 md:mx-0 mb-7 md:mb-9 aspect-[16/9]" /> });

// The four stops and their attestations on Base, loaded with the chapter.
const CustodyChain = loadable(() => import("../components/CustodyChain").then((m) => m.default), {
  loading: <div className="h-[150px]" />,
});

const RESULT_KEY: Record<string, TranslationKey> = {
  passed: "passed",
  grade_a: "grade_a",
  no_test_report_on_file: "reach_info_value",
  placeholder: "economic_operator_value",
};


/* 6: SUPPLY CHAIN */
export function SupplyChain() {
  const { t, lang } = useLanguage();
  return (
    <div className="h-full px-5 py-6 md:py-12 fade-up">
      <Eyebrow>{t("supply_chain")}</Eyebrow>
      <h2 className="font-display italic text-[1.9rem] md:text-[2.6rem] leading-tight text-ink mt-1.5">{t("who_made_it")}</h2>
      <p className="text-[13px] md:text-[16px] text-clay font-sans mt-1.5 md:mt-2 max-w-[34rem]">{t("supply_chain_supporting_line")}</p>
      <CustodyChain />
      <dl className="grid grid-cols-3 mt-8 md:mt-10 mb-10 md:mb-12">
        {[[String(JOURNEY.countries), t("countries").toLocaleLowerCase()], [`${JOURNEY.distanceKm.toLocaleString(lang === "fr" ? "fr-FR" : lang === "pt" ? "pt-PT" : "en-GB")} km`, t("traveled")], [recycledShare, t("stat_recycled")]].map(([v, l], i) => (
          <div key={l} className={`flex flex-col-reverse items-center text-center px-2 ${i > 0 ? "border-l border-line" : ""}`}>
            <dt className="mt-2 font-sans text-[11px] md:text-[13px] text-clay">{l}</dt>
            <dd className="font-display italic text-[28px] md:text-[38px] leading-none text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      {/* The journey ends in Paris, so the boutique closes it. */}
      <ParisBoutique />

      <ExpandableCard title={t("ethical_audit")} meta={<StatusChip status="pending" />} footerText={`${t("audit_source_note")} ${t("audit_disclosure")}`}>
        <div className="grid grid-cols-[1fr,auto] gap-y-2.5 gap-x-4 font-sans text-[13px] items-center">
          {ETHICAL_AUDIT.results.map((r) => (
            <Fragment key={r.criterion}>
              <span className="text-clay">{t(r.criterion)}</span>
              <span className="text-ink text-right">{t(RESULT_KEY[r.result])}</span>
            </Fragment>
          ))}
        </div>
      </ExpandableCard>

      <ExpandableCard title={t("chemical_compliance")} meta={<StatusChip status="unavailable" />} footerText={`${t("chemical_source_note")} ${t("economic_operator_note")}`}>
        <div className="grid grid-cols-[1fr,auto] gap-y-2.5 gap-x-4 font-sans text-[13px] items-start">
          <span className="text-clay">{t("reach_info")}</span>
          <span className="text-ink text-right">{t(RESULT_KEY[CHEMICAL_COMPLIANCE.reach.result])}</span>
          <span className="text-clay">{t("economic_operator")}</span>
          <span className="text-ink text-right">{t(RESULT_KEY[CHEMICAL_COMPLIANCE.economicOperator.result])}</span>
        </div>
      </ExpandableCard>

      <ExpandableCard
        title={t("manufacturing_card_title")}
        rows={[
          [t("manufacturing_mill_label"), t("manufacturing_mill_value")],
          [t("manufacturing_family_label"), t("manufacturing_family_value")],
          [t("manufacturing_since_label"), t("manufacturing_since_value")],
          [t("manufacturing_renewable_label"), t("manufacturing_renewable_value")],
        ]}
      />

      <div className="mt-6"><SignedRecordLink subKey="sr_sub_materials" /></div>
    </div>
  );
}
