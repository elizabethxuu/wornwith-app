import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./_loadTs.mjs";

test("care questions are recognised in English, French and Portuguese", async () => {
  const { isCareQuestion } = await loadTs("lib/careAnswer");
  for (const q of [
    "How do I keep my coat looking new?",
    "How do I keep this looking new?",
    "Can I wash it?",
    "how should I store it in summer",
    "Comment garder mon manteau comme neuf ?",
    "Comment entretenir la laine ?",
    "Como mantenho meu casaco como novo?",
    "Posso lavar o casaco?",
    "What can I do to improve my coat?",
    "Comment améliorer mon manteau ?",
  ]) assert.ok(isCareQuestion(q), q);
});

test("the other Ask questions are not taken for care questions", async () => {
  const { isCareQuestion } = await loadTs("lib/careAnswer");
  for (const q of [
    "What should I wear today?",
    "What haven't I worn in a while?",
    "What's ready to wear right now?",
    "Que devrais-je porter aujourd'hui ?",
    "O que devo vestir hoje?",
  ]) assert.ok(!isCareQuestion(q), q);
});

test("resold pieces are never suggested", async () => {
  const { pickAlternatives, pickFeaturedItem } = await loadTs("lib/todaysEdit");
  const wardrobe = [
    { name: "Black Wool Coat", tag: "DPP", worn: "18×", note: "" },
    { name: "Silk Slip Dress", tag: null, worn: "7×", note: "", resold: true },
    { name: "Linen Trousers", tag: null, worn: "2×", note: "", resold: true },
    { name: "Cotton Shirt", tag: null, worn: "3×", note: "" },
  ];
  assert.deepEqual(pickAlternatives(wardrobe, "Black Wool Coat").map((i) => i.name), ["Cotton Shirt"]);
  const warm = { tempF: 80, precipProbability: 0, windMph: 3, humidity: 40, morningTempF: 75, afternoonTempF: 82, eveningTempF: 76, rainLikely: false };
  assert.equal(pickFeaturedItem(wardrobe, warm).name, "Cotton Shirt");
});
