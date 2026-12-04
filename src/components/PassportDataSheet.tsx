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
  en: { on: "On file", est: "Estimate", brand: "From the brand", later: "When rules apply" },
  fr: { on: "Disponible", est: "Estimation", brand: "Par la marque", later: "Selon les règles" },
  pt: { on: "Disponível", est: "Estimativa", brand: "Pela marca", later: "Com as regras" },
} as const;

function sections(lang: "en" | "fr" | "pt"): { heading: string; intro: string; show: string; hide: string; sources: string; list: Section[] } {
  const facilities = SUPPLY_CHAIN.map((s) => s.code).join(" · ");
  const onBase = !!ATTESTATION.attestationUid;
  const co2 = `${IMPACT.co2SavedKg} kg`;
  if (lang === "fr")
    return {
      heading: "Données du passeport",
      intro: "Toutes les catégories qu'un passeport numérique de produit doit couvrir dans l'UE, et où en est chacune pour ce manteau.",
      show: "Voir les 11 catégories",
      hide: "Masquer",
      sources: "Catégories : Commission européenne (ESPR, habillement) et étude JRC 2026. Les règles textiles définitives sont attendues en 2027.",
      list: [
        { title: "Identification", rows: [["Identifiant du passeport", PASSPORT_ID, "on"], ["Modèle", "COS-8821", "on"], ["Identifiant unique (GS1 / ISO/IEC 15459)", "Attribué par la marque", "brand"], ["Lot", "Attribué par la marque", "brand"], ["Code douanier (SH/TARIC)", "Confirmé par la marque", "brand"]] },
        { title: "Opérateurs économiques", rows: [["Marque", "COS", "on"], ["Fabricant et importateur", "Confirmés par la marque", "brand"], ["Sites de production", facilities, "on"]] },
        { title: "Composition", rows: [["Fibres", "70 % laine recyclée", "on"], ["30 % restants", "Confirmés par la marque", "brand"], ["Contenu recyclé", "70 % · RWS, GRS cités", "est"]] },
        { title: "Origine et traçabilité", rows: [["Fabriqué en", "Italie et Portugal", "on"], ["Parcours", "Nouvelle-Zélande → Italie → Portugal → Paris", "on"], ["Chaîne de traçabilité", onBase ? "4 étapes enregistrées sur Base" : "En attente", onBase ? "on" : "brand"]] },
        { title: "Substances préoccupantes", rows: [["Substances déclarées", "Aucune déclarée", "brand"], ["Rapport d'essai REACH", "Aucun au dossier", "brand"]] },
        { title: "Durabilité et réparation", rows: [["Durée de vie prévue", "8–10 ans", "est"], ["Réparabilité", "8,5 / 10", "est"], ["Score de robustesse (essais normalisés)", "Pas encore testé", "later"]] },
        { title: "Entretien", rows: [["Consignes", "Brosser, vaporiser, lavage à la main 30 °C max", "on"]] },
        { title: "Empreinte environnementale", rows: [["CO₂ évité", co2, "est"], ["Méthode PEF", "Pas encore calculée", "later"]] },
        { title: "Seconde vie et fin de vie", rows: [["Revente, réparation, don, recyclage", "Disponibles dans « Prochain chapitre »", "on"], ["Recyclabilité", `${IMPACT.recyclabilityPercent}%`, "est"]] },
        { title: "Documents de conformité", rows: [["Déclaration UE de conformité", "Après l'acte délégué textile", "later"], ["Rapports d'essai", "Aucun au dossier", "brand"]] },
        { title: "Accès et intégrité", rows: [["Support de données", "QR code sur l'étiquette", "on"], ["Accès public", "Cette page, gratuite", "on"], ["Recycleurs et autorités", "Accès restreint prévu", "later"], ["Format lisible par machine", "JSON ouvert", "on"], ["Empreinte vérifiable", onBase ? "Publiée sur Base" : "En attente", onBase ? "on" : "brand"], ["Registre UE des passeports", "Enregistrement par la marque", "brand"]] },
      ],
    };
  if (lang === "pt")
    return {
      heading: "Dados do passaporte",
      intro: "Todas as categorias que um passaporte digital de produto deve cobrir na UE, e o estado de cada uma para este casaco.",
      show: "Ver as 11 categorias",
      hide: "Ocultar",
      sources: "Categorias: Comissão Europeia (ESPR, vestuário) e estudo do JRC de 2026. As regras têxteis finais estão previstas para 2027.",
      list: [
        { title: "Identificação", rows: [["ID do passaporte", PASSPORT_ID, "on"], ["Modelo", "COS-8821", "on"], ["Identificador único (GS1 / ISO/IEC 15459)", "Atribuído pela marca", "brand"], ["Lote", "Atribuído pela marca", "brand"], ["Código aduaneiro (SH/TARIC)", "Confirmado pela marca", "brand"]] },
        { title: "Operadores económicos", rows: [["Marca", "COS", "on"], ["Fabricante e importador", "Confirmados pela marca", "brand"], ["Instalações", facilities, "on"]] },
        { title: "Composição", rows: [["Fibras", "70% lã reciclada", "on"], ["30% restantes", "Confirmados pela marca", "brand"], ["Conteúdo reciclado", "70% · RWS, GRS citados", "est"]] },
        { title: "Origem e rastreabilidade", rows: [["Feito em", "Itália e Portugal", "on"], ["Percurso", "Nova Zelândia → Itália → Portugal → Paris", "on"], ["Cadeia de custódia", onBase ? "4 etapas registadas na Base" : "Pendente", onBase ? "on" : "brand"]] },
        { title: "Substâncias que suscitam preocupação", rows: [["Substâncias declaradas", "Nenhuma declarada", "brand"], ["Relatório de ensaio REACH", "Nenhum em arquivo", "brand"]] },
        { title: "Durabilidade e reparação", rows: [["Vida útil prevista", "8–10 anos", "est"], ["Reparabilidade", "8,5 / 10", "est"], ["Pontuação de robustez (ensaios normalizados)", "Ainda não testada", "later"]] },
        { title: "Cuidados", rows: [["Instruções", "Escovar, vaporizar, lavar à mão a 30 °C no máximo", "on"]] },
        { title: "Pegada ambiental", rows: [["CO₂ evitado", co2, "est"], ["Método PEF", "Ainda não calculado", "later"]] },
        { title: "Segunda vida e fim de vida", rows: [["Revenda, reparação, doação, reciclagem", "Disponíveis em «Próximo capítulo»", "on"], ["Reciclabilidade", `${IMPACT.recyclabilityPercent}%`, "est"]] },
        { title: "Documentos de conformidade", rows: [["Declaração UE de conformidade", "Após o ato delegado têxtil", "later"], ["Relatórios de ensaio", "Nenhum em arquivo", "brand"]] },
        { title: "Acesso e integridade", rows: [["Suporte de dados", "Código QR na etiqueta", "on"], ["Acesso público", "Esta página, gratuita", "on"], ["Recicladores e autoridades", "Acesso restrito previsto", "later"], ["Formato legível por máquina", "JSON aberto", "on"], ["Impressão digital verificável", onBase ? "Publicada na Base" : "Pendente", onBase ? "on" : "brand"], ["Registo UE de passaportes", "Registo pela marca", "brand"]] },
      ],
    };
  return {
    heading: "Passport data",
    intro: "Every category an EU Digital Product Passport is expected to cover, and where each one stands for this coat.",
    show: "See all 11 categories",
    hide: "Hide",
    sources: "Categories: European Commission (ESPR, textile apparel) and the JRC's 2026 apparel study. Final textile rules are expected in 2027.",
    list: [
      { title: "Identification", rows: [["Passport ID", PASSPORT_ID, "on"], ["Model", "COS-8821", "on"], ["Unique product ID (GS1 / ISO/IEC 15459)", "Assigned by the brand", "brand"], ["Batch", "Assigned by the brand", "brand"], ["Commodity code (HS/TARIC)", "Confirmed by the brand", "brand"]] },
      { title: "Economic operators", rows: [["Brand", "COS", "on"], ["Manufacturer and importer", "Confirmed by the brand", "brand"], ["Facilities", facilities, "on"]] },
      { title: "Composition", rows: [["Fibres", "70% recycled wool", "on"], ["Remaining 30%", "Confirmed by the brand", "brand"], ["Recycled content", "70% · RWS, GRS cited", "est"]] },
      { title: "Origin and traceability", rows: [["Made in", "Italy & Portugal", "on"], ["Journey", "New Zealand → Italy → Portugal → Paris", "on"], ["Chain of custody", onBase ? "4 stops recorded on Base" : "Pending", onBase ? "on" : "brand"]] },
      { title: "Substances of concern", rows: [["Declared substances", "None declared", "brand"], ["REACH test report", "None on file", "brand"]] },
      { title: "Durability and repair", rows: [["Expected lifespan", "8–10 years", "est"], ["Repairability", "8.5 / 10", "est"], ["Robustness score (standard tests)", "Not yet tested", "later"]] },
      { title: "Care", rows: [["Instructions", "Brush, steam, hand wash at 30°C max", "on"]] },
      { title: "Environmental footprint", rows: [["CO₂ avoided", co2, "est"], ["PEF method", "Not yet calculated", "later"]] },
      { title: "Second life and end of life", rows: [["Resale, repair, donation, recycling", "Available in Next Chapter", "on"], ["Recyclability", `${IMPACT.recyclabilityPercent}%`, "est"]] },
      { title: "Compliance documents", rows: [["EU Declaration of Conformity", "After the textile delegated act", "later"], ["Test reports", "None on file", "brand"]] },
      { title: "Access and integrity", rows: [["Data carrier", "QR code on the label", "on"], ["Public access", "This page, free of charge", "on"], ["Recyclers and authorities", "Restricted access planned", "later"], ["Machine-readable format", "Open JSON", "on"], ["Verifiable fingerprint", onBase ? "Published on Base" : "Pending", onBase ? "on" : "brand"], ["EU DPP Registry", "Registered by the brand", "brand"]] },
    ],
  };
}

const DOT: Record<Status, string> = { on: "#5F7A5C", est: "#A9876A", brand: "#8E3D52", later: "#9A918A" };

export default function PassportDataSheet() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const s = sections(lang);
  const st = STATUS[lang];
  const counts = s.list.flatMap((x) => x.rows).reduce<Record<Status, number>>((m, r) => ({ ...m, [r[2]]: m[r[2]] + 1 }), { on: 0, est: 0, brand: 0, later: 0 });

  return (
    <section className="mt-8" aria-labelledby="dpp-data-heading">
      <p id="dpp-data-heading" className="font-sans text-[10px] uppercase tracking-[0.22em] text-ink">{s.heading}</p>
      <p className="font-sans text-[12px] text-clay leading-relaxed mt-1.5">{s.intro}</p>

      {/* The legend doubles as the summary. */}
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {(Object.keys(DOT) as Status[]).map((k) => (
          <li key={k} className="flex items-center gap-1.5 font-sans text-[11px] text-ink">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full" style={{ background: DOT[k] }} />
            {counts[k]} {st[k].toLowerCase()}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
        aria-expanded={open}
        className="mt-3 inline-flex items-center gap-1.5 font-sans text-[10.5px] uppercase tracking-[0.16em] text-ink underline underline-offset-4 decoration-line"
      >
        {open ? s.hide : s.show}
        <ChevronDown size={13} strokeWidth={1.6} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-4 fade-up">
          {s.list.map((sec, i) => (
            <div key={sec.title} className="border-t border-line py-3">
              <p className="font-display italic text-[16px] text-ink">
                <span className="font-sans not-italic text-[10px] text-clay mr-2 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {sec.title}
              </p>
              <dl className="mt-1.5 space-y-1.5">
                {sec.rows.map(([label, value, status]) => (
                  <div key={label} className="grid grid-cols-[1fr_auto] gap-x-3 items-baseline font-sans text-[12px]">
                    <dt className="text-clay">{label}</dt>
                    <dd className="text-ink text-right">
                      {value}
                      <span className="flex items-center justify-end gap-1 text-[9.5px] uppercase tracking-[0.12em]" style={{ color: DOT[status] }}>
                        <span aria-hidden="true" className="w-1 h-1 rounded-full" style={{ background: DOT[status] }} />
                        {st[status]}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <p className="border-t border-line pt-3 font-sans text-[10px] text-clay leading-relaxed">{s.sources}</p>
        </div>
      )}
    </section>
  );
}
