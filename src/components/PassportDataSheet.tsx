import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import { PASSPORT_ID, SUPPLY_CHAIN, ATTESTATION, IMPACT } from "../lib/passportRecord";

// The full passport data, laid out the way the EU frames a Digital Product
// Passport: the categories the Commission lists for textile apparel under
// ESPR (Regulation (EU) 2024/1781), with the data points proposed in the
// JRC's 2026 study for apparel, plus the system requirements every DPP must
// meet (identifier, data carrier, access rights, registry).
//
// Every line says honestly where it stands: on file, an estimate, or still to
// come from the brand. Nothing here is signed into the Base record, so adding
// to it never breaks verification. Loaded on demand with this section.

type Status = "on" | "est" | "brand" | "later";
type Row = [label: string, value: string, status: Status];
type Section = { title: string; rows: Row[] };

const STATUS = {
  en: { on: "Ready", est: "Estimate", brand: "Brand to add", later: "Coming" },
  fr: { on: "Prêt", est: "Estimation", brand: "À fournir par la marque", later: "À venir" },
  pt: { on: "Pronto", est: "Estimativa", brand: "A fornecer pela marca", later: "Em breve" },
} as const;

function sections(lang: "en" | "fr" | "pt"): { heading: string; intro: string; show: string; hide: string; sources: string; list: Section[] } {
  const facilities = SUPPLY_CHAIN.map((s) => s.code).join(" · ");
  const onBase = !!ATTESTATION.attestationUid;
  const co2 = `${IMPACT.co2SavedKg} kg`;
  if (lang === "fr")
    return {
      heading: "Données du passeport",
      intro: "Tout ce qu'un passeport vêtement contiendra selon les règles européennes, et ce qui est prêt pour ce manteau. Les marques complètent le reste.",
      show: "Voir le contenu",
      hide: "Masquer",
      sources: "D'après les projets de l'UE pour les passeports vêtements. Les règles définitives sont attendues en 2027.",
      list: [
        { title: "Ce que c'est", rows: [["Identifiant du passeport", PASSPORT_ID, "on"], ["Modèle", "COS-8821", "on"], ["Code-barres", "Ajouté par la marque", "brand"], ["Lot", "Ajouté par la marque", "brand"], ["Code douanier", "Ajouté par la marque", "brand"]] },
        { title: "Qui l'a fabriqué", rows: [["Marque", "COS", "on"], ["Fabricant et importateur", "Confirmés par la marque", "brand"], ["Sites de production", facilities, "on"]] },
        { title: "Matières", rows: [["Fibres", "70 % laine recyclée", "on"], ["30 % restants", "Confirmés par la marque", "brand"], ["Contenu recyclé", "70 % · RWS, GRS cités", "est"]] },
        { title: "Origine et traçabilité", rows: [["Fabriqué en", "Italie et Portugal", "on"], ["Parcours", "Nouvelle-Zélande → Italie → Portugal → Paris", "on"], ["Chaque étape", onBase ? "4 sur 4 enregistrées" : "En attente", onBase ? "on" : "brand"]] },
        { title: "Produits chimiques", rows: [["À signaler", "Aucun indiqué", "brand"], ["Test de sécurité", "Ajouté par la marque", "brand"]] },
        { title: "Durée de vie", rows: [["Durée de vie prévue", "8–10 ans", "est"], ["Réparabilité", "8,5 / 10", "est"], ["Durabilité testée en laboratoire", "Avec les règles de l'UE", "later"]] },
        { title: "Entretien", rows: [["Consignes", "Brosser, vaporiser, lavage à la main 30 °C max", "on"]] },
        { title: "Empreinte", rows: [["CO₂ évité", co2, "est"], ["Score officiel", "Avec les règles de l'UE", "later"]] },
        { title: "Sa prochaine vie", rows: [["Revente, réparation, don, recyclage", "Disponibles dans « Prochain chapitre »", "on"], ["Recyclabilité", `${IMPACT.recyclabilityPercent}%`, "est"]] },
        { title: "Documents", rows: [["Déclaration de conformité UE", "Avec les règles de l'UE", "later"], ["Rapports d'essai", "Ajoutés par la marque", "brand"]] },
        { title: "Qui peut le voir", rows: [["Comment l'ouvrir", "QR code sur l'étiquette", "on"], ["Pour vous", "Gratuit, sur cette page", "on"], ["Recycleurs et autorités", "Leur propre accès, à venir", "later"], ["Autres applis", "Peuvent le lire aussi", "on"], ["Contrôle anti-fraude", onBase ? "Vérifié" : "En attente", onBase ? "on" : "brand"], ["Registre UE des passeports", "Enregistré par la marque", "brand"]] },
      ],
    };
  if (lang === "pt")
    return {
      heading: "Dados do passaporte",
      intro: "Tudo o que um passaporte de vestuário terá segundo as regras da UE, e o que já está pronto para este casaco. As marcas completam o resto.",
      show: "Ver o conteúdo",
      hide: "Ocultar",
      sources: "Com base nos planos da UE para passaportes de vestuário. As regras finais estão previstas para 2027.",
      list: [
        { title: "O que é", rows: [["ID do passaporte", PASSPORT_ID, "on"], ["Modelo", "COS-8821", "on"], ["Código de barras", "Adicionado pela marca", "brand"], ["Lote", "Adicionado pela marca", "brand"], ["Código aduaneiro", "Adicionado pela marca", "brand"]] },
        { title: "Quem o fez", rows: [["Marca", "COS", "on"], ["Fabricante e importador", "Confirmados pela marca", "brand"], ["Instalações", facilities, "on"]] },
        { title: "Materiais", rows: [["Fibras", "70% lã reciclada", "on"], ["30% restantes", "Confirmados pela marca", "brand"], ["Conteúdo reciclado", "70% · RWS, GRS citados", "est"]] },
        { title: "Origem e rastreabilidade", rows: [["Feito em", "Itália e Portugal", "on"], ["Percurso", "Nova Zelândia → Itália → Portugal → Paris", "on"], ["Cada etapa", onBase ? "4 de 4 registadas" : "Pendente", onBase ? "on" : "brand"]] },
        { title: "Químicos", rows: [["A assinalar", "Nenhum indicado", "brand"], ["Teste de segurança", "Adicionado pela marca", "brand"]] },
        { title: "Quanto dura", rows: [["Vida útil prevista", "8–10 anos", "est"], ["Reparabilidade", "8,5 / 10", "est"], ["Durabilidade testada em laboratório", "Com as regras da UE", "later"]] },
        { title: "Cuidados", rows: [["Instruções", "Escovar, vaporizar, lavar à mão a 30 °C no máximo", "on"]] },
        { title: "Pegada", rows: [["CO₂ evitado", co2, "est"], ["Pontuação oficial", "Com as regras da UE", "later"]] },
        { title: "O próximo capítulo", rows: [["Revenda, reparação, doação, reciclagem", "Disponíveis em «Próximo capítulo»", "on"], ["Reciclabilidade", `${IMPACT.recyclabilityPercent}%`, "est"]] },
        { title: "Documentos", rows: [["Declaração de conformidade UE", "Com as regras da UE", "later"], ["Relatórios de ensaio", "Adicionados pela marca", "brand"]] },
        { title: "Quem pode ver", rows: [["Como abrir", "Código QR na etiqueta", "on"], ["Para si", "Grátis, nesta página", "on"], ["Recicladores e autoridades", "Acesso próprio, em breve", "later"], ["Outras apps", "Também o podem ler", "on"], ["Verificação anti-fraude", onBase ? "Verificada" : "Pendente", onBase ? "on" : "brand"], ["Registo UE de passaportes", "Registo pela marca", "brand"]] },
      ],
    };
  return {
    heading: "Passport data",
    intro: "Everything a clothing passport will hold under EU rules, and what's ready for this coat. Brands fill in the rest.",
    show: "See what's inside",
    hide: "Hide",
    sources: "Based on the EU's plans for clothing passports. The final rules are expected in 2027.",
    list: [
      { title: "What it is", rows: [["Passport ID", PASSPORT_ID, "on"], ["Model", "COS-8821", "on"], ["Product barcode", "Added by the brand", "brand"], ["Batch", "Added by the brand", "brand"], ["Customs code", "Added by the brand", "brand"]] },
      { title: "Who made it", rows: [["Brand", "COS", "on"], ["Maker and importer", "Added by the brand", "brand"], ["Workshops", facilities, "on"]] },
      { title: "What it's made of", rows: [["Fibres", "70% recycled wool", "on"], ["The other 30%", "Added by the brand", "brand"], ["Recycled content", "70% · RWS, GRS cited", "est"]] },
      { title: "Where it's been", rows: [["Made in", "Italy & Portugal", "on"], ["Journey", "New Zealand → Italy → Portugal → Paris", "on"], ["Each stop", onBase ? "4 of 4 recorded" : "Pending", onBase ? "on" : "brand"]] },
      { title: "Chemicals", rows: [["Chemicals to flag", "None listed yet", "brand"], ["Safety test", "Added by the brand", "brand"]] },
      { title: "How long it lasts", rows: [["Expected lifespan", "8–10 years", "est"], ["Repairability", "8.5 / 10", "est"], ["Lab-tested durability", "Coming with EU rules", "later"]] },
      { title: "Care", rows: [["Instructions", "Brush, steam, hand wash at 30°C max", "on"]] },
      { title: "Footprint", rows: [["CO₂ saved", co2, "est"], ["Official footprint score", "Coming with EU rules", "later"]] },
      { title: "Its next chapter", rows: [["Resell, repair, donate, recycle", "In Next Chapter", "on"], ["Recyclability", `${IMPACT.recyclabilityPercent}%`, "est"]] },
      { title: "Paperwork", rows: [["EU compliance statement", "Coming with EU rules", "later"], ["Test reports", "Added by the brand", "brand"]] },
      { title: "Who can see it", rows: [["How you open it", "QR code on the label", "on"], ["For you", "Free, on this page", "on"], ["Recyclers and regulators", "Their own view, coming", "later"], ["Other apps", "Can read it too", "on"], ["Tamper check", onBase ? "Verified" : "Pending", onBase ? "on" : "brand"], ["EU passport registry", "Registered by the brand", "brand"]] },
    ],
  };
}

const DOT: Record<Status, string> = { on: "rgb(var(--c-sage-ink))", est: "rgb(var(--c-tan-ink))", brand: "rgb(var(--c-berry-ink))", later: "rgb(var(--c-clay))" };

export default function PassportDataSheet() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const s = sections(lang);
  const st = STATUS[lang];
  const counts = s.list.flatMap((x) => x.rows).reduce<Record<Status, number>>((m, r) => ({ ...m, [r[2]]: m[r[2]] + 1 }), { on: 0, est: 0, brand: 0, later: 0 });

  return (
    <section className="mt-8 md:mt-14" aria-labelledby="dpp-data-heading">
      <p id="dpp-data-heading" className="font-sans text-[10px] uppercase tracking-[0.22em] text-ink">{s.heading}</p>
      <p className="font-sans text-[12px] md:text-[16px] text-clay leading-relaxed mt-1.5 md:mt-2">{s.intro}</p>

      {/* The legend doubles as the summary. */}
      <ul className="mt-3 md:mt-4 flex flex-wrap gap-x-4 md:gap-x-6 gap-y-1.5">
        {(Object.keys(DOT) as Status[]).map((k) => (
          <li key={k} className="flex items-center gap-1.5 md:gap-2 font-sans text-[11px] md:text-[15px] text-ink">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full" style={{ background: DOT[k] }} />
            {counts[k]} {st[k].toLowerCase()}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
        aria-expanded={open}
        className="mt-3 md:mt-5 inline-flex items-center gap-1.5 font-sans text-[10.5px] md:text-[12px] uppercase tracking-[0.16em] text-ink underline underline-offset-4 decoration-line"
      >
        {open ? s.hide : s.show}
        <ChevronDown size={13} strokeWidth={1.6} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-4 fade-up">
          {s.list.map((sec, i) => (
            <div key={sec.title} className="border-t border-line py-3">
              <p className="font-display italic text-[16px] md:text-[20px] text-ink">
                <span className="font-sans not-italic text-[10px] text-clay mr-2 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {sec.title}
              </p>
              <dl className="mt-1.5 space-y-1.5">
                {sec.rows.map(([label, value, status]) => (
                  <div key={label} className="grid grid-cols-[1fr_auto] gap-x-3 items-baseline font-sans text-[12px] md:text-[15px]">
                    <dt className="text-clay">{label}</dt>
                    <dd className="text-ink text-right">
                      {value}
                      <span className="flex items-center justify-end gap-1 text-[9.5px] md:text-[11px] uppercase tracking-[0.12em]" style={{ color: DOT[status] }}>
                        <span aria-hidden="true" className="w-1 h-1 rounded-full" style={{ background: DOT[status] }} />
                        {st[status]}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <p className="border-t border-line pt-3 font-sans text-[10px] md:text-[12px] text-clay leading-relaxed">{s.sources}</p>
        </div>
      )}
    </section>
  );
}
