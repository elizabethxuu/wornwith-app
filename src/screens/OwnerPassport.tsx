import { useEffect } from "react";
import { Shirt, ExternalLink, Lock } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import StandaloneShell from "../components/StandaloneShell";
import { CATEGORY_CO2, findOwned } from "../lib/items/owned";
import { formatIsoDate, type ItemLang } from "../lib/items/types";
import { loadWardrobe } from "../lib/persistence";
import { chapterPath } from "../lib/chapterUrl";

// A passport someone made for their own garment (?item=u-…). Private to them,
// built from what its label says, and always marked as such.

const COPY = {
  en: {
    eyebrow: "Your passport", from: "Added by you from the care label",
    notBrand: (b: string) => b ? `Not from ${b}: the brand hasn't shared a passport for this piece, so this page holds only what the label says and what you add.` : "No brand has shared a passport for this piece, so this page holds only what the label says and what you add.",
    comp: "Made of", made: "Made in", size: "Size", worn: "Worn", added: "Added",
    times: (n: number) => `${n} ${n === 1 ? "time" : "times"}`, unknown: "Not on the label",
    careEyebrow: "Care, from the label", footEyebrow: "CO₂ footprint · category estimate",
    typical: (k: number) => `About ${k} kg CO₂e is typical for this kind of piece.`, notThis: "A category figure, not measured for this piece.",
    perWear: (v: string) => `So far, about ${v} kg CO₂e per wear. Every wear lowers it.`,
    tag: (h: string) => `Its tag opens ${h}`, wardrobe: "Open my wardrobe",
    privacy: "Private: only you see this passport. It is kept on this device, and in your account if you sign in.",
    missing: "This passport isn't on this device.", missingBody: "Passports you add are private. Sign in on this device to bring yours over, or add the piece again.",
    add: "Add a garment",
  },
  fr: {
    eyebrow: "Votre passeport", from: "Ajouté par vous d'après l'étiquette",
    notBrand: (b: string) => b ? `Ne vient pas de ${b} : la marque n'a pas partagé de passeport pour cette pièce. Cette page contient seulement ce que dit l'étiquette et ce que vous ajoutez.` : "Aucune marque n'a partagé de passeport pour cette pièce. Cette page contient seulement ce que dit l'étiquette et ce que vous ajoutez.",
    comp: "Matière", made: "Fabriqué en", size: "Taille", worn: "Porté", added: "Ajouté le",
    times: (n: number) => `${n} fois`, unknown: "Absent de l'étiquette",
    careEyebrow: "Entretien, d'après l'étiquette", footEyebrow: "Empreinte CO₂ · estimation de catégorie",
    typical: (k: number) => `Environ ${k} kg CO₂e, c'est courant pour ce type de pièce.`, notThis: "Un chiffre de catégorie, non mesuré pour cette pièce.",
    perWear: (v: string) => `Pour l'instant, environ ${v} kg CO₂e par port. Chaque port le réduit.`,
    tag: (h: string) => `Son étiquette ouvre ${h}`, wardrobe: "Ouvrir ma garde-robe",
    privacy: "Privé : vous seul voyez ce passeport. Il est conservé sur cet appareil, et sur votre compte si vous vous connectez.",
    missing: "Ce passeport n'est pas sur cet appareil.", missingBody: "Les passeports que vous ajoutez sont privés. Connectez-vous sur cet appareil pour récupérer les vôtres, ou ajoutez la pièce à nouveau.",
    add: "Ajouter un vêtement",
  },
  pt: {
    eyebrow: "O seu passaporte", from: "Acrescentado por si a partir da etiqueta",
    notBrand: (b: string) => b ? `Não vem da ${b}: a marca não partilhou um passaporte para esta peça, por isso esta página tem apenas o que diz a etiqueta e o que acrescentar.` : "Nenhuma marca partilhou um passaporte para esta peça, por isso esta página tem apenas o que diz a etiqueta e o que acrescentar.",
    comp: "Feito de", made: "Feito em", size: "Tamanho", worn: "Usado", added: "Acrescentado",
    times: (n: number) => `${n} ${n === 1 ? "vez" : "vezes"}`, unknown: "Não consta da etiqueta",
    careEyebrow: "Cuidados, da etiqueta", footEyebrow: "Pegada de CO₂ · estimativa da categoria",
    typical: (k: number) => `Cerca de ${k} kg CO₂e é habitual para este tipo de peça.`, notThis: "Um valor da categoria, não medido para esta peça.",
    perWear: (v: string) => `Até agora, cerca de ${v} kg CO₂e por uso. Cada uso reduz o valor.`,
    tag: (h: string) => `A etiqueta abre ${h}`, wardrobe: "Abrir o meu guarda-roupa",
    privacy: "Privado: só o próprio vê este passaporte. Fica neste dispositivo e na sua conta, se iniciar sessão.",
    missing: "Este passaporte não está neste dispositivo.", missingBody: "Os passaportes que acrescenta são privados. Inicie sessão neste dispositivo para os trazer, ou acrescente a peça de novo.",
    add: "Acrescentar uma peça",
  },
} as const;
const LOCALE: Record<ItemLang, string> = { en: "en-GB", fr: "fr-FR", pt: "pt-PT" };

export default function OwnerPassport({ id }: { id: string }) {
  const { lang: l0 } = useLanguage();
  const lang: ItemLang = l0 === "fr" || l0 === "pt" ? l0 : "en";
  const c = COPY[lang];
  const rec = findOwned(id);
  useEffect(() => { if (rec) document.title = `${rec.name} · Worn With Care`; }, [rec]);

  if (!rec) {
    return (
      <StandaloneShell>
        <section className="pt-16 max-w-[520px] mx-auto text-center">
          <h1 className="font-display italic text-[2rem] leading-tight">{c.missing}</h1>
          <p className="mt-3 font-sans text-[14px] text-clay leading-relaxed">{c.missingBody}</p>
          <a href={`/${lang}?mode=add`} className="btn-primary mt-6">{c.add}</a>
        </section>
      </StandaloneShell>
    );
  }

  const wears = parseInt(loadWardrobe().find((w) => w.itemId === rec.id)?.worn ?? "0", 10) || 0;
  const typical = CATEGORY_CO2[rec.category];
  const host = rec.sourceUrl ? rec.sourceUrl.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] : "";
  const facts: [string, string][] = [
    [c.comp, rec.composition || c.unknown],
    [c.made, rec.madeIn || c.unknown],
    ...(rec.size ? [[c.size, rec.size] as [string, string]] : []),
    [c.worn, c.times(wears)],
    [c.added, formatIsoDate(rec.createdAt, lang)],
  ];

  return (
    <StandaloneShell right={c.eyebrow}>
      <section className="pt-8 md:pt-14 grid md:grid-cols-2 gap-8 md:gap-14 items-center">
        <div className={`relative overflow-hidden rounded-card bg-ink/[0.05] flex items-center justify-center ${rec.photo ? "aspect-[4/5]" : "aspect-[4/3] md:aspect-[4/5]"}`}>
          {rec.photo ? <img src={rec.photo} alt="" className="absolute inset-0 w-full h-full object-cover" /> : <Shirt size={44} strokeWidth={0.9} className="text-clay" aria-hidden="true" />}
        </div>
        <div>
          <p className="font-sans text-[11px] md:text-[12px] uppercase tracking-[0.24em] text-clay">{c.from}</p>
          <h1 className="mt-3 font-display italic text-[2.4rem] md:text-[3.2rem] leading-[1.05]">{rec.name}</h1>
          {rec.brand && <p className="mt-2 font-sans text-[12px] uppercase tracking-[0.22em] text-clay">{rec.brand}</p>}
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{k}</dt>
                <dd className="mt-1 font-sans text-[15px] text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-7 font-sans text-[13px] text-clay leading-relaxed">{c.notBrand(rec.brand)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={chapterPath(lang, 9)} className="btn-primary">{c.wardrobe}</a>
            {rec.sourceUrl && <a href={rec.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">{c.tag(host)}<ExternalLink size={13} strokeWidth={1.5} className="ml-2" aria-hidden="true" /></a>}
          </div>
        </div>
      </section>

      {rec.care.length > 0 && (
        <section aria-labelledby="care-title" className="mt-16 md:mt-24">
          <h2 id="care-title" className="font-sans text-[11px] md:text-[12px] uppercase tracking-[0.24em] text-clay">{c.careEyebrow}</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-4">
            {rec.care.map((step, i) => (
              <li key={i} className="rounded-card border border-line p-5">
                <span className="font-display italic text-[28px] leading-none text-ink/70">{i + 1}</span>
                <p className="mt-3 font-sans text-[14px] leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {typical && (
        <section aria-labelledby="foot-title" className="mt-16 md:mt-24 rounded-card border border-line p-6 md:p-8">
          <h2 id="foot-title" className="font-sans text-[11px] md:text-[12px] uppercase tracking-[0.24em] text-clay">{c.footEyebrow}</h2>
          <p className="mt-3 font-display italic text-[28px] md:text-[34px] leading-tight">{c.typical(typical)}</p>
          {wears > 0 && <p className="mt-3 font-sans text-[14px] text-ink">{c.perWear((typical / wears).toLocaleString(LOCALE[lang], { maximumFractionDigits: 2 }))}</p>}
          <p className="mt-3 font-sans text-[12px] text-clay">{c.notThis}</p>
        </section>
      )}

      <p className="mt-12 flex items-start gap-2 font-sans text-[12px] text-clay leading-relaxed max-w-[560px]"><Lock size={13} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" />{c.privacy}</p>
    </StandaloneShell>
  );
}
