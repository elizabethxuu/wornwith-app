import { useLanguage } from "../lib/i18n";
import { IMPACT } from "../lib/passportRecord";

// A quiet interlude before the product details: the coat's footprint, one
// number under a soft drifting cloud. The cloud is drawn in CSS, no picture.
// Figures are the passport's illustrative estimates, and labelled as such.

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: {
    eyebrow: "Its footprint",
    title: "One coat, measured",
    intro: "The carbon of making, packing and shipping this coat, shared before you read a single detail.",
    gwp: "Global warming potential",
    unit: "kg CO₂e",
    facts: (pct: number, water: string) => [`${pct}% below a typical wool coat`, "70% recycled wool", `${water} L of water saved`],
    note: "Illustrative estimates for this prototype.",
  },
  fr: {
    eyebrow: "Son empreinte",
    title: "Un manteau, mesuré",
    intro: "Le carbone de la fabrication, de l'emballage et du transport de ce manteau, partagé avant le moindre détail.",
    gwp: "Potentiel de réchauffement global",
    unit: "kg CO₂e",
    facts: (pct: number, water: string) => [`${pct} % de moins qu'un manteau en laine type`, "70 % de laine recyclée", `${water} L d'eau économisés`],
    note: "Estimations indicatives pour ce prototype.",
  },
  pt: {
    eyebrow: "A sua pegada",
    title: "Um casaco, medido",
    intro: "O carbono de fazer, embalar e enviar este casaco, partilhado antes de qualquer detalhe.",
    gwp: "Potencial de aquecimento global",
    unit: "kg CO₂e",
    facts: (pct: number, water: string) => [`${pct}% abaixo de um casaco de lã típico`, "70% de lã reciclada", `${water} L de água poupados`],
    note: "Estimativas ilustrativas para este protótipo.",
  },
} as const;

const LOCALE = { en: "en-US", fr: "fr-FR", pt: "pt-PT" } as const;

export default function Footprint() {
  const { lang } = useLanguage();
  const l = (lang as Lang) in COPY ? (lang as Lang) : "en";
  const c = COPY[l];
  const kg = (IMPACT.co2CategoryAverageKg - IMPACT.co2SavedKg).toLocaleString(LOCALE[l], { maximumFractionDigits: 1 });
  const water = IMPACT.waterSavedLitres.toLocaleString(LOCALE[l]);

  return (
    <section aria-labelledby="footprint-title" className="bg-paper px-5 pt-20 pb-16 md:pt-28 md:pb-24 text-center">
      <p className="font-sans text-[12px] uppercase tracking-[0.3em] sage-ink">{c.eyebrow}</p>
      <h2 id="footprint-title" className="mt-4 font-display text-[36px] md:text-[52px] leading-[1.05] text-ink">{c.title}</h2>
      <p className="mt-4 mx-auto max-w-[30rem] font-display italic text-[17px] md:text-[20px] leading-snug text-ink/75">{c.intro}</p>

      {/* The cloud: soft layered light, drifting slowly. */}
      <div aria-hidden="true" className="footprint-cloud relative mx-auto mt-10 md:mt-12 w-[240px] h-[120px] md:w-[320px] md:h-[150px]">
        <span className="absolute inset-0" style={{ background: "radial-gradient(40% 55% at 30% 60%, rgba(150,146,142,0.55), transparent 70%), radial-gradient(38% 60% at 55% 42%, rgba(170,166,162,0.6), transparent 70%), radial-gradient(34% 50% at 75% 62%, rgba(140,136,132,0.5), transparent 70%), radial-gradient(60% 40% at 50% 78%, rgba(120,116,112,0.35), transparent 75%)", filter: "blur(10px)" }} />
        <span className="absolute inset-0" style={{ background: "radial-gradient(22% 30% at 40% 48%, rgba(255,255,255,0.7), transparent 70%), radial-gradient(18% 26% at 62% 38%, rgba(255,255,255,0.6), transparent 70%)", filter: "blur(6px)" }} />
      </div>

      <p className="mt-8 font-sans text-[12px] md:text-[13px] uppercase tracking-[0.24em] text-ink">{c.gwp}</p>
      <p className="mt-2 font-display text-[84px] md:text-[112px] leading-none text-ink">{kg}</p>
      <p className="mt-2 font-sans text-[15px] md:text-[17px] text-ink/80">{c.unit}</p>

      <ul className="mt-10 mx-auto max-w-[760px] flex flex-wrap justify-center gap-x-10 gap-y-3">
        {c.facts(IMPACT.co2VsCategoryPercent, water).map((f) => (
          <li key={f} className="font-display italic text-[17px] md:text-[19px] text-ink">{f}</li>
        ))}
      </ul>
      <p className="mt-4 font-sans text-[12px] text-clay">{c.note}</p>
    </section>
  );
}
