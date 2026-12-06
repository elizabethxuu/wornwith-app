import { useRef, useState } from "react";
import { Camera, Sparkles, Tag } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import StandaloneShell from "../components/StandaloneShell";
import { compressImage, loadWardrobe, saveWardrobe } from "../lib/persistence";
import { CATEGORY_CO2, loadOwned, newOwnedId, saveOwned, type OwnedRecord } from "../lib/items/owned";
import { demoActive, SAMPLE_SWEATER } from "../lib/demo";

// Make a passport for any garment: photograph its care label (and the piece),
// the label is read for what's printed on it, the owner checks it, and it is
// saved as their own passport, marked as added by them, not the brand.
// Opened at ?mode=add, with &gtin= / &serial= / &src= when it comes from a scan.

const CATS = ["coat", "jacket", "knit", "shirt", "top", "dress", "skirt", "trousers", "jeans", "shoes", "bag", "accessory", "other"] as const;

const COPY = {
  en: {
    eyebrow: "Add a garment", title: "Make its passport",
    body: "Photograph the care label. We read only what's printed on it. Add a photo of the piece too, if you like.",
    label: "Care label", piece: "The piece", optional: "Optional", retake: "Retake",
    read: "Read the label", reading: "Reading…", manual: "Fill it in myself",
    readFail: "The label couldn't be read just now. You can fill it in yourself.",
    check: "Check what we read", checkBody: "Change anything that isn't right. Nothing here is guessed: empty means it wasn't printed.",
    name: "Name", brand: "Brand", type: "Type", comp: "Made of", made: "Made in", size: "Size", care: "Care, one per line",
    cats: { coat: "Coat", jacket: "Jacket", knit: "Knit", shirt: "Shirt", top: "Top", dress: "Dress", skirt: "Skirt", trousers: "Trousers", jeans: "Jeans", shoes: "Shoes", bag: "Bag", accessory: "Accessory", other: "Other" },
    addPhoto: "Add a photo of the piece", photoHint: "Add your own photo; you can then have it redrawn as a studio photo, with logos left out.",
    studio: "Make a studio photo", studioing: "Making the photo…", studioNote: "Redrawn by AI on a plain wall, so your wardrobe looks like one set. Logos are left out.", useMine: "Use my own photo", useStudio: "Use the studio photo", studioFail: "The studio photo couldn't be made just now. Your own photo is kept.",
    typical: (k: number, cat: string) => `A typical ${cat.toLowerCase()} is around ${k} kg CO₂e. That figure is for the category, not this piece.`,
    save: "Save its passport", fromScan: (h: string) => `From the tag you scanned (${h}).`,
    owner: "It will be marked as added by you from its label, not from the brand.",
  },
  fr: {
    eyebrow: "Ajouter un vêtement", title: "Créer son passeport",
    body: "Photographiez l'étiquette d'entretien. Nous ne lisons que ce qui y est imprimé. Ajoutez une photo de la pièce si vous le souhaitez.",
    label: "Étiquette", piece: "La pièce", optional: "Facultatif", retake: "Reprendre",
    read: "Lire l'étiquette", reading: "Lecture…", manual: "Remplir moi-même",
    readFail: "L'étiquette n'a pas pu être lue pour le moment. Vous pouvez la remplir vous-même.",
    check: "Vérifiez ce que nous avons lu", checkBody: "Corrigez ce qui ne va pas. Rien n'est deviné : un champ vide n'était pas imprimé.",
    name: "Nom", brand: "Marque", type: "Type", comp: "Matière", made: "Fabriqué en", size: "Taille", care: "Entretien, un par ligne",
    cats: { coat: "Manteau", jacket: "Veste", knit: "Maille", shirt: "Chemise", top: "Haut", dress: "Robe", skirt: "Jupe", trousers: "Pantalon", jeans: "Jean", shoes: "Chaussures", bag: "Sac", accessory: "Accessoire", other: "Autre" },
    addPhoto: "Ajouter une photo de la pièce", photoHint: "Ajoutez votre photo ; vous pourrez ensuite la faire redessiner en photo studio, sans logos.",
    studio: "Créer une photo studio", studioing: "Création de la photo…", studioNote: "Redessinée par IA sur un mur uni, pour que votre garde-robe forme un ensemble. Les logos sont retirés.", useMine: "Garder ma photo", useStudio: "Utiliser la photo studio", studioFail: "La photo studio n'a pas pu être créée pour le moment. Votre photo est conservée.",
    typical: (k: number, cat: string) => `Une pièce de ce type (${cat.toLowerCase()}) représente environ ${k} kg CO₂e. C'est un chiffre de catégorie, pas celui de cette pièce.`,
    save: "Enregistrer son passeport", fromScan: (h: string) => `D'après l'étiquette scannée (${h}).`,
    owner: "Il sera indiqué comme ajouté par vous d'après son étiquette, pas par la marque.",
  },
  pt: {
    eyebrow: "Acrescentar uma peça", title: "Criar o passaporte",
    body: "Fotografe a etiqueta de cuidados. Lemos apenas o que está impresso. Junte uma foto da peça, se quiser.",
    label: "Etiqueta", piece: "A peça", optional: "Opcional", retake: "Repetir",
    read: "Ler a etiqueta", reading: "A ler…", manual: "Preencher eu",
    readFail: "Não foi possível ler a etiqueta agora. Pode preenchê-la à mão.",
    check: "Confirme o que lemos", checkBody: "Corrija o que não estiver certo. Nada é adivinhado: vazio significa que não estava impresso.",
    name: "Nome", brand: "Marca", type: "Tipo", comp: "Feito de", made: "Feito em", size: "Tamanho", care: "Cuidados, um por linha",
    cats: { coat: "Casaco", jacket: "Blusão", knit: "Malha", shirt: "Camisa", top: "Top", dress: "Vestido", skirt: "Saia", trousers: "Calças", jeans: "Jeans", shoes: "Sapatos", bag: "Mala", accessory: "Acessório", other: "Outro" },
    addPhoto: "Juntar uma foto da peça", photoHint: "Junte a sua foto; depois pode redesenhá-la como foto de estúdio, sem logótipos.",
    studio: "Criar foto de estúdio", studioing: "A criar a foto…", studioNote: "Redesenhada por IA numa parede lisa, para o guarda-roupa parecer um conjunto. Os logótipos ficam de fora.", useMine: "Usar a minha foto", useStudio: "Usar a foto de estúdio", studioFail: "Não foi possível criar a foto de estúdio agora. A sua foto mantém-se.",
    typical: (k: number, cat: string) => `Uma peça deste tipo (${cat.toLowerCase()}) ronda ${k} kg CO₂e. É um valor da categoria, não desta peça.`,
    save: "Guardar o passaporte", fromScan: (h: string) => `A partir da etiqueta digitalizada (${h}).`,
    owner: "Fica assinalado como acrescentado por si a partir da etiqueta, não pela marca.",
  },
} as const;

type Draft = { name: string; brand: string; category: string; composition: string; madeIn: string; size: string; care: string };
const empty: Draft = { name: "", brand: "", category: "other", composition: "", madeIn: "", size: "", care: "" };

async function ask(mode: "label" | "tag", dataUrl: string, lang: string) {
  const [meta, imageBase64] = dataUrl.split(",");
  const mimeType = /image\/(png|webp)/.exec(meta)?.[0] ?? "image/jpeg";
  const res = await fetch("/api/care-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode, imageBase64, mimeType, lang }) });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) throw new Error(json?.error || "failed");
  return json.answer;
}

// Photos are kept small on the device (storage is limited): 640px JPEG.
function shrink(dataUrl: string, max = 640, quality = 0.8): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function AddGarment() {
  const { lang: l0 } = useLanguage();
  const lang = (l0 === "fr" || l0 === "pt" ? l0 : "en") as keyof typeof COPY;
  const c = COPY[lang];
  const params = new URLSearchParams(window.location.search);
  const gtin = params.get("gtin") ?? "";
  const serial = params.get("serial") ?? "";
  const src = params.get("src") ?? "";
  const startReview = demoActive() && params.get("step") === "review";

  const [labelPhoto, setLabelPhoto] = useState<string | null>(null);
  const [piecePhoto, setPiecePhoto] = useState<string | null>(null);
  const [studioPhoto, setStudioPhoto] = useState<string | null>(null);
  const [useStudio, setUseStudio] = useState(false);
  const [step, setStep] = useState<"photos" | "reading" | "review">(startReview ? "review" : "photos");
  const [draft, setDraft] = useState<Draft>(startReview ? { name: SAMPLE_SWEATER.name, brand: SAMPLE_SWEATER.brand, category: SAMPLE_SWEATER.category, composition: SAMPLE_SWEATER.composition, madeIn: SAMPLE_SWEATER.madeIn, size: SAMPLE_SWEATER.size ?? "", care: SAMPLE_SWEATER.care.join("\n") } : empty);
  const [note, setNote] = useState<string | null>(null);
  const [studioState, setStudioState] = useState<"idle" | "making" | "error">("idle");
  const labelInput = useRef<HTMLInputElement>(null);
  const pieceInput = useRef<HTMLInputElement>(null);

  const pick = async (e: React.ChangeEvent<HTMLInputElement>, set: (v: string) => void) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) set(await compressImage(f, 1024, 0.8));
  };

  const read = async () => {
    setStep("reading");
    setNote(null);
    try {
      const [label, tag] = await Promise.all([
        labelPhoto ? ask("label", labelPhoto, lang) : Promise.resolve(null),
        piecePhoto ? ask("tag", piecePhoto, lang).catch(() => null) : Promise.resolve(null),
      ]);
      setDraft({
        name: tag?.name ?? "",
        brand: label?.brand || tag?.brand || "",
        category: (label?.category && label.category !== "other" ? label.category : tag?.category) ?? "other",
        composition: label?.composition ?? "",
        madeIn: label?.madeIn ?? "",
        size: label?.size ?? "",
        care: (label?.care ?? []).join("\n"),
      });
    } catch {
      setNote(c.readFail);
    }
    setStep("review");
  };

  const makeStudio = async () => {
    if (!piecePhoto) return;
    setStudioState("making");
    try {
      const [meta, imageBase64] = piecePhoto.split(",");
      const mimeType = /image\/(png|webp)/.exec(meta)?.[0] ?? "image/jpeg";
      const res = await fetch("/api/item-photo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ imageBase64, mimeType }) });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.image) throw new Error("failed");
      setStudioPhoto(json.image);
      setUseStudio(true);
      setStudioState("idle");
    } catch {
      setStudioState("error");
    }
  };

  const save = async () => {
    const id = newOwnedId();
    const chosen = useStudio && studioPhoto ? studioPhoto : piecePhoto;
    const photo = chosen ? await shrink(chosen) : undefined;
    const rec: OwnedRecord = {
      id, origin: "owner", createdAt: new Date().toISOString().slice(0, 10),
      name: draft.name.trim() || c.cats[draft.category as keyof typeof c.cats] || "Garment",
      brand: draft.brand.trim(), category: draft.category, composition: draft.composition.trim(), madeIn: draft.madeIn.trim(),
      size: draft.size.trim() || undefined, care: draft.care.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 8),
      photo, studio: !!(useStudio && studioPhoto), gtin: gtin || undefined, serial: serial || undefined, sourceUrl: src || undefined,
    };
    saveOwned([rec, ...loadOwned()]);
    saveWardrobe([{ name: rec.name, itemId: id, tag: null, worn: "0×", note: "", brand: rec.brand || undefined, photo, loggedAt: rec.createdAt }, ...loadWardrobe()]);
    window.location.href = `/${lang}?item=${id}`;
  };

  const field = (k: keyof Draft, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{label}</span>
      <input value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} className="mt-1.5 w-full min-h-[44px] rounded-[12px] border border-line bg-paper px-3.5 font-sans text-[15px] text-ink focus:outline-none focus:border-ink" {...extra} />
    </label>
  );

  const shown = useStudio && studioPhoto ? studioPhoto : piecePhoto;
  const typicalKg = CATEGORY_CO2[draft.category];

  return (
    <StandaloneShell right={c.eyebrow}>
      <section className="pt-8 md:pt-12 max-w-[640px] mx-auto">
        <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-clay">{c.eyebrow}</p>
        <h1 className="mt-2 font-display italic text-[2.2rem] md:text-[2.8rem] leading-tight">{step === "review" ? c.check : c.title}</h1>
        <p className="mt-2 font-sans text-[14px] text-clay leading-relaxed">{step === "review" ? c.checkBody : c.body}</p>
        {src && <p className="mt-2 font-sans text-[12px] text-clay">{c.fromScan(src.replace(/^https?:\/\/(www\.)?/, "").split("/")[0])}</p>}

        <input ref={labelInput} type="file" accept="image/*" capture="environment" className="sr-only" aria-label={c.label} onChange={(e) => pick(e, setLabelPhoto)} />
        <input ref={pieceInput} type="file" accept="image/*" capture="environment" className="sr-only" aria-label={c.piece} onChange={(e) => pick(e, setPiecePhoto)} />
        {step !== "review" ? (
          <>
            <div className="mt-7 grid grid-cols-2 gap-3">
              {([["label", c.label, labelPhoto, labelInput, Tag], ["piece", c.piece, piecePhoto, pieceInput, Camera]] as const).map(([k, title, img, ref, Icon]) => (
                <button key={k} type="button" onClick={() => ref.current?.click()} className="relative overflow-hidden rounded-card border border-line aspect-[3/4] flex flex-col items-center justify-center gap-3 text-ink hover:bg-ink/[0.03]">
                  {img ? <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover" /> : (
                    <>
                      <span className="w-12 h-12 rounded-full bg-ink/[0.05] flex items-center justify-center"><Icon size={19} strokeWidth={1.3} aria-hidden="true" /></span>
                      <span className="font-sans text-[12px] uppercase tracking-[0.14em]">{title}</span>
                      {k === "piece" && <span className="font-sans text-[11px] text-clay">{c.optional}</span>}
                    </>
                  )}
                  {img && <span className="absolute bottom-2 left-2 right-2 rounded-full bg-paper/90 font-sans text-[11px] uppercase tracking-[0.12em] py-1.5">{title} · {c.retake}</span>}
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={read} disabled={!labelPhoto || step === "reading"} className="btn-primary disabled:opacity-50">{step === "reading" ? c.reading : c.read}</button>
              <button type="button" onClick={() => setStep("review")} className="btn-secondary">{c.manual}</button>
            </div>
          </>
        ) : (
          <>
            {note && <p className="mt-4 font-sans text-[13px] text-[#8E3D52]">{note}</p>}
            <div className="mt-7 grid md:grid-cols-[200px_1fr] gap-6">
              <div>
                <div className={`relative overflow-hidden rounded-card border border-line bg-ink/[0.04] flex items-center justify-center ${shown ? "aspect-[3/4]" : "aspect-[4/3] md:aspect-[3/4]"}`}>
                  {shown ? <img src={shown} alt="" className="absolute inset-0 w-full h-full object-cover" /> : <Camera size={22} strokeWidth={1.2} className="text-clay" aria-hidden="true" />}
                </div>
                {piecePhoto && !studioPhoto && (
                  <button type="button" onClick={makeStudio} disabled={studioState === "making"} className="btn-secondary mt-3 w-full !min-h-[40px] !py-2 disabled:opacity-60"><Sparkles size={14} strokeWidth={1.5} className="mr-2" aria-hidden="true" />{studioState === "making" ? c.studioing : c.studio}</button>
                )}
                {studioPhoto && (
                  <button type="button" onClick={() => setUseStudio(!useStudio)} className="btn-secondary mt-3 w-full !min-h-[40px] !py-2">{useStudio ? c.useMine : c.useStudio}</button>
                )}
                {!piecePhoto && <button type="button" onClick={() => pieceInput.current?.click()} className="btn-secondary mt-3 w-full !min-h-[40px] !py-2"><Camera size={14} strokeWidth={1.5} className="mr-2" aria-hidden="true" />{c.addPhoto}</button>}
                <p className="mt-2 font-sans text-[11px] text-clay leading-relaxed">{studioState === "error" ? c.studioFail : piecePhoto ? c.studioNote : c.photoHint}</p>
              </div>
              <div className="space-y-4">
                {field("name", c.name)}
                {field("brand", c.brand)}
                <label className="block">
                  <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{c.type}</span>
                  <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="mt-1.5 w-full min-h-[44px] rounded-[12px] border border-line bg-paper px-3 font-sans text-[15px] text-ink">
                    {CATS.map((k) => <option key={k} value={k}>{c.cats[k]}</option>)}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-3">{field("composition", c.comp)}{field("madeIn", c.made)}</div>
                {field("size", c.size)}
                <label className="block">
                  <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-clay">{c.care}</span>
                  <textarea value={draft.care} onChange={(e) => setDraft({ ...draft, care: e.target.value })} rows={4} className="mt-1.5 w-full rounded-[12px] border border-line bg-paper px-3.5 py-2.5 font-sans text-[15px] text-ink leading-relaxed focus:outline-none focus:border-ink" />
                </label>
                {typicalKg && <p className="font-sans text-[12px] text-clay leading-relaxed">{c.typical(typicalKg, c.cats[draft.category as keyof typeof c.cats])}</p>}
                <p className="font-sans text-[12px] text-clay leading-relaxed">{c.owner}</p>
                <button type="button" onClick={save} className="btn-primary w-full">{c.save}</button>
              </div>
            </div>
          </>
        )}
      </section>
    </StandaloneShell>
  );
}
