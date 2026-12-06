import { useEffect, useRef, useState } from "react";
import { ScanLine, Tag, ExternalLink, Keyboard } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import StandaloneShell from "../components/StandaloneShell";
import { classifyScan, type ScanResult } from "../lib/scan";
import { findOwnedByGtin } from "../lib/items/owned";
import { COAT, OTHER_ITEM_IDS } from "../lib/items/coat";

// Scan any tag (?mode=scan): a QR code or NFC link from Worn With Care opens
// its passport; a GS1 Digital Link or a printed barcode is looked up; any
// other address is a brand's own page, so we say so and offer to add the
// piece from its care label. Works in a shop, before or after buying.

const COPY = {
  en: {
    eyebrow: "Scan a tag", title: "Point at the QR code or barcode",
    body: "On the hang tag, the care label or a sewn-in tag. In a shop or at home.",
    start: "Start the camera", stop: "Stop", denied: "The camera isn't available. You can type the code instead.",
    type: "Type or paste the code", go: "Look it up",
    label: "Add it from the care label instead",
    ours: "Opening its passport…",
    gs1Title: "A standard product tag", gs1: (g: string) => `This tag follows the GS1 standard (product ${g}). The brand hasn't shared its passport with Worn With Care yet.`,
    serial: (s: string) => `It also names this exact piece: ${s}.`,
    barTitle: "A product barcode", bar: (g: string) => `Barcode ${g} identifies the product, not this piece. No brand has shared a passport for it yet.`,
    urlTitle: (h: string) => `This tag opens ${h}`, url: "That's the brand's own page. It isn't a passport Worn With Care can read, so nothing from it is copied here.",
    unknownTitle: "That code couldn't be read", unknown: "Try again with more light, or add the piece from its care label.",
    found: "You've added this product before.", openMine: "Open your passport",
    open: (h: string) => `Open ${h}`,
    inShop: "In a shop? You can look now, then add it from its care label once it's yours.",
    again: "Scan another",
  },
  fr: {
    eyebrow: "Scanner une étiquette", title: "Visez le QR code ou le code-barres",
    body: "Sur l'étiquette volante, l'étiquette d'entretien ou une étiquette cousue. En boutique ou chez vous.",
    start: "Activer l'appareil photo", stop: "Arrêter", denied: "L'appareil photo n'est pas disponible. Vous pouvez saisir le code.",
    type: "Saisir ou coller le code", go: "Rechercher",
    label: "L'ajouter plutôt d'après l'étiquette",
    ours: "Ouverture de son passeport…",
    gs1Title: "Une étiquette produit standard", gs1: (g: string) => `Cette étiquette suit la norme GS1 (produit ${g}). La marque n'a pas encore partagé son passeport avec Worn With Care.`,
    serial: (s: string) => `Elle désigne aussi cette pièce précise : ${s}.`,
    barTitle: "Un code-barres produit", bar: (g: string) => `Le code ${g} identifie le produit, pas cette pièce. Aucune marque n'a encore partagé de passeport pour lui.`,
    urlTitle: (h: string) => `Cette étiquette ouvre ${h}`, url: "C'est la page de la marque. Ce n'est pas un passeport que Worn With Care peut lire : rien n'en est copié ici.",
    unknownTitle: "Ce code n'a pas pu être lu", unknown: "Réessayez avec plus de lumière, ou ajoutez la pièce d'après son étiquette.",
    found: "Vous avez déjà ajouté ce produit.", openMine: "Ouvrir votre passeport",
    open: (h: string) => `Ouvrir ${h}`,
    inShop: "En boutique ? Regardez maintenant, puis ajoutez-la d'après son étiquette une fois à vous.",
    again: "Scanner une autre",
  },
  pt: {
    eyebrow: "Digitalizar uma etiqueta", title: "Aponte para o código QR ou de barras",
    body: "Na etiqueta pendurada, na etiqueta de cuidados ou numa etiqueta cosida. Na loja ou em casa.",
    start: "Ligar a câmara", stop: "Parar", denied: "A câmara não está disponível. Pode escrever o código.",
    type: "Escrever ou colar o código", go: "Procurar",
    label: "Acrescentar antes pela etiqueta",
    ours: "A abrir o passaporte…",
    gs1Title: "Uma etiqueta de produto padrão", gs1: (g: string) => `Esta etiqueta segue a norma GS1 (produto ${g}). A marca ainda não partilhou o passaporte com a Worn With Care.`,
    serial: (s: string) => `Também identifica esta peça em concreto: ${s}.`,
    barTitle: "Um código de barras de produto", bar: (g: string) => `O código ${g} identifica o produto, não esta peça. Nenhuma marca partilhou ainda um passaporte para ele.`,
    urlTitle: (h: string) => `Esta etiqueta abre ${h}`, url: "É a página da própria marca. Não é um passaporte que a Worn With Care consiga ler, por isso nada é copiado para aqui.",
    unknownTitle: "Não foi possível ler o código", unknown: "Tente de novo com mais luz, ou acrescente a peça pela etiqueta.",
    found: "Já acrescentou este produto.", openMine: "Abrir o seu passaporte",
    open: (h: string) => `Abrir ${h}`,
    inShop: "Na loja? Pode ver agora e acrescentá-la pela etiqueta quando for sua.",
    again: "Digitalizar outra",
  },
} as const;

type Detector = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };

export default function ScanTag() {
  const { lang: l0 } = useLanguage();
  const lang = (l0 === "fr" || l0 === "pt" ? l0 : "en") as keyof typeof COPY;
  const c = COPY[lang];
  const video = useRef<HTMLVideoElement>(null);
  const stopRef = useRef<() => void>(() => {});
  const [live, setLive] = useState(false);
  const [denied, setDenied] = useState(false);
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<ScanResult | null>(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    return code ? classifyScan(code) : null;
  });

  const handle = (raw: string) => {
    stopRef.current();
    const r = classifyScan(raw);
    if (r.kind === "ours") {
      const known = r.itemId === COAT.id || OTHER_ITEM_IDS.includes(r.itemId) || /^[ub]-/.test(r.itemId);
      if (known) {
        window.location.href = `/${lang}${r.itemId === COAT.id ? "" : `?item=${r.itemId}`}${r.serial ? `${r.itemId === COAT.id ? "?" : "&"}serial=${encodeURIComponent(r.serial)}` : ""}`;
      }
    }
    setResult(r);
  };

  const start = async () => {
    setDenied(false);
    setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      const v = video.current!;
      v.srcObject = stream;
      await v.play();
      setLive(true);
      let done = false;
      const stopAll = () => { done = true; stream.getTracks().forEach((t) => t.stop()); setLive(false); };
      stopRef.current = stopAll;
      const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
      if (BD) {
        const det = new BD({ formats: ["qr_code", "ean_13", "ean_8", "upc_a", "upc_e", "data_matrix", "code_128"] });
        const tick = async () => {
          if (done) return;
          try { const found = await det.detect(v); if (found[0]?.rawValue) return handle(found[0].rawValue); } catch { /* keep looking */ }
          window.setTimeout(tick, 250);
        };
        void tick();
      } else {
        // Safari and others without BarcodeDetector: a JavaScript reader.
        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromVideoElement(v, (res) => { if (res && !done) handle(res.getText()); });
        stopRef.current = () => { controls.stop(); stopAll(); };
      }
    } catch {
      setDenied(true);
      setLive(false);
    }
  };

  useEffect(() => () => stopRef.current(), []);

  const addHref = (r?: ScanResult) => {
    const p = new URLSearchParams({ mode: "add" });
    if (r && (r.kind === "gs1" || r.kind === "barcode")) p.set("gtin", r.gtin);
    if (r?.kind === "gs1" && r.serial) p.set("serial", r.serial);
    if (r?.kind === "gs1" || r?.kind === "url") p.set("src", r.url);
    return `/${lang}?${p.toString()}`;
  };
  const mine = result && (result.kind === "gs1" || result.kind === "barcode") ? findOwnedByGtin(result.gtin) : undefined;

  return (
    <StandaloneShell right={c.eyebrow}>
      <section className="pt-8 md:pt-12 max-w-[560px] mx-auto">
        <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-clay">{c.eyebrow}</p>
        <h1 className="mt-2 font-display italic text-[2.2rem] md:text-[2.8rem] leading-tight">{c.title}</h1>
        <p className="mt-2 font-sans text-[14px] text-clay leading-relaxed">{c.body}</p>

        {!result && (
          <>
            <div className="mt-6 relative overflow-hidden rounded-card bg-ink aspect-[4/5] flex items-center justify-center">
              <video ref={video} playsInline muted className={`absolute inset-0 w-full h-full object-cover ${live ? "" : "opacity-0"}`} />
              <span aria-hidden="true" className="absolute inset-[18%] rounded-[18px] border-2 border-white/80" />
              {!live && (
                <button type="button" onClick={start} className="relative z-10 btn-primary !bg-paper !text-ink"><ScanLine size={16} strokeWidth={1.5} className="mr-2" aria-hidden="true" />{c.start}</button>
              )}
              {live && <button type="button" onClick={() => stopRef.current()} className="absolute z-10 bottom-4 btn-secondary !bg-paper/90">{c.stop}</button>}
            </div>
            {denied && <p className="mt-3 font-sans text-[13px] text-[#8E3D52]">{c.denied}</p>}
            <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) handle(typed); }}>
              <label htmlFor="scan-type" className="sr-only">{c.type}</label>
              <span className="relative flex-1">
                <Keyboard size={15} strokeWidth={1.4} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-clay" aria-hidden="true" />
                <input id="scan-type" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={c.type} className="w-full min-h-[44px] rounded-full border border-line bg-paper pl-10 pr-4 font-sans text-[14px] text-ink placeholder:text-clay focus:outline-none focus:border-ink" />
              </span>
              <button type="submit" className="btn-secondary">{c.go}</button>
            </form>
            <a href={addHref()} className="mt-4 inline-flex items-center gap-2 min-h-[44px] font-sans text-[13px] text-ink underline underline-offset-4 decoration-ink/30"><Tag size={14} strokeWidth={1.5} aria-hidden="true" />{c.label}</a>
          </>
        )}

        {result && (
          <div className="mt-7 rounded-card border border-line p-5 md:p-6 fade-up" aria-live="polite">
            {result.kind === "ours" ? (
              <p className="font-display italic text-[22px]">{c.ours}</p>
            ) : (
              <>
                <p className="font-display italic text-[24px] leading-tight">
                  {result.kind === "gs1" ? c.gs1Title : result.kind === "barcode" ? c.barTitle : result.kind === "url" ? c.urlTitle(result.host) : c.unknownTitle}
                </p>
                <p className="mt-2 font-sans text-[14px] text-clay leading-relaxed">
                  {result.kind === "gs1" ? c.gs1(result.gtin) : result.kind === "barcode" ? c.bar(result.gtin) : result.kind === "url" ? c.url : c.unknown}
                </p>
                {result.kind === "gs1" && result.serial && <p className="mt-2 font-sans text-[14px] text-clay">{c.serial(result.serial)}</p>}
                {mine && <p className="mt-3 font-sans text-[14px] text-ink">{c.found}</p>}
                <div className="mt-5 flex flex-wrap gap-3">
                  {mine ? <a href={`/${lang}?item=${mine.id}`} className="btn-primary">{c.openMine}</a> : <a href={addHref(result)} className="btn-primary">{c.label}</a>}
                  {(result.kind === "url" || result.kind === "gs1") && (
                    <a href={result.url} target="_blank" rel="noopener noreferrer" className="btn-secondary">{c.open(result.kind === "url" ? result.host : new URL(result.url).hostname.replace(/^www\./, ""))}<ExternalLink size={13} strokeWidth={1.5} className="ml-2" aria-hidden="true" /></a>
                  )}
                </div>
                <p className="mt-5 font-sans text-[12px] text-clay leading-relaxed">{c.inShop}</p>
                <button type="button" onClick={() => setResult(null)} className="mt-3 min-h-[44px] font-sans text-[13px] text-ink underline underline-offset-4 decoration-ink/30">{c.again}</button>
              </>
            )}
          </div>
        )}
      </section>
    </StandaloneShell>
  );
}
