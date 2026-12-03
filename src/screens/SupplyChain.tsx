import { Fragment } from "react";
import { Eyebrow, ExpandableCard, StatusChip, SignedRecordLink } from "../components/UI";
import { useLanguage } from "../lib/i18n";
import { loadable } from "../lib/loadable";
import { JOURNEY, ETHICAL_AUDIT, CHEMICAL_COMPLIANCE, PASSPORT_RECORD } from "../lib/passportRecord";

// The recycled share, read from the record's composition ("70% Recycled Wool").
const recycledShare = PASSPORT_RECORD.product.composition.match(/\d+%/)?.[0] ?? "";
import type { TranslationKey } from "../lib/i18n";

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
  const { t } = useLanguage();
  return (
    <div className="h-full px-5 py-6 fade-up">
      <Eyebrow>{t("supply_chain")}</Eyebrow>
      <h2 className="font-display italic text-2xl text-ink mt-1">{t("who_made_it")}</h2>
      <p className="text-[12px] text-clay font-sans mt-1 mb-3">{t("supply_chain_supporting_line")}</p>
      <CustodyChain />
      <div className="grid grid-cols-3 gap-2 mb-5">
        {[[String(JOURNEY.countries), t("countries")], [`${JOURNEY.distanceKm.toLocaleString("en-US")} km`, t("traveled")], [recycledShare, t("stat_recycled")]].map(([v, l]) => (
          <div key={l} className="border-y border-line py-3 text-center">
            <p className="font-display italic text-[22px] leading-none text-ink">{v}</p>
            <p className="text-[9px] font-sans text-clay uppercase tracking-[0.18em] mt-1.5">{l}</p>
          </div>
        ))}
      </div>
      <ExpandableCard title={t("ethical_audit")} meta={<StatusChip status="pending" />} footerText={`${t("audit_source_note")} ${t("audit_disclosure")}`}>
        <div className="grid grid-cols-[1fr,auto] gap-y-2 gap-x-4 font-sans text-[12px] items-center">
          {ETHICAL_AUDIT.results.map((r) => (
            <Fragment key={r.criterion}>
              <span className="text-clay">{t(r.criterion)}</span>
              <span className="text-ink text-right">{t(RESULT_KEY[r.result])}</span>
            </Fragment>
          ))}
        </div>
      </ExpandableCard>

      <ExpandableCard title={t("chemical_compliance")} meta={<StatusChip status="unavailable" />} footerText={`${t("chemical_source_note")} ${t("economic_operator_note")}`}>
        <div className="grid grid-cols-[1fr,auto] gap-y-2 gap-x-4 font-sans text-[12px] items-start">
          <span className="text-clay">{t("reach_info")}</span>
          <span className="text-ink text-right text-[11px]">{t(RESULT_KEY[CHEMICAL_COMPLIANCE.reach.result])}</span>
          <span className="text-clay">{t("economic_operator")}</span>
          <span className="text-ink text-right text-[11px]">{t(RESULT_KEY[CHEMICAL_COMPLIANCE.economicOperator.result])}</span>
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

      <SignedRecordLink subKey="sr_sub_materials" />
    </div>
  );
}
