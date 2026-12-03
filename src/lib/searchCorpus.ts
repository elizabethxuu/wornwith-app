// Everything the header search can find, chapter by chapter: the text of each
// chapter (from the generated key list) in the reader's language, plus record
// details that aren't translated (codes, the audit reference). Loaded only
// when search opens.
import { SEARCH_KEYS, SEARCH_RAW } from "./searchKeys.generated";
import { PASSPORT_ID, SUPPLY_CHAIN, ETHICAL_AUDIT } from "./passportRecord";
import type { TranslationKey } from "./i18n";
import type { ChapterTexts } from "./searchChapters";
export { searchChapters } from "./searchChapters";

const RECORD_TEXTS: Record<number, string[]> = {
  1: [`Passport record ${PASSPORT_ID}`],
  3: [
    ...SUPPLY_CHAIN.map((s) => `${s.place} ${s.code}`),
    `${ETHICAL_AUDIT.citedReference.issuer} ${ETHICAL_AUDIT.citedReference.id}`,
  ],
};

export function buildCorpus(
  t: (key: TranslationKey) => string,
  labels: Record<number, TranslationKey>,
): ChapterTexts[] {
  return Object.entries(SEARCH_KEYS)
    .map(([ch, keys]) => {
      const screen = Number(ch);
      return {
        screen,
        label: t(labels[screen]),
        texts: [...keys.map((k) => t(k)), ...(SEARCH_RAW[screen] ?? []), ...(RECORD_TEXTS[screen] ?? [])].filter((s) => typeof s === "string" && s.length > 1),
      };
    })
    .filter((c) => labels[c.screen]);
}
