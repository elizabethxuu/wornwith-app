// What Ask can answer about the coat, in English, French and Portuguese.
// Every answer comes from the coat's own passport (materials, journey, care
// guide, lifespan, next chapter), so Ask never says more than the passport.
// Topics are checked in order: the specific ones (washing, repair) before
// general care, so "Can I wash it?" gets the washing answer.

import { isCareQuestion } from "./careAnswer";
import type { TranslationKey } from "./i18n";

export type CoatTopic = "wash" | "repair" | "care" | "next" | "origin" | "lifespan" | "sustainability" | "materials";

const PATTERNS: [Exclude<CoatTopic, "care">, RegExp][] = [
  ["wash", /\bwash|laundry|dry[- ]?clean|washing machine|laver|lavage|pressing|lav[aá]|lavagem|lavanderia/],
  ["repair", /repair|\bmend|\bfix\b|\btear\b|\btorn\b|\bhole|button|\bseam|stitch|répar|recoudre|déchir|\btrou\b|bouton|couture|consert|reparo|rasg|furo|botão|costura/],
];

const LATER: [Exclude<CoatTopic, "care">, RegExp][] = [
  ["next", /\bsell|resell|donate|give (?:it )?away|recycl|done with|get rid|pass (?:it )?on|let (?:it )?go|revendre|vendre|donner|recycler|n'en veux plus|séparer|débarrasser|transmettre|vender|revender|doar|reciclar|não quiser mais|desfazer|passar adiante/],
  ["origin", /where.*(?:made|from)|made in|come from|origin|journey|supply chain|d'où|fabriqué|origine|provien|\bonde\b|fabricad|origem|feito em|de onde/],
  ["lifespan", /how long|lifespan|durab|will it last|does it last|combien de temps|durer|durée de vie|quanto tempo|durar|vida útil/],
  ["sustainability", /sustainab|\beco|écores|\bgreen\b|certif|ethic|\brws\b|\bgrs\b|carbon|environment|écolo|éthique|environnement|sustent|ecológ|ético|ambiente/],
  ["materials", /made of|material|fabric|composition|what.*wool|recycled wool|fait de|de quoi|matière|composé|tissu|do que|feito de|tecido|composição/],
];

export function coatTopic(raw: string): CoatTopic | null {
  const q = raw.toLowerCase();
  for (const [topic, re] of PATTERNS) if (re.test(q)) return topic;
  if (isCareQuestion(q)) return "care";
  for (const [topic, re] of LATER) if (re.test(q)) return topic;
  return null;
}

// Shown before the first question, so people can see what to ask.
export const STARTER_QUESTIONS: TranslationKey[] = [
  "ask_suggest_care",
  "ask_suggest_wear",
  "ask_suggest_origin",
  "ask_suggest_wash",
];
// Shown when a question can't be answered: everything Ask knows about.
export const ALL_QUESTIONS: TranslationKey[] = [
  "ask_suggest_care",
  "ask_suggest_wear",
  "ask_suggest_origin",
  "ask_suggest_materials",
  "ask_suggest_wash",
  "ask_suggest_repair",
  "ask_suggest_lifespan",
  "ask_suggest_next",
  "ask_suggest_ready",
];


// What to ask next, after an answer on each topic: the questions that
// naturally follow. "wardrobe" covers the outfit and readiness answers.
const FOLLOW_UPS: Record<CoatTopic | "wardrobe", TranslationKey[]> = {
  care: ["ask_suggest_wash", "ask_suggest_repair", "ask_suggest_lifespan"],
  wash: ["ask_suggest_care", "ask_suggest_repair", "ask_suggest_materials"],
  repair: ["ask_suggest_lifespan", "ask_suggest_next", "ask_suggest_care"],
  next: ["ask_suggest_sustainability", "ask_suggest_repair", "ask_suggest_origin"],
  origin: ["ask_suggest_materials", "ask_suggest_sustainability", "ask_suggest_care"],
  lifespan: ["ask_suggest_repair", "ask_suggest_care", "ask_suggest_next"],
  sustainability: ["ask_suggest_origin", "ask_suggest_next", "ask_suggest_materials"],
  materials: ["ask_suggest_origin", "ask_suggest_wash", "ask_suggest_sustainability"],
  wardrobe: ["ask_suggest_care", "ask_suggest_origin", "ask_suggest_ready"],
};

export function followUpsFor(topic: CoatTopic | "wardrobe"): TranslationKey[] {
  return FOLLOW_UPS[topic];
}
