import { ChevronLeft } from "lucide-react";
import { Eyebrow } from "../components/UI";
import { useLanguage } from "../lib/i18n";

// Social impact: what the passport says about the people behind the coat,
// what it doesn't yet, and a plain disclaimer. Loaded only when opened.

const EMAIL = "hello@wornwith.care";

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: {
    back: "Back",
    eyebrow: "Social impact",
    title: "The people behind the coat",
    intro: "What this passport says about the hands the coat passed through, and what it can't say yet.",
    sections: [
      ["What the record shows", "Each stop in the coat's journey is named: the farm, the mill, the atelier and the shop, with where each one is and what it did. The passport lists the Responsible Wool Standard for the fibre, which covers animal welfare and how the land is cared for."],
      ["What isn't checked yet", "Working conditions, wages and labour audits at each stop are marked as awaiting a check. They stay that way until a supplier shares evidence. Worn With Care has not verified them independently."],
      ["Why it matters", "A garment's footprint is about people as well as carbon. A passport that names its makers lets you ask better questions, and gives brands a reason to answer them."],
    ] as [string, string][],
    disclaimerH: "Disclaimer",
    disclaimer: "This is a demonstration passport. Social and environmental figures are illustrative, not certified claims. Worn With Care is not a certifier and is not affiliated with or endorsed by any brand or standard named.",
    write: "Questions? Write to us",
  },
  fr: {
    back: "Retour",
    eyebrow: "Impact social",
    title: "Les personnes derrière le manteau",
    intro: "Ce que ce passeport dit des mains par lesquelles le manteau est passé, et ce qu'il ne peut pas encore dire.",
    sections: [
      ["Ce que montre la fiche", "Chaque étape du parcours est nommée : la ferme, la filature, l'atelier et la boutique, avec leur lieu et leur rôle. Le passeport indique le Responsible Wool Standard pour la fibre, qui couvre le bien-être animal et le soin des terres."],
      ["Ce qui n'est pas encore vérifié", "Les conditions de travail, les salaires et les audits sociaux de chaque étape sont signalés en attente de vérification, tant qu'un fournisseur n'a pas partagé de preuve. Worn With Care ne les a pas vérifiés de manière indépendante."],
      ["Pourquoi c'est important", "L'empreinte d'un vêtement concerne les personnes autant que le carbone. Un passeport qui nomme ses artisans permet de poser de meilleures questions, et donne aux marques une raison d'y répondre."],
    ] as [string, string][],
    disclaimerH: "Avertissement",
    disclaimer: "Ceci est un passeport de démonstration. Les chiffres sociaux et environnementaux sont indicatifs, pas des allégations certifiées. Worn With Care n'est pas un organisme de certification et n'est affilié à aucune marque ni norme citée, ni approuvé par elles.",
    write: "Des questions ? Écrivez-nous",
  },
  pt: {
    back: "Voltar",
    eyebrow: "Impacto social",
    title: "As pessoas por trás do casaco",
    intro: "O que este passaporte diz sobre as mãos por onde o casaco passou, e o que ainda não pode dizer.",
    sections: [
      ["O que o registo mostra", "Cada etapa do percurso tem nome: a quinta, a fábrica, o ateliê e a loja, com o local e o papel de cada uma. O passaporte indica o Responsible Wool Standard para a fibra, que abrange o bem-estar animal e o cuidado com a terra."],
      ["O que ainda não está verificado", "As condições de trabalho, os salários e as auditorias sociais de cada etapa aparecem como a aguardar verificação, até um fornecedor partilhar provas. A Worn With Care não os verificou de forma independente."],
      ["Porque importa", "A pegada de uma peça diz respeito às pessoas tanto como ao carbono. Um passaporte que nomeia quem a fez permite fazer melhores perguntas, e dá às marcas uma razão para responder."],
    ] as [string, string][],
    disclaimerH: "Aviso",
    disclaimer: "Este é um passaporte de demonstração. Os números sociais e ambientais são ilustrativos, não alegações certificadas. A Worn With Care não é uma entidade certificadora e não tem afiliação nem aprovação de qualquer marca ou norma mencionada.",
    write: "Dúvidas? Escreva-nos",
  },
} as const;

export default function SocialImpactScreen({ onBack }: { onBack: () => void }) {
  const { lang } = useLanguage();
  const c = COPY[(lang as Lang) in COPY ? (lang as Lang) : "en"];
  return (
    <div className="h-full px-6 py-6 md:py-12 fade-up overflow-y-auto">
      <div className="max-w-[640px] mx-auto pb-12">
        <button onClick={onBack} className="flex items-center gap-1 text-clay text-[12px] font-sans min-h-[44px]">
          <ChevronLeft size={14} /> {c.back}
        </button>
        <div className="mt-4"><Eyebrow>{c.eyebrow}</Eyebrow></div>
        <h1 className="font-display italic text-[34px] md:text-[44px] leading-[1.1] text-ink mt-2">{c.title}</h1>
        <p className="font-sans text-[15px] md:text-[16px] leading-relaxed text-ink/80 mt-4">{c.intro}</p>
        {c.sections.map(([h, body]) => (
          <section key={h} className="mt-9">
            <h2 className="font-display italic text-[22px] md:text-[26px] leading-snug text-ink">{h}</h2>
            <p className="mt-2 font-sans text-[14px] md:text-[15px] leading-relaxed text-ink/80">{body}</p>
          </section>
        ))}
        <section className="mt-10 rounded-[16px] bg-ink/[0.04] px-5 py-4">
          <h2 className="font-sans text-[12px] uppercase tracking-[0.2em] text-ink">{c.disclaimerH}</h2>
          <p className="mt-2 font-sans text-[13px] leading-relaxed text-ink/80">{c.disclaimer}</p>
        </section>
        <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Social impact")}`} className="btn-primary mt-8">{c.write}</a>
      </div>
    </div>
  );
}
