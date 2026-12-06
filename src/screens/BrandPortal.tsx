import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Upload, Printer, FileSpreadsheet } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import StandaloneShell from "../components/StandaloneShell";
import { parseCsv, rowToRecord, SAMPLE_CSV, type RowResult } from "../lib/brandCsv";
import { CLOUD_ON, cloudSignedIn } from "../lib/cloud";

// For brands (?mode=brand): upload a spreadsheet of products, check each
// passport, publish them, and print a sheet of QR tags with one code per
// physical piece (serials 0001, 0002…). Scanning a tag opens that piece's
// passport, where its first owner can claim it.

const COPY = {
  en: {
    eyebrow: "For brands", title: "Passports for a whole collection",
    body: "Upload a spreadsheet with one product per row. Each row becomes a passport, and each piece gets its own QR tag.",
    brand: "Brand name", file: "Upload a spreadsheet (.csv)", sample: "Try the sample file", template: "Download the template",
    columns: "Columns: name, category, composition, made_in, gtin, care, stops, co2_kg, typical_kg. Separate care steps and stops with |, and write stops as Title @ Place.",
    products: (n: number) => `${n} ${n === 1 ? "product" : "products"}`, problems: "Check", ok: "Ready",
    probs: { name: "missing name", gtin: "barcode number isn't valid" } as Record<string, string>,
    perProduct: "Tags per product", publish: "Publish passports", publishing: "Publishing…", published: "Published. The tags now open live passports.",
    publishOff: "Publishing needs accounts switched on and a brand login. You can still preview and print the tags.",
    publishSignIn: "Sign in with a brand account to publish.", publishFail: "Couldn't publish just now.",
    print: "Print tags", preview: "Preview", piece: "Piece",
  },
  fr: {
    eyebrow: "Pour les marques", title: "Des passeports pour toute une collection",
    body: "Importez un tableur avec un produit par ligne. Chaque ligne devient un passeport, et chaque pièce reçoit son propre QR code.",
    brand: "Nom de la marque", file: "Importer un tableur (.csv)", sample: "Essayer le fichier exemple", template: "Télécharger le modèle",
    columns: "Colonnes : name, category, composition, made_in, gtin, care, stops, co2_kg, typical_kg. Séparez les étapes d'entretien et du parcours par |, et écrivez les étapes ainsi : Titre @ Lieu.",
    products: (n: number) => `${n} produit${n === 1 ? "" : "s"}`, problems: "À vérifier", ok: "Prêt",
    probs: { name: "nom manquant", gtin: "code-barres invalide" } as Record<string, string>,
    perProduct: "Étiquettes par produit", publish: "Publier les passeports", publishing: "Publication…", published: "Publié. Les étiquettes ouvrent maintenant des passeports en ligne.",
    publishOff: "La publication nécessite l'activation des comptes et un accès marque. Vous pouvez quand même prévisualiser et imprimer les étiquettes.",
    publishSignIn: "Connectez-vous avec un compte marque pour publier.", publishFail: "Publication impossible pour le moment.",
    print: "Imprimer les étiquettes", preview: "Aperçu", piece: "Pièce",
  },
  pt: {
    eyebrow: "Para marcas", title: "Passaportes para uma coleção inteira",
    body: "Carregue uma folha de cálculo com um produto por linha. Cada linha passa a ser um passaporte, e cada peça recebe o seu próprio código QR.",
    brand: "Nome da marca", file: "Carregar folha de cálculo (.csv)", sample: "Experimentar o ficheiro de exemplo", template: "Descarregar o modelo",
    columns: "Colunas: name, category, composition, made_in, gtin, care, stops, co2_kg, typical_kg. Separe os cuidados e as etapas com |, e escreva as etapas como Título @ Local.",
    products: (n: number) => `${n} produto${n === 1 ? "" : "s"}`, problems: "Rever", ok: "Pronto",
    probs: { name: "falta o nome", gtin: "código de barras inválido" } as Record<string, string>,
    perProduct: "Etiquetas por produto", publish: "Publicar passaportes", publishing: "A publicar…", published: "Publicado. As etiquetas abrem agora passaportes em linha.",
    publishOff: "Publicar exige as contas ativas e um acesso de marca. Pode na mesma pré-visualizar e imprimir as etiquetas.",
    publishSignIn: "Inicie sessão com uma conta de marca para publicar.", publishFail: "Não foi possível publicar agora.",
    print: "Imprimir etiquetas", preview: "Pré-visualizar", piece: "Peça",
  },
} as const;

export default function BrandPortal() {
  const { lang: l0 } = useLanguage();
  const lang = (l0 === "fr" || l0 === "pt" ? l0 : "en") as keyof typeof COPY;
  const c = COPY[lang];
  const [brand, setBrand] = useState("Atelier Example");
  const [csv, setCsv] = useState(() => (new URLSearchParams(window.location.search).get("sample") ? SAMPLE_CSV : ""));
  const [perProduct, setPerProduct] = useState(3);
  const [state, setState] = useState<"idle" | "publishing" | "done" | "error" | "signin">("idle");
  const [brandId, setBrandId] = useState<string | null>(null);
  const results: RowResult[] = useMemo(() => parseCsv(csv).map((r, i) => rowToRecord(r, brand.trim() || "Brand", i)), [csv, brand]);
  const origin = window.location.origin;
  // Previews open before publishing, from this tab's copy.
  useEffect(() => {
    try { sessionStorage.setItem("wornwith:brandPreview", JSON.stringify(results.map((r) => r.record))); } catch { /* ignore */ }
  }, [results]);

  useEffect(() => {
    if (!CLOUD_ON || !cloudSignedIn()) return;
    void import("../lib/cloudSync").then(async (m) => { const b = await m.myBrands(); if (b[0]) { setBrandId(b[0].id); setBrand(b[0].name); } });
  }, []);

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setCsv(await f.text());
  };
  const template = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([SAMPLE_CSV], { type: "text/csv" }));
    a.download = "wornwith-passports-template.csv";
    a.click();
  };
  const publish = async () => {
    if (!brandId) return setState("signin");
    setState("publishing");
    const m = await import("../lib/cloudSync");
    const ok = await m.publishItems(brandId, results.filter((r) => !r.problems.length).map((r) => r.record), results.filter((r) => !r.problems.length).map((r) => r.gtin));
    setState(ok ? "done" : "error");
  };
  const tags = results.filter((r) => !r.problems.length).flatMap((r) => Array.from({ length: perProduct }, (_, i) => ({ r, serial: String(i + 1).padStart(4, "0") })));

  return (
    <StandaloneShell right={c.eyebrow}>
      <style>{`@media print { header, .no-print { display: none !important; } .tag-sheet { display: grid !important; grid-template-columns: repeat(3, 1fr); gap: 6mm; } .tag { break-inside: avoid; } }`}</style>
      <section className="no-print pt-8 md:pt-12 max-w-[760px]">
        <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-clay">{c.eyebrow}</p>
        <h1 className="mt-2 font-display italic text-[2.2rem] md:text-[3rem] leading-tight">{c.title}</h1>
        <p className="mt-2 font-sans text-[15px] text-clay leading-relaxed">{c.body}</p>

        <div className="mt-8 grid md:grid-cols-[1fr_auto] gap-4 items-end">
          <label className="block">
            <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{c.brand}</span>
            <input value={brand} onChange={(e) => setBrand(e.target.value)} disabled={!!brandId} className="mt-1.5 w-full min-h-[44px] rounded-[12px] border border-line bg-paper px-3.5 font-sans text-[15px] text-ink" />
          </label>
          <label className="btn-primary cursor-pointer"><Upload size={15} strokeWidth={1.5} className="mr-2" aria-hidden="true" />{c.file}<input type="file" accept=".csv,text/csv" className="sr-only" onChange={upload} /></label>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          <button type="button" onClick={() => setCsv(SAMPLE_CSV)} className="min-h-[44px] font-sans text-[13px] text-ink underline underline-offset-4 decoration-ink/30">{c.sample}</button>
          <button type="button" onClick={template} className="min-h-[44px] inline-flex items-center gap-1.5 font-sans text-[13px] text-ink underline underline-offset-4 decoration-ink/30"><FileSpreadsheet size={14} strokeWidth={1.5} aria-hidden="true" />{c.template}</button>
        </div>
        <p className="mt-2 font-sans text-[12px] text-clay leading-relaxed">{c.columns}</p>
      </section>

      {results.length > 0 && (
        <>
          <section className="no-print mt-10">
            <h2 className="font-display italic text-[1.8rem] leading-tight">{c.products(results.length)}</h2>
            <ul className="mt-5 grid md:grid-cols-2 gap-4">
              {results.map(({ record, problems, gtin }) => (
                <li key={record.id} className="rounded-card border border-line p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display italic text-[21px] leading-tight">{record.name.en || "—"}</p>
                      <p className="mt-1 font-sans text-[12px] text-clay">{[record.composition.en, record.madeIn.en, gtin].filter(Boolean).join(" · ")}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 font-sans text-[10.5px] uppercase tracking-[0.14em] border ${problems.length ? "text-[#8E3D52] border-[#8E3D52]/40" : "text-[#4F6A4C] border-[#4F6A4C]/40"}`}>{problems.length ? c.problems : c.ok}</span>
                  </div>
                  {problems.length > 0 && <p className="mt-2 font-sans text-[12px] text-[#8E3D52]">{problems.map((p) => c.probs[p] ?? p).join(", ")}</p>}
                  {record.stops.length > 0 && <p className="mt-3 font-sans text-[12px] text-ink/80">{record.stops.map((s) => s.title.en).join(" → ")}</p>}
                  {!problems.length && <a href={`/${lang}?item=${record.id}`} className="mt-3 inline-flex min-h-[36px] items-center font-sans text-[12px] text-ink underline underline-offset-4 decoration-ink/30">{c.preview}: /{lang}?item={record.id}</a>}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-end gap-4">
              <label className="block">
                <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{c.perProduct}</span>
                <input type="number" min={1} max={200} value={perProduct} onChange={(e) => setPerProduct(Math.max(1, Math.min(200, Number(e.target.value) || 1)))} className="mt-1.5 block w-28 min-h-[44px] rounded-[12px] border border-line bg-paper px-3.5 font-sans text-[15px] text-ink" />
              </label>
              <button type="button" onClick={() => window.print()} className="btn-secondary"><Printer size={15} strokeWidth={1.5} className="mr-2" aria-hidden="true" />{c.print}</button>
              <button type="button" onClick={publish} disabled={!CLOUD_ON || state === "publishing"} className="btn-primary disabled:opacity-50">{state === "publishing" ? c.publishing : c.publish}</button>
            </div>
            <p className="mt-3 font-sans text-[12px] text-clay" aria-live="polite">
              {!CLOUD_ON ? c.publishOff : state === "done" ? c.published : state === "error" ? c.publishFail : state === "signin" ? c.publishSignIn : ""}
            </p>
          </section>

          <section className="mt-10">
            <ul className="tag-sheet grid grid-cols-2 md:grid-cols-4 gap-4">
              {tags.map(({ r, serial }) => {
                const url = `${origin}/en?item=${r.record.id}&serial=${serial}`;
                return (
                  <li key={`${r.record.id}-${serial}`} className="tag rounded-card border border-line p-4 flex flex-col items-center text-center">
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-clay">{r.record.brand}</p>
                    <div className="mt-3 bg-white p-2 rounded-[8px]"><QRCodeSVG value={url} size={112} fgColor="#2B2622" title={url} /></div>
                    <p className="mt-3 font-display italic text-[15px] leading-tight">{r.record.name.en}</p>
                    <p className="mt-1 font-sans text-[10px] text-clay">{c.piece} {serial}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </StandaloneShell>
  );
}
