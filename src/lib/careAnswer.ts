// Care questions for Ask ("How do I keep my coat looking new?"). The
// answer is built from the same care-guide lines the Care chapter shows,
// so Ask never says anything the passport doesn't already say.

// Matched against the lowercased question, in all three languages.
const CARE_PATTERN = new RegExp(
  [
    // English
    "\\bcare\\b", "look(?:ing)? new", "keep (?:it|this|my|the)", "\\bclean", "\\bwash", "\\bsteam",
    "\\bbrush", "\\biron", "\\bstore\\b", "\\bstoring", "\\bfold", "\\brepair", "\\bmaintain",
    "\\bpill(?:ing|s)?\\b", "\\bstain", "\\bmoth", "\\bimprove", "last longer", "\\bprotect",
    // French
    "entretenir", "entretien", "comme neuf", "nettoyer", "laver", "repasser", "brosser", "ranger", "réparer", "améliorer", "protéger",
    // Portuguese
    "cuidar", "cuidado", "como novo", "limpar", "lavar", "passar a ferro", "escovar", "guardar", "reparar", "melhorar", "proteger",
  ].join("|")
);

export function isCareQuestion(q: string): boolean {
  return CARE_PATTERN.test(q.toLowerCase());
}

// The care-guide lines, in the order they're spoken: everyday habits first.
export const CARE_ANSWER_KEYS = [
  "ritual_brushing_line1",
  "ritual_steaming_line1",
  "ritual_storage_line1",
  "ritual_repair_line1",
] as const;
