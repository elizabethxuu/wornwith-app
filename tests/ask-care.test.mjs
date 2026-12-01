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

test("coat questions reach the right answer in all three languages", async () => {
  const { coatTopic } = await loadTs("lib/coatTopics");
  const cases = {
    wash: ["Can I wash it?", "Can I put it in the washing machine?", "Puis-je le laver ?", "Posso lavá-lo?"],
    repair: ["Can it be repaired?", "I lost a button", "Peut-il être réparé ?", "Ele pode ser consertado?"],
    care: ["How do I keep this looking new?", "How do I keep my coat looking new?", "What can I do to improve my coat?", "Comment garder mon manteau comme neuf ?"],
    next: ["What do I do when I'm done with it?", "Where can I donate it?", "Que faire quand je n'en veux plus ?", "O que faço quando não quiser mais?"],
    origin: ["Where was it made?", "Where does the wool come from?", "Où a-t-il été fabriqué ?", "Onde ele foi feito?"],
    lifespan: ["How long will it last?", "Combien de temps va-t-il durer ?", "Quanto tempo ele vai durar?"],
    sustainability: ["Is it sustainable?", "Is it ethical?", "Est-il éthique ?", "Ele é sustentável?"],
    materials: ["What is it made of?", "De quoi est-il fait ?", "Do que ele é feito?"],
  };
  for (const [topic, qs] of Object.entries(cases)) for (const q of qs) assert.equal(coatTopic(q), topic, q);
  for (const q of ["What should I wear today?", "What's ready to wear right now?", "What haven't I worn in a while?", "O que devo vestir hoje?", "Que devrais-je porter aujourd'hui ?"])
    assert.equal(coatTopic(q), null, q);
});
