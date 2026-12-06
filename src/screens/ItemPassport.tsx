import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Link2, Printer } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import { CATALOG, findItem } from "../lib/items/catalog";
import { formatIsoDate, itemUrl, type ItemLang, type ItemRecord } from "../lib/items/types";
import { loadWardrobe, saveWardrobe } from "../lib/persistence";
import { COAT } from "../lib/items/coat";
import { cloudSignedIn } from "../lib/cloud";
import StandaloneShell from "../components/StandaloneShell";

// One garment's passport, drawn entirely from its record. Opened with
// ?item=<id> (from a QR code, an NFC tag, a shared link or the wardrobe).

const COPY = {
  en: {
    back: "wornwith.care",
    eyebrow: "Digital Product Passport",
    sample: "Illustrative sample. The figures are invented for this prototype and have not been measured or certified. Not affiliated with any brand.",
    demo: "Demonstration record. Figures are illustrative estimates.",
    composition: "Made of", madeIn: "Made in", lifespan: "Expected life", worn: "Worn",
    years: (a: number, b: number) => `${a}–${b} years`,
    wornSince: (n: number, d: string) => `${n} ${n === 1 ? "time" : "times"} since ${d}`,
    journeyEyebrow: "Where it's been",
    journey: (km: string, n: number) => `${km} km, ${n} countries`,
    steps: (n: number) => `${n} steps, from fibre to shop`,
    impactEyebrow: "CO₂ footprint · estimate",
    kg: "kg CO₂e, from fibre to your wardrobe",
    below: (p: number, peer: string) => `About ${p}% below ${peer}.`,
    perWear: (v: string) => `${v} kg CO₂e per wear so far`,
    water: (l: string) => `${l} L of water saved`,
    careEyebrow: "How to keep it going",
    shareEyebrow: "Its passport link",
    shareBody: "Scan to open this passport on another phone, or print it as a tag for the label.",
    copy: "Copy link", copied: "Link copied", tag: "Printable tag",
    save: "Claim this piece", saved: "Yours · in your wardrobe", claimNote: "Claiming adds it to your wardrobe as yours. Passing it on later hands its passport to the next owner.", piece: (s: string) => `Piece ${s}`,
    coat: "Open the coat's full story",
    more: "More passports",
  },
  fr: {
    back: "wornwith.care",
    eyebrow: "Passeport numérique produit",
    sample: "Exemple illustratif. Les chiffres sont inventés pour ce prototype et n'ont été ni mesurés ni certifiés. Sans lien avec aucune marque.",
    demo: "Dossier de démonstration. Les chiffres sont des estimations illustratives.",
    composition: "Matière", madeIn: "Fabriqué en", lifespan: "Durée de vie", worn: "Porté",
    years: (a: number, b: number) => `${a} à ${b} ans`,
    wornSince: (n: number, d: string) => `${n} fois depuis le ${d}`,
    journeyEyebrow: "Son parcours",
    journey: (km: string, n: number) => `${km} km, ${n} pays`,
    steps: (n: number) => `${n} étapes, de la fibre à la boutique`,
    impactEyebrow: "Empreinte CO₂ · estimation",
    kg: "kg CO₂e, de la fibre à votre garde-robe",
    below: (p: number, peer: string) => `Environ ${p} % de moins que ${peer}.`,
    perWear: (v: string) => `${v} kg CO₂e par port jusqu'ici`,
    water: (l: string) => `${l} L d'eau économisés`,
    careEyebrow: "Pour le faire durer",
    shareEyebrow: "Le lien de son passeport",
    shareBody: "Scannez pour ouvrir ce passeport sur un autre téléphone, ou imprimez-le en étiquette.",
    copy: "Copier le lien", copied: "Lien copié", tag: "Étiquette à imprimer",
    save: "Revendiquer cette pièce", saved: "À vous · dans votre garde-robe", claimNote: "La revendiquer l'ajoute à votre garde-robe comme la vôtre. En la transmettant, son passeport passe à la personne suivante.", piece: (s: string) => `Pièce ${s}`,
    coat: "Ouvrir l'histoire complète du manteau",
    more: "Autres passeports",
  },
  pt: {
    back: "wornwith.care",
    eyebrow: "Passaporte Digital do Produto",
    sample: "Exemplo ilustrativo. Os números foram inventados para este protótipo e não foram medidos nem certificados. Sem ligação a nenhuma marca.",
    demo: "Registo de demonstração. Os números são estimativas ilustrativas.",
    composition: "Feito de", madeIn: "Feito em", lifespan: "Vida prevista", worn: "Usado",
    years: (a: number, b: number) => `${a} a ${b} anos`,
    wornSince: (n: number, d: string) => `${n} ${n === 1 ? "vez" : "vezes"} desde ${d}`,
    journeyEyebrow: "Por onde passou",
    journey: (km: string, n: number) => `${km} km, ${n} países`,
    steps: (n: number) => `${n} etapas, da fibra à loja`,
    impactEyebrow: "Pegada de CO₂ · estimativa",
    kg: "kg CO₂e, da fibra até ao seu guarda-roupa",
    below: (p: number, peer: string) => `Cerca de ${p}% abaixo de ${peer}.`,
    perWear: (v: string) => `${v} kg CO₂e por uso até agora`,
    water: (l: string) => `${l} L de água poupados`,
    careEyebrow: "Como o fazer durar",
    shareEyebrow: "A ligação do passaporte",
    shareBody: "Digitalize para abrir este passaporte noutro telemóvel, ou imprima-o como etiqueta.",
    copy: "Copiar ligação", copied: "Ligação copiada", tag: "Etiqueta para imprimir",
    save: "Reclamar esta peça", saved: "Sua · no seu guarda-roupa", claimNote: "Ao reclamá-la, fica no seu guarda-roupa como sua. Se a passar a alguém, o passaporte passa para o novo dono.", piece: (s: string) => `Peça ${s}`,
    coat: "Abrir a história completa do casaco",
    more: "Mais passaportes",
  },
} as const;

const LOCALE: Record<ItemLang, string> = { en: "en-GB", fr: "fr-FR", pt: "pt-PT" };
const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="font-sans text-[11px] md:text-[12px] uppercase tracking-[0.24em] text-clay">{children}</p>
);

export default function ItemPassport({ id, record }: { id: string; record?: ItemRecord }) {
  const { lang: l0 } = useLanguage();
  const lang: ItemLang = l0 === "fr" || l0 === "pt" ? l0 : "en";
  const c = COPY[lang];
  const item = (record ?? findItem(id)) as ItemRecord;
  const serial = new URLSearchParams(window.location.search).get("serial");
  const isCoat = item.id === COAT.id;
  const n = (v: number, d = 0) => v.toLocaleString(LOCALE[lang], { maximumFractionDigits: d, minimumFractionDigits: d });
  const link = itemUrl(item.id, lang, typeof window !== "undefined" ? window.location.origin : undefined);
  const [copied, setCopied] = useState(false);
  const inWardrobe = () => loadWardrobe().some((w) => w.itemId === item.id);
  const [saved, setSaved] = useState(inWardrobe);

  useEffect(() => {
    document.title = `${item.name[lang]} · Worn With Care`;
    window.scrollTo(0, 0);
  }, [item, lang]);

  const others = useMemo(() => CATALOG.filter((i) => i.id !== item.id), [item]);
  const perWear = item.owner.timesWorn > 0 ? item.impact.co2Kg / item.owner.timesWorn : null;

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { /* the link is shown, select it by hand */ }
  };
  const save = () => {
    if (inWardrobe()) return setSaved(true);
    const list = loadWardrobe();
    saveWardrobe([{ name: item.name[lang], itemId: item.id, tag: null, worn: "0×", note: "", loggedAt: new Date().toISOString().slice(0, 10) }, ...list]);
    setSaved(true);
    // Signed in: the claim is recorded against this exact piece in the account.
    if (cloudSignedIn()) void import("../lib/cloudSync").then((m) => m.claimPiece(item.id, serial ?? undefined));
  };

  return (
    <StandaloneShell right={item.passportId}>

        {/* Hero */}
        <section className="pt-8 md:pt-14 grid md:grid-cols-2 gap-8 md:gap-14 items-center">
          <div className="relative overflow-hidden rounded-card aspect-[4/5] bg-ink/[0.04]">
            <img src={item.image} alt={item.imageAlt[lang]} className="absolute inset-0 w-full h-full object-cover" />
          </div>
          <div>
            <Eyebrow>{c.eyebrow}{serial ? ` · ${c.piece(serial)}` : ""}</Eyebrow>
            <h1 className="mt-3 font-display italic text-[2.4rem] md:text-[3.2rem] leading-[1.05]">{item.name[lang]}</h1>
            <p className="mt-3 font-sans text-[15px] md:text-[17px] text-clay leading-relaxed">{item.tagline[lang]}</p>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
              {([
                [c.composition, item.composition[lang]],
                [c.madeIn, item.madeIn[lang]],
                [c.lifespan, c.years(item.lifespanYears[0], item.lifespanYears[1])],
                [c.worn, c.wornSince(item.owner.timesWorn, formatIsoDate(item.owner.since, lang))],
              ] as const).map(([k, v]) => (
                <div key={k}>
                  <dt className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{k}</dt>
                  <dd className="mt-1 font-sans text-[15px] text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              {isCoat ? (
                <a href={`/${lang}`} className="btn-primary">{c.coat}</a>
              ) : (
                <button type="button" onClick={save} disabled={saved} className="btn-primary disabled:opacity-70">{saved ? c.saved : c.save}</button>
              )}
              <button type="button" onClick={copy} className="btn-secondary">{copied ? c.copied : c.copy}</button>
            </div>
            {!isCoat && <p className="mt-4 font-sans text-[12px] text-clay leading-relaxed">{c.claimNote}</p>}
            <p className="mt-3 font-sans text-[12px] text-clay leading-relaxed">{isCoat ? c.demo : record ? "" : c.sample}</p>
          </div>
        </section>

        {/* Journey */}
        {item.stops.length > 0 && <section aria-labelledby="journey-title" className="mt-16 md:mt-24">
          <Eyebrow>{c.journeyEyebrow}</Eyebrow>
          <h2 id="journey-title" className="mt-2 font-display italic text-[1.9rem] md:text-[2.6rem] leading-tight">{item.journey.distanceKm ? c.journey(n(item.journey.distanceKm), item.journey.countries) : c.steps(item.stops.length)}</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-4">
            {item.stops.map((s, i) => (
              <li key={s.code} className="relative pl-8 md:pl-0 md:pt-8">
                <span aria-hidden="true" className="absolute left-0 top-1 md:top-0 w-3.5 h-3.5 rounded-full border-2" style={{ borderColor: item.tone, background: i === item.stops.length - 1 ? item.tone : "transparent" }} />
                {i < item.stops.length - 1 && <span aria-hidden="true" className="absolute left-[6px] top-6 bottom-[-20px] w-px md:left-6 md:right-0 md:top-[6px] md:bottom-auto md:w-auto md:h-px bg-ink/15" />}
                <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-1 font-display italic text-[21px] leading-tight">{s.title[lang]}</p>
                <p className="mt-1 font-sans text-[14px] text-clay">{s.detail[lang]}</p>
              </li>
            ))}
          </ol>
        </section>}

        {/* Impact */}
        {item.impact.co2Kg > 0 && <section aria-labelledby="impact-title" className="mt-16 md:mt-24 grid md:grid-cols-2 gap-6">
          <div className="rounded-card border border-line p-6 md:p-8">
            <Eyebrow>{c.impactEyebrow}</Eyebrow>
            <p id="impact-title" className="mt-3 font-display italic text-[64px] md:text-[80px] leading-none" style={{ color: item.tone }}>{n(item.impact.co2Kg, 1)}</p>
            <p className="mt-2 font-sans text-[14px] text-ink">{c.kg}</p>
            <p className="mt-4 font-sans text-[14px] text-clay leading-relaxed">{item.impact.co2VsCategoryPercent > 0 ? c.below(item.impact.co2VsCategoryPercent, item.typical[lang]) : ""}</p>
          </div>
          <div className="rounded-card border border-line p-6 md:p-8 flex flex-col justify-center gap-5">
            {perWear !== null && <p className="font-display italic text-[26px] md:text-[30px] leading-tight">{c.perWear(n(perWear, 2))}</p>}
            {item.impact.waterSavedLitres > 0 && <p className="font-display italic text-[26px] md:text-[30px] leading-tight">{c.water(n(item.impact.waterSavedLitres))}</p>}
          </div>
        </section>}

        {/* Care */}
        <section aria-labelledby="care-title" className="mt-16 md:mt-24">
          <Eyebrow>{c.careEyebrow}</Eyebrow>
          <h2 id="care-title" className="sr-only">{c.careEyebrow}</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-4">
            {item.care.map((step, i) => (
              <li key={i} className="rounded-card border border-line p-5">
                <span className="font-display italic text-[28px] leading-none" style={{ color: item.tone }}>{i + 1}</span>
                <p className="mt-3 font-sans text-[14px] leading-relaxed">{step[lang]}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Link, QR and tag */}
        <section aria-labelledby="share-title" className="mt-16 md:mt-24 rounded-card border border-line p-6 md:p-8 grid md:grid-cols-[auto_1fr] gap-6 md:gap-10 items-center">
          <div className="mx-auto bg-white p-3 rounded-[12px] border border-line">
            <QRCodeSVG value={link} size={156} fgColor="#2B2622" title={c.shareBody} />
          </div>
          <div>
            <Eyebrow>{c.shareEyebrow}</Eyebrow>
            <h2 id="share-title" className="mt-2 font-display italic text-[24px] md:text-[28px] leading-tight break-all">{link.replace(/^https?:\/\//, "")}</h2>
            <p className="mt-2 font-sans text-[14px] text-clay leading-relaxed">{c.shareBody}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={copy} className="btn-primary"><Link2 size={15} strokeWidth={1.5} aria-hidden="true" className="mr-2" />{copied ? c.copied : c.copy}</button>
              <a href={`/${lang}?mode=tag&item=${item.id}`} className="btn-secondary"><Printer size={15} strokeWidth={1.5} aria-hidden="true" className="mr-2" />{c.tag}</a>
            </div>
          </div>
        </section>

        {/* Other passports */}
        {!record && <section aria-labelledby="more-title" className="mt-16 md:mt-24">
          <h2 id="more-title" className="font-display italic text-[1.9rem] md:text-[2.4rem] leading-tight">{c.more}</h2>
          <ul className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            {others.map((o) => (
              <li key={o.id}>
                <a href={o.id === COAT.id ? `/${lang}` : `/${lang}?item=${o.id}`} className="group block">
                  <span className="block relative overflow-hidden rounded-card aspect-[3/4] bg-ink/[0.04]">
                    <img src={o.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
                  </span>
                  <span className="block mt-3 font-display italic text-[19px] leading-tight">{o.name[lang]}</span>
                  <span className="block mt-1 font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{o.passportId}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>}
    </StandaloneShell>
  );
}
