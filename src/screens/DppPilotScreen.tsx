import { useState, type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { Eyebrow, VerificationInfoPanel } from "../components/UI";
import { useLanguage } from "../lib/i18n";

// The EU DPP Pilot page: what a Digital Product Passport is, why it is
// coming, what this pilot is (and isn't), the timeline, and an open door for
// brands. Plain words for shoppers; enough for a brand to see the point.
// Loaded only when opened.

const EMAIL = "hello@wornwith.care";

const COPY = {
  en: {
    back: "Back",
    eyebrow: "EU DPP Pilot",
    title: "A passport for every garment",
    intro: "Soon, clothes sold in Europe will come with a digital record of their own. This coat already has one.",
    whatH: "What it is",
    what: "A Digital Product Passport is your garment's record: what it's made of, where it's been, and how to care for it, repair it or pass it on. You open it by scanning the label.",
    whyH: "Why it's coming",
    why: "The EU's ecodesign rules (Regulation 2024/1781) make passports part of selling many products in Europe. Clothing is one of the first groups, so brands will need one for every piece.",
    readRules: "Read the regulation",
    pilotH: "What this pilot is",
    pilot: "An independent prototype by Worn With Care, built around one coat, to show how a passport could feel: warm to read, useful for years, and easy to trust. Details only a brand can supply are marked as such.",
    trustH: "Why you can trust it",
    trust: "The record behind this page is signed and published on Base, a public blockchain, so anyone can check it hasn't been quietly changed.",
    viewRecord: "View the signed record",
    whenH: "When",
    when: [
      ["2024", "The EU's ecodesign rules come into force"],
      ["2026", "The EU's passport registry opens"],
      ["2027", "Rules for clothing expected"],
    ] as [string, string][],
    brandsH: "For brands",
    brands: "Every line marked “Brand to add” in the passport data is what a brand would supply. If you'd like to pilot a passport for your own pieces, write to us.",
    write: "Write to us",
    note: "Dates are the EU's current plan and may change. Worn With Care is not a certifier.",
  },
  fr: {
    back: "Retour",
    eyebrow: "Pilote PNP de l'UE",
    title: "Un passeport pour chaque vêtement",
    intro: "Bientôt, les vêtements vendus en Europe auront leur propre fiche numérique. Ce manteau en a déjà une.",
    whatH: "Ce que c'est",
    what: "Un passeport numérique de produit est la fiche de votre vêtement : sa composition, son parcours, et comment l'entretenir, le réparer ou lui offrir une nouvelle vie. On l'ouvre en scannant l'étiquette.",
    whyH: "Pourquoi il arrive",
    why: "Les règles d'écoconception de l'UE (règlement 2024/1781) intègrent le passeport à la vente de nombreux produits en Europe. Les vêtements font partie des premiers concernés : chaque pièce en aura un.",
    readRules: "Lire le règlement",
    pilotH: "Ce qu'est ce pilote",
    pilot: "Un prototype indépendant de Worn With Care, construit autour d'un manteau, pour montrer ce que pourrait être un passeport : agréable à lire, utile pendant des années et digne de confiance. Les informations que seule une marque peut fournir sont signalées.",
    trustH: "Pourquoi s'y fier",
    trust: "La fiche derrière cette page est signée et publiée sur Base, une blockchain publique : chacun peut vérifier qu'elle n'a pas été modifiée en silence.",
    viewRecord: "Voir la fiche signée",
    whenH: "Quand",
    when: [
      ["2024", "Entrée en vigueur des règles d'écoconception"],
      ["2026", "Ouverture du registre européen des passeports"],
      ["2027", "Règles pour les vêtements attendues"],
    ] as [string, string][],
    brandsH: "Pour les marques",
    brands: "Chaque ligne « À fournir par la marque » dans les données du passeport est ce qu'une marque fournirait. Pour piloter un passeport pour vos propres pièces, écrivez-nous.",
    write: "Nous écrire",
    note: "Les dates suivent le calendrier actuel de l'UE et peuvent évoluer. Worn With Care n'est pas un organisme de certification.",
  },
  pt: {
    back: "Voltar",
    eyebrow: "Piloto PDP da UE",
    title: "Um passaporte para cada peça",
    intro: "Em breve, a roupa vendida na Europa terá o seu próprio registo digital. Este casaco já tem um.",
    whatH: "O que é",
    what: "Um passaporte digital de produto é o registo da sua peça: do que é feita, por onde passou, e como cuidar dela, repará-la ou passá-la adiante. Abre-se ao digitalizar a etiqueta.",
    whyH: "Porque está a chegar",
    why: "As regras de ecodesign da UE (Regulamento 2024/1781) tornam o passaporte parte da venda de muitos produtos na Europa. O vestuário está entre os primeiros grupos: cada peça terá o seu.",
    readRules: "Ler o regulamento",
    pilotH: "O que é este piloto",
    pilot: "Um protótipo independente da Worn With Care, criado à volta de um casaco, para mostrar como um passaporte pode ser: agradável de ler, útil durante anos e fácil de confiar. Os dados que só uma marca pode fornecer estão assinalados.",
    trustH: "Porque pode confiar",
    trust: "O registo por trás desta página está assinado e publicado na Base, uma blockchain pública, para que qualquer pessoa possa verificar que não foi alterado em silêncio.",
    viewRecord: "Ver o registo assinado",
    whenH: "Quando",
    when: [
      ["2024", "Entram em vigor as regras de ecodesign da UE"],
      ["2026", "Abre o registo europeu de passaportes"],
      ["2027", "Regras para o vestuário previstas"],
    ] as [string, string][],
    brandsH: "Para marcas",
    brands: "Cada linha “A fornecer pela marca” nos dados do passaporte é o que uma marca forneceria. Se quiser pilotar um passaporte para as suas peças, escreva-nos.",
    write: "Escrever-nos",
    note: "As datas seguem o plano atual da UE e podem mudar. A Worn With Care não é uma entidade certificadora.",
  },
} as const;

export default function DppPilotScreen({ onBack }: { onBack: () => void }) {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [recordOpen, setRecordOpen] = useState(false);
  const euLang = lang === "fr" ? "fra" : lang === "pt" ? "por" : "eng";

  const section = (heading: string, body: ReactNode) => (
    <section className="mt-9">
      <h2 className="font-display italic text-[22px] leading-snug text-ink">{heading}</h2>
      <div className="mt-2 font-sans text-[14px] leading-relaxed text-ink/80">{body}</div>
    </section>
  );

  return (
    <div className="h-full px-6 py-6 fade-up overflow-y-auto">
      <div className="max-w-[640px] mx-auto pb-12">
        <button onClick={onBack} className="flex items-center gap-1 text-clay text-[12px] font-sans min-h-[44px]">
          <ChevronLeft size={14} /> {c.back}
        </button>

        <div className="mt-4"><Eyebrow>{c.eyebrow}</Eyebrow></div>
        <h1 className="font-display italic text-[34px] leading-[1.1] text-ink mt-2">{c.title}</h1>
        <p className="font-sans text-[15px] leading-relaxed text-ink/80 mt-4">{c.intro}</p>

        {section(c.whatH, <p>{c.what}</p>)}

        {section(c.whyH, (
          <>
            <p>{c.why}</p>
            <a
              href={`https://eur-lex.europa.eu/eli/reg/2024/1781/oj/${euLang}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 min-h-[44px] mt-1 text-ink underline decoration-ink/25 underline-offset-[3px] hover:decoration-ink"
            >
              {c.readRules} <span aria-hidden="true" className="text-clay text-[12px]">↗</span>
            </a>
          </>
        ))}

        {section(c.pilotH, <p>{c.pilot}</p>)}

        {section(c.trustH, (
          <>
            <p>{c.trust}</p>
            <button type="button" onClick={() => setRecordOpen(true)} className="btn-secondary mt-4">{c.viewRecord}</button>
          </>
        ))}

        {section(c.whenH, (
          <dl className="mt-2 grid grid-cols-3 gap-4">
            {c.when.map(([year, what]) => (
              <div key={year} className="flex flex-col-reverse">
                <dt className="mt-1.5 font-sans text-[12px] leading-snug text-clay">{what}</dt>
                <dd className="font-display italic text-[26px] leading-none text-ink">{year}</dd>
              </div>
            ))}
          </dl>
        ))}

        {section(c.brandsH, (
          <>
            <p>{c.brands}</p>
            <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Digital Product Passport pilot")}`} className="btn-primary mt-4">{c.write}</a>
          </>
        ))}

        <p className="mt-10 font-sans text-[11px] leading-relaxed text-clay">{c.note}</p>
      </div>
      <VerificationInfoPanel open={recordOpen} onClose={() => setRecordOpen(false)} />
    </div>
  );
}
