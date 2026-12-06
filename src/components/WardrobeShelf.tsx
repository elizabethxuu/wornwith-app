import { useEffect, useMemo, useRef, useState } from "react";
import { Search, CalendarDays, Camera, Sparkles, PenLine, RotateCcw, MoreHorizontal, LayoutGrid, List, Pin, ChevronLeft, ChevronRight, ScanLine, Tag } from "lucide-react";
import { IMPACT } from "../lib/passportRecord";
import { useLanguage } from "../lib/i18n";
import { type WardrobeItem, logWardrobeEvent, compressImage } from "../lib/persistence";
import { SEED_ITEM_IDS } from "../lib/items/types";

// The passport a piece belongs to, if it has one.
const passportOf = (it: WardrobeItem) => it.itemId ?? (it.tag === "DPP" ? "4f2a" : SEED_ITEM_IDS[it.nameKey ?? ""]);

// My Wardrobe, the shelf: a quiet summary, one smart nudge drawn from the
// owner's own wear, each piece as a card with a wear line, and two ways to
// add: snap a piece (AI reads the photo and fills in the details) or write a
// memory by hand. Loaded with the Wardrobe chapter; its new copy lives here.

type Tag = { garment: boolean; name: string; category: string; color: string; fabric: string; season: string; brand: string; note: string };

const COPY = {
  en: {
    nextLifeLine: (name: string) => `${name} has gone on to a new home, with its story intact.`,
    prevPiece: "Previous piece",
    nextPiece: "Next piece",
    goPiece: (n: number) => `Show piece ${n}`,
    recents: "Recents",
    pinned: "Pinned",
    searchRecents: "Search recents…",
    searchPinned: "Search pinned…",
    pin: "Pin",
    unpin: "Unpin",
    openPassport: "Open its passport",
    noPins: "Nothing pinned yet. Pin a piece from its … menu.",
    pieces: (n: number) => (n === 1 ? "piece" : "pieces"),
    wears: "wears",
    nextLife: "given a next life",
    rediscover: "Rediscover",
    rediscoverLine: (name: string, n: number) => `${name} has only been out ${n === 1 ? "once" : `${n} times`}. Give it another outing this week.`,
    favourite: "Most worn",
    favouriteLine: (name: string, n: number) => `${name}: ${n} wears and counting. A gentle brush and a night to air keep it at its best.`,
    snap: "Snap a piece",
    write: "Write a memory",
    scanTag: "Scan a tag", addLabel: "Add from a care label",
    reading: "Reading the photo…",
    found: "Here's what we see. Change anything before saving.",
    notGarment: "We couldn't spot a garment in that photo. Try another, or fill it in yourself.",
    unavailable: "Photo reading is unavailable right now. You can fill it in yourself.",
    name: "Name",
    brand: "Brand (if known)",
    details: "Details",
    save: "Add to wardrobe",
    cancel: "Cancel",
    retake: "Another photo",
    passport: "Digital Passport",
    resold: "Resold",
    markResold: "Mark resold",
    remove: (n: string) => `Remove ${n}`,
    open: (n: string) => `Open ${n}`,
    worn: (n: number) => `Worn ${n}×`,
    filter: "Filter by date",
    clear: "Clear",
    none: "Nothing matches.",
    perWear: (v: string) => `${v} kg CO₂e per wear`,
    nextLifeTitle: "Given a next life",
    more: (n: string) => `More for ${n}`,
    listView: "List",
    gridView: "Gallery",
    keep: "Back in my wardrobe",
    privacy: "Saved on this device only. Photos are read once by AI to fill in the details and aren't stored.",
  },
  fr: {
    nextLifeLine: (name: string) => `${name} a trouvé un nouveau foyer, avec toute son histoire.`,
    prevPiece: "Pièce précédente",
    nextPiece: "Pièce suivante",
    goPiece: (n: number) => `Afficher la pièce ${n}`,
    recents: "Récents",
    pinned: "Épinglés",
    searchRecents: "Rechercher dans les récents…",
    searchPinned: "Rechercher dans les épinglés…",
    pin: "Épingler",
    unpin: "Désépingler",
    openPassport: "Ouvrir son passeport",
    noPins: "Rien d'épinglé pour l'instant. Épinglez une pièce depuis son menu ….",
    pieces: (n: number) => (n === 1 ? "pièce" : "pièces"),
    wears: "portés",
    nextLife: "offertes à une autre vie",
    rediscover: "À redécouvrir",
    rediscoverLine: (name: string, n: number) => `${name} n'est sorti${n === 1 ? " qu'une fois" : ` que ${n} fois`}. Offrez-lui une sortie cette semaine.`,
    favourite: "Le plus porté",
    favouriteLine: (name: string, n: number) => `${name} : ${n} sorties et ce n'est pas fini. Un coup de brosse et une nuit à l'air le gardent au mieux.`,
    snap: "Photographier",
    write: "Écrire un souvenir",
    scanTag: "Scanner une étiquette", addLabel: "Ajouter d'après l'étiquette",
    reading: "Lecture de la photo…",
    found: "Voici ce que nous voyons. Modifiez avant d'enregistrer.",
    notGarment: "Aucun vêtement repéré sur cette photo. Essayez-en une autre, ou remplissez vous-même.",
    unavailable: "La lecture de photo est indisponible. Vous pouvez remplir vous-même.",
    name: "Nom",
    brand: "Marque (si connue)",
    details: "Détails",
    save: "Ajouter à la garde-robe",
    cancel: "Annuler",
    retake: "Autre photo",
    passport: "Passeport numérique",
    resold: "Revendu",
    markResold: "Marquer revendu",
    remove: (n: string) => `Retirer ${n}`,
    open: (n: string) => `Ouvrir ${n}`,
    worn: (n: number) => `Porté ${n}×`,
    filter: "Filtrer par date",
    clear: "Effacer",
    none: "Aucun résultat.",
    perWear: (v: string) => `${v} kg CO₂e par port`,
    nextLifeTitle: "Offertes à une autre vie",
    more: (n: string) => `Plus pour ${n}`,
    listView: "Liste",
    gridView: "Galerie",
    keep: "De retour dans ma garde-robe",
    privacy: "Enregistré sur cet appareil uniquement. Les photos sont lues une fois par l'IA et ne sont pas conservées.",
  },
  pt: {
    nextLifeLine: (name: string) => `${name} seguiu para uma nova casa, com a sua história intacta.`,
    prevPiece: "Peça anterior",
    nextPiece: "Peça seguinte",
    goPiece: (n: number) => `Mostrar a peça ${n}`,
    recents: "Recentes",
    pinned: "Fixados",
    searchRecents: "Pesquisar recentes…",
    searchPinned: "Pesquisar fixados…",
    pin: "Fixar",
    unpin: "Desafixar",
    openPassport: "Abrir o passaporte",
    noPins: "Nada fixado ainda. Fixe uma peça no menu ….",
    pieces: (n: number) => (n === 1 ? "peça" : "peças"),
    wears: "usos",
    nextLife: "com uma nova vida",
    rediscover: "Redescobrir",
    rediscoverLine: (name: string, n: number) => `${name} só saiu ${n === 1 ? "uma vez" : `${n} vezes`}. Dê-lhe outra saída esta semana.`,
    favourite: "Mais usado",
    favouriteLine: (name: string, n: number) => `${name}: ${n} usos e a contar. Uma escovadela suave e uma noite a arejar mantêm-no impecável.`,
    snap: "Fotografar peça",
    write: "Escrever memória",
    scanTag: "Digitalizar etiqueta", addLabel: "Acrescentar pela etiqueta",
    reading: "A ler a foto…",
    found: "Eis o que vemos. Altere o que quiser antes de guardar.",
    notGarment: "Não encontrámos uma peça nesta foto. Tente outra, ou preencha à mão.",
    unavailable: "A leitura de fotos está indisponível. Pode preencher à mão.",
    name: "Nome",
    brand: "Marca (se souber)",
    details: "Detalhes",
    save: "Adicionar ao guarda-roupa",
    cancel: "Cancelar",
    retake: "Outra foto",
    passport: "Passaporte digital",
    resold: "Revendido",
    markResold: "Marcar revendido",
    remove: (n: string) => `Remover ${n}`,
    open: (n: string) => `Abrir ${n}`,
    worn: (n: number) => `Usado ${n}×`,
    filter: "Filtrar por data",
    clear: "Limpar",
    none: "Nada corresponde.",
    perWear: (v: string) => `${v} kg CO₂e por uso`,
    nextLifeTitle: "Com uma nova vida",
    more: (n: string) => `Mais para ${n}`,
    listView: "Lista",
    gridView: "Galeria",
    keep: "De volta ao guarda-roupa",
    privacy: "Guardado só neste dispositivo. As fotos são lidas uma vez pela IA e não são guardadas.",
  },
} as const;

// Muted house tones for pieces without a photo.
const TONES = ["#2B2622", "#5F7A5C", "#8E3D52", "#1B2951", "#8A7056"];

// A piece's picture: the owner's own photo, the coat's portrait for the
// passport piece, or a satin stand-in in the piece's tone with a fine line
// drawing of the garment, until a real photo is added.
const SILHOUETTE: Record<string, string> = {
  dress: "M24 12 L22 26 M36 12 L38 26 M22 26 Q30 30 38 26 L44 70 Q30 74 16 70 Z",
  trousers: "M20 14 H40 M20 14 L16 72 H27 L30 34 L33 72 H44 L40 14",
  coat: "M30 10 V14 M22 16 L30 13 L38 16 L45 24 L42 70 H18 L15 24 Z M30 16 V70 M25 16 L30 26 L35 16",
};
const kindOf = (it: WardrobeItem) =>
  it.nameKey === "seed_name_silk" || /dress|robe|vestido/i.test(it.name) ? "dress"
  : it.nameKey === "seed_name_linen" || /trouser|pant|jean|pantalon|calça/i.test(it.name) ? "trousers"
  : "coat";

export function PieceImage({ it, i, className = "", stamp }: { it: WardrobeItem; i: number; className?: string; stamp?: string }) {
  const own = it.photo ?? (it.nameKey === "seed_name_marais" || it.tag === "DPP" ? "/images/wardrobe/coat.webp" : it.nameKey === "seed_name_silk" ? "/images/wardrobe/dress.webp" : it.nameKey === "seed_name_linen" ? "/images/wardrobe/trousers.webp" : null);
  const tone = it.nameKey === "seed_name_silk" ? "#5F7A5C" : it.nameKey === "seed_name_linen" ? "#8E3D52" : TONES[i % TONES.length];
  return (
    <span aria-hidden="true" className={`relative block overflow-hidden bg-[#E9E0D5] ${className}`}>
      {own ? (
        <img src={own} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <>
          <img src="/images/wardrobe/satin.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
          <span className="absolute inset-0" style={{ background: tone, mixBlendMode: "multiply", opacity: 0.55 }} />
          <svg viewBox="0 0 60 84" className="absolute inset-[16%] w-[68%] h-[68%]" fill="none" stroke="white" strokeOpacity="0.92" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
            <path d={SILHOUETTE[kindOf(it)]} vectorEffect="non-scaling-stroke" />
          </svg>
        </>
      )}
      {stamp && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="-rotate-12 border border-white/80 text-white/95 font-sans text-[10px] md:text-[11px] uppercase tracking-[0.24em] px-2.5 py-1 bg-[#8E3D52]/35 backdrop-blur-[1px]">{stamp}</span>
        </span>
      )}
    </span>
  );
}

export const wearCount = (worn: string) => parseInt(worn, 10) || 0;

// One line drawn from the owner's own wear: a piece to bring back out, or
// care for the one they reach for most.
export function shelfInsight(items: WardrobeItem[], nameOf: (it: WardrobeItem) => string) {
  const active = items.filter((it) => !it.resold);
  if (!active.length) return null;
  const rare = active.filter((it) => wearCount(it.worn) <= 3).sort((a, b) => wearCount(a.worn) - wearCount(b.worn))[0];
  if (rare) return { kind: "rediscover" as const, name: nameOf(rare), n: wearCount(rare.worn) };
  const top = [...active].sort((a, b) => wearCount(b.worn) - wearCount(a.worn))[0];
  return { kind: "favourite" as const, name: nameOf(top), n: wearCount(top.worn) };
}

export default function WardrobeShelf({
  items,
  onChange,
  onSelect,
}: {
  items: WardrobeItem[];
  onChange: (updated: WardrobeItem[]) => void;
  onSelect: (index: number) => void;
}) {
  const { t, lang } = useLanguage();
  const c = COPY[lang];
  const nameOf = (it: WardrobeItem) => (it.nameKey ? t(it.nameKey) : it.name);
  const noteOf = (it: WardrobeItem) => (it.noteKey ? t(it.noteKey) : it.note);

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [tab, setTab] = useState<"recents" | "pinned">("recents");
  const [mode, setMode] = useState<"none" | "snap" | "write">("none");
  const [reading, setReading] = useState<"idle" | "busy" | "done" | "none" | "error">("idle");
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [note, setNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  // List on phones, the lookbook grid on wider screens; the owner can switch.
  const [view, setView] = useState<"list" | "grid">(() => (typeof window !== "undefined" && window.matchMedia?.("(min-width: 768px)").matches ? "grid" : "list"));
  // The quiet "…" menu on each piece.
  const [menu, setMenu] = useState<number | null>(null);
  useEffect(() => {
    if (menu === null) return;
    const close = () => setMenu(null);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(null); };
    window.addEventListener("click", close);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("click", close); window.removeEventListener("keydown", onKey); };
  }, [menu]);

  const totalWears = items.reduce((n, it) => n + wearCount(it.worn), 0);
  const nextLife = items.filter((it) => it.resold).length;
  const maxWear = Math.max(1, ...items.map((it) => wearCount(it.worn)));
  // One note per piece: pieces in use first (most worn first), then those given a next life.
  const notes = useMemo(() => items.map((it, i) => ({ it, i })).sort((a, b) => Number(!!a.it.resold) - Number(!!b.it.resold) || wearCount(b.it.worn) - wearCount(a.it.worn)), [items]);
  const [noteAt, setNoteAt] = useState(0);
  const coatTotal = IMPACT.co2CategoryAverageKg - IMPACT.co2SavedKg;
  const perWearOf = (it: WardrobeItem) => (it.tag === "DPP" && wearCount(it.worn) > 0 ? (coatTotal / wearCount(it.worn)).toLocaleString(lang === "en" ? "en-US" : lang === "fr" ? "fr-FR" : "pt-PT", { maximumFractionDigits: 2 }) : null);

  const q = search.trim().toLowerCase();
  // The passport coat starts pinned; any piece can be pinned or unpinned.
  const isPinned = (it: WardrobeItem) => it.pinned ?? it.tag === "DPP";
  const shown = items
    .map((it, i) => ({ it, i }))
    .filter(({ it }) => (tab === "recents" || isPinned(it)) && (!q || `${nameOf(it)} ${noteOf(it)} ${it.brand ?? ""}`.toLowerCase().includes(q)) && (!dateFilter || it.loggedAt === dateFilter))
    .sort((a, b) => (b.it.loggedAt ?? "").localeCompare(a.it.loggedAt ?? ""));

  const update = (updated: WardrobeItem[]) => onChange(updated);
  const resetForm = () => {
    setMode("none"); setReading("idle"); setPhoto(null); setName(""); setBrand(""); setNote("");
  };

  // Snap a piece: compress, show it, and let AI fill in the fields.
  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    setMode("snap");
    setReading("busy");
    try {
      const small = await compressImage(file);
      setPhoto(small);
      const res = await fetch("/api/care-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "tag", imageBase64: small.split(",")[1], mimeType: small.slice(5, small.indexOf(";")) || "image/jpeg", lang }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error();
      const tag: Tag = json.answer;
      if (!tag.garment) { setReading("none"); return; }
      setName(tag.name);
      setBrand(tag.brand);
      setNote([tag.color, tag.fabric, tag.season !== "all-year" ? tag.season : ""].filter(Boolean).join(" · ") + (tag.note ? ` — ${tag.note}` : ""));
      setReading("done");
    } catch {
      setReading("error");
    }
  };

  const save = () => {
    if (!name.trim()) return;
    const item: WardrobeItem = {
      name: name.trim(),
      tag: null,
      worn: "1×",
      note: note.trim() || "Just now",
      loggedAt: new Date().toISOString().slice(0, 10),
      ...(brand.trim() ? { brand: brand.trim() } : {}),
      ...(photo ? { photo } : {}),
    };
    update([...items, item]);
    logWardrobeEvent(item);
    resetForm();
  };

  const field = "w-full bg-transparent border-b border-line px-0 py-2 font-sans text-[13px] text-ink placeholder:text-clay/70 focus:outline-none focus:border-ink";

  return (
    <div className="mt-2">
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ""; }} />

      {/* Summary: three figures on one hairline. */}
      <dl className="grid grid-cols-3 border-y border-line divide-x divide-line">
        {[
          [String(items.length), c.pieces(items.length)],
          [String(totalWears), c.wears],
          [String(nextLife), c.nextLife],
        ].map(([v, l]) => (
          <div key={l} className="py-3 text-center">
            <dt className="sr-only">{l}</dt>
            <dd className="font-display italic text-[26px] leading-none text-ink">{v}</dd>
            <dd aria-hidden="true" className="mt-1.5 font-sans text-[9px] uppercase tracking-[0.18em] text-clay">{l}</dd>
          </div>
        ))}
      </dl>

      {/* A line for each piece, drawn from its own wear: step through them. */}
      {notes.length > 0 && (() => {
        const { it, i } = notes[noteAt % notes.length];
        const n = wearCount(it.worn);
        const kind = it.resold ? "next" : n <= 3 ? "rediscover" : "favourite";
        return (
          <>
            <div key={i} className="fade-up mt-4 rounded-card bg-paper border border-line p-3 pr-4 flex items-center gap-4" aria-live="polite">
              <PieceImage it={it} i={i} className="w-[72px] h-[96px] md:w-[84px] md:h-[112px] rounded-[14px] shrink-0" />
              <div className="min-w-0">
                <p className="font-sans text-[9.5px] md:text-[11px] uppercase tracking-[0.2em] text-ink">{kind === "next" ? c.nextLifeTitle : kind === "rediscover" ? c.rediscover : c.favourite}</p>
                <p className="font-sans text-[12.5px] md:text-[14px] text-ink/85 leading-relaxed mt-1">
                  {kind === "next" ? c.nextLifeLine(nameOf(it)) : kind === "rediscover" ? c.rediscoverLine(nameOf(it), n) : c.favouriteLine(nameOf(it), n)}
                </p>
                {!it.resold && perWearOf(it) && (
                  <p className="mt-2 inline-flex items-center rounded-full bg-paper px-2.5 py-1 font-sans text-[11px] md:text-[12px] text-ink shadow-[inset_0_0_0_1px_rgba(43,38,34,0.08)]">{c.perWear(perWearOf(it)!)}</p>
                )}
              </div>
            </div>
            {notes.length > 1 && (
              <div className="mt-3 flex justify-center">
                <div className="inline-flex items-center gap-1 rounded-full bg-paper px-1.5 py-1 shadow-[0_0_0_1px_rgb(var(--c-line)),0_2px_8px_-4px_rgba(43,38,34,0.2)]">
                  <button type="button" onClick={(e) => { e.stopPropagation(); setNoteAt((noteAt - 1 + notes.length) % notes.length); }} aria-label={c.prevPiece} className="w-8 h-8 flex items-center justify-center text-clay hover:text-ink"><ChevronLeft size={16} strokeWidth={1.8} /></button>
                  {notes.map((_, k) => (
                    <button key={k} type="button" onClick={(e) => { e.stopPropagation(); setNoteAt(k); }} aria-label={c.goPiece(k + 1)} aria-current={k === noteAt % notes.length} className="w-6 h-8 flex items-center justify-center">
                      <span className={`block rounded-full transition-all ${k === noteAt % notes.length ? "w-2 h-2 bg-ink" : "w-1.5 h-1.5 bg-ink/25"}`} />
                    </button>
                  ))}
                  <button type="button" onClick={(e) => { e.stopPropagation(); setNoteAt((noteAt + 1) % notes.length); }} aria-label={c.nextPiece} className="w-8 h-8 flex items-center justify-center text-clay hover:text-ink"><ChevronRight size={16} strokeWidth={1.8} /></button>
                </div>
              </div>
            )}
          </>
        );
      })()}

      {/* Add: snap a piece with AI, or write a memory. */}
      {mode === "none" ? (
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-primary px-2">
            <Camera size={14} strokeWidth={1.6} /> {c.snap}
            <span className="inline-flex items-center gap-0.5 rounded-full bg-white/15 px-1.5 py-[1px] text-[8.5px]"><Sparkles size={8} strokeWidth={2} />AI</span>
          </button>
          <button type="button" onClick={() => setMode("write")} className="btn-secondary px-2">
            <PenLine size={14} strokeWidth={1.6} /> {c.write}
          </button>
          {/* A full passport: scan its tag, or read its care label. */}
          <div className="col-span-2 mt-1 flex flex-wrap items-center justify-center gap-x-5">
            <a href={`/${lang}?mode=scan`} className="inline-flex items-center gap-1.5 min-h-[44px] font-sans text-[12px] text-ink underline underline-offset-4 decoration-ink/30"><ScanLine size={14} strokeWidth={1.5} aria-hidden="true" />{c.scanTag}</a>
            <a href={`/${lang}?mode=add`} className="inline-flex items-center gap-1.5 min-h-[44px] font-sans text-[12px] text-ink underline underline-offset-4 decoration-ink/30"><Tag size={14} strokeWidth={1.5} aria-hidden="true" />{c.addLabel}</a>
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-[22px] border border-line bg-cream px-4 py-4 fade-up" aria-live="polite">
          {photo && (
            <div className="relative overflow-hidden rounded-[16px] aspect-[4/3] bg-ink/5 mb-3">
              <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover" />
              {reading === "busy" && <div className="care-scan absolute inset-x-0 h-16 -top-16" />}
            </div>
          )}
          {mode === "snap" && (
            <p className="font-display italic text-[15px] text-ink/85 mb-1">
              {reading === "busy" ? c.reading : reading === "done" ? c.found : reading === "none" ? c.notGarment : reading === "error" ? c.unavailable : ""}
            </p>
          )}
          {reading !== "busy" && (
            <>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={c.name} aria-label={c.name} className={field} />
              <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder={c.brand} aria-label={c.brand} className={field} />
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={mode === "write" ? t("memory_placeholder") : c.details} aria-label={c.details} className={field} />
              <button type="button" onClick={save} disabled={!name.trim()} className="btn-primary w-full mt-4">
                {c.save}
              </button>
              <div className="flex items-center justify-center gap-6 mt-3">
                {mode === "snap" && (
                  <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 font-sans text-[10.5px] uppercase tracking-[0.14em] text-ink">
                    <RotateCcw size={12} strokeWidth={1.6} /> {c.retake}
                  </button>
                )}
                <button type="button" onClick={resetForm} className="font-sans text-[10.5px] uppercase tracking-[0.14em] text-clay">{c.cancel}</button>
              </div>
            </>
          )}
          <p className="mt-3 font-sans text-[9.5px] text-clay leading-relaxed">{c.privacy}</p>
        </div>
      )}

      {/* Recents / Pinned, then search and the list / gallery switch. */}
      <div role="tablist" aria-label={c.recents + " / " + c.pinned} className="mt-7 flex items-center gap-6">
        {(["recents", "pinned"] as const).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`pb-1.5 font-sans text-[13px] md:text-[14px] transition-colors border-b ${tab === k ? "text-ink border-ink" : "text-clay border-transparent hover:text-ink"}`}>
            {k === "recents" ? c.recents : c.pinned}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className="flex-1 min-w-0 flex items-center gap-2 rounded-full bg-paper px-4 shadow-[inset_0_0_0_1px_rgb(var(--c-line))]">
          <Search size={15} strokeWidth={1.6} className="text-clay shrink-0" aria-hidden="true" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab === "recents" ? c.searchRecents : c.searchPinned}
            aria-label={tab === "recents" ? c.searchRecents : c.searchPinned}
            className="flex-1 min-w-0 bg-transparent py-2.5 font-sans text-[13px] md:text-[14px] text-ink placeholder:text-clay focus:outline-none"
          />
          {(q || dateFilter) && (
            <button type="button" onClick={() => { setSearch(""); setDateFilter(""); }} className="font-sans text-[11px] text-[#8E3D52] shrink-0">
              {c.clear}
            </button>
          )}
          <label className="relative w-8 h-8 -mr-2 flex items-center justify-center rounded-full cursor-pointer shrink-0">
            <CalendarDays size={15} strokeWidth={1.6} className={dateFilter ? "text-[#8E3D52]" : "text-clay"} aria-hidden="true" />
            <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} aria-label={c.filter} className="absolute inset-0 opacity-0 cursor-pointer" />
          </label>
        </div>
        <span className="flex items-center shrink-0 rounded-full bg-ink/[0.06] p-[3px]">
          {([["list", List, c.listView], ["grid", LayoutGrid, c.gridView]] as const).map(([v, Icon, label]) => (
            <button key={v} type="button" onClick={(e) => { e.stopPropagation(); setView(v); }} aria-pressed={view === v} aria-label={label} title={label}
              className={`w-9 h-9 flex items-center justify-center rounded-full transition-all ${view === v ? "bg-paper text-ink shadow-[0_1px_4px_rgba(43,38,34,0.14)]" : "text-clay hover:text-ink"}`}>
              <Icon size={15} strokeWidth={1.6} />
            </button>
          ))}
        </span>
      </div>

      {/* The pieces: a list, or a lookbook of photo cards. */}
      {shown.length === 0 && <p className="py-8 text-center font-display italic text-[15px] text-clay">{tab === "pinned" && !q && !dateFilter ? c.noPins : c.none}</p>}
      <ul className={view === "grid" ? "mt-5 grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-7" : "mt-1"}>
        {shown.map(({ it, i }) => {
          const n = nameOf(it);
          const wears = wearCount(it.worn);
          const memory = noteOf(it);
          const menuButton = (
            <div className="relative">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setMenu(menu === i ? null : i); }}
                aria-label={c.more(n)}
                aria-expanded={menu === i}
                className={`w-9 h-9 flex items-center justify-center rounded-full text-clay hover:text-ink ${view === "grid" ? "bg-paper/85 backdrop-blur-sm text-ink shadow-sm" : ""}`}
              >
                <MoreHorizontal size={16} strokeWidth={1.6} />
              </button>
              {menu === i && (
                <div onClick={(e) => e.stopPropagation()} className="absolute right-0 top-10 z-20 min-w-[200px] rounded-2xl bg-paper py-1.5 shadow-[0_0_0_1px_rgba(43,38,34,0.08),0_16px_36px_-16px_rgba(43,38,34,0.45)] fade-up">
                  <button type="button" onClick={() => { update(items.map((x, j) => (j === i ? { ...x, pinned: !isPinned(x) } : x))); setMenu(null); }} className="w-full text-left px-4 py-2.5 font-sans text-[13px] text-ink hover:bg-ink/[0.04]">
                    {isPinned(it) ? c.unpin : c.pin}
                  </button>
                  {passportOf(it) && (
                    passportOf(it) === "4f2a" ? (
                      <button type="button" onClick={() => { setMenu(null); window.dispatchEvent(new CustomEvent("wwc:go", { detail: 0 })); }} className="w-full text-left px-4 py-2.5 font-sans text-[13px] text-ink hover:bg-ink/[0.04]">{c.openPassport}</button>
                    ) : (
                      <a href={`/${lang}?item=${passportOf(it)}`} className="block px-4 py-2.5 font-sans text-[13px] text-ink hover:bg-ink/[0.04]">{c.openPassport}</a>
                    )
                  )}
                  {it.tag !== "DPP" && (
                    <button type="button" onClick={() => { update(items.map((x, j) => (j === i ? { ...x, resold: !x.resold } : x))); setMenu(null); }} className="w-full text-left px-4 py-2.5 font-sans text-[13px] text-ink hover:bg-ink/[0.04]">
                      {it.resold ? c.keep : c.markResold}
                    </button>
                  )}
                  <button type="button" onClick={() => { update(items.filter((_, j) => j !== i)); setMenu(null); }} className="w-full text-left px-4 py-2.5 font-sans text-[13px] text-[#8E3D52] hover:bg-ink/[0.04]">
                    {c.remove(n)}
                  </button>
                </div>
              )}
            </div>
          );
          const chips = (
            <>
              {isPinned(it) && <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-paper/90 text-ink"><Pin size={10} strokeWidth={1.8} aria-label={c.pinned} /></span>}
              {passportOf(it) && <span className="font-sans text-[8.5px] md:text-[9.5px] uppercase tracking-[0.16em] text-[#5F7A5C] border border-[#5F7A5C]/40 rounded-full px-1.5 py-[1px] bg-paper/90">{c.passport}</span>}
              {it.resold && <span className="font-sans text-[8.5px] md:text-[9.5px] uppercase tracking-[0.16em] text-[#8E3D52] border border-[#8E3D52]/35 rounded-full px-1.5 py-[1px] bg-paper/90">{c.resold}</span>}
            </>
          );
          return view === "grid" ? (
            <li key={i} className="relative">
              <button type="button" onClick={(e) => { e.stopPropagation(); onSelect(i); }} aria-label={c.open(n)} className="group w-full text-left">
                <PieceImage it={it} i={i} className="w-full aspect-[3/4] rounded-[18px] transition-transform duration-500 group-hover:scale-[1.015]" />
                <span className="block mt-3 font-display italic text-[18px] md:text-[20px] leading-tight text-ink">{n}</span>
                {it.brand && <span className="block font-sans text-[9.5px] md:text-[10.5px] uppercase tracking-[0.2em] text-clay mt-1">{it.brand}</span>}
                {memory && <span className="block font-display italic text-[14px] md:text-[15px] text-ink/70 mt-1.5 truncate">{memory}</span>}
                <span className="block font-sans text-[11px] md:text-[12px] text-clay mt-1.5">{c.worn(wears)}</span>
              </button>
              <span className="absolute left-2.5 top-2.5 flex gap-1.5 pointer-events-none">{chips}</span>
              <div className="absolute right-2 top-2">{menuButton}</div>
            </li>
          ) : (
            <li key={i} className="relative border-b border-line">
              <button type="button" onClick={(e) => { e.stopPropagation(); onSelect(i); }} aria-label={c.open(n)} className="w-full flex items-center gap-4 py-3.5 pr-10 text-left">
                <PieceImage it={it} i={i} className="w-16 h-[84px] rounded-[14px] shrink-0" />
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-2 flex-wrap">
                    <span className="font-display italic text-[18px] md:text-[20px] leading-tight text-ink">{n}</span>
                    {chips}
                  </span>
                  {it.brand && <span className="block font-sans text-[9.5px] md:text-[10.5px] uppercase tracking-[0.2em] text-clay mt-0.5">{it.brand}</span>}
                  {memory && <span className="block font-display italic text-[14px] md:text-[15px] text-ink/70 mt-1 truncate">{memory}</span>}
                  <span className="mt-2 flex items-center gap-2">
                    <span className="h-[2px] flex-1 max-w-[140px] bg-line rounded-full overflow-hidden">
                      <span className="block h-full rounded-full bg-ink/70" style={{ width: `${Math.max(6, (wears / maxWear) * 100)}%` }} />
                    </span>
                    <span className="font-sans text-[10px] md:text-[11px] text-clay">{c.worn(wears)}</span>
                  </span>
                </span>
              </button>
              <div className="absolute right-0 top-3">{menuButton}</div>
            </li>
          );
        })}
      </ul>

      {/* Given a next life: the pieces that went on, with a soft stamp. */}
      {items.some((it) => it.resold) && (
        <section aria-labelledby="next-life-title" className="mt-8">
          <p id="next-life-title" className="font-sans text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-clay">{c.nextLifeTitle}</p>
          <ul className="mt-3 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {items.map((it, i) => it.resold && (
              <li key={i} className="shrink-0 w-[112px] md:w-[132px]">
                <button type="button" onClick={(e) => { e.stopPropagation(); onSelect(i); }} aria-label={c.open(nameOf(it))} className="w-full text-left">
                  <PieceImage it={it} i={i} stamp={c.resold} className="w-full aspect-[3/4] rounded-[14px] grayscale-[35%]" />
                  <span className="block mt-2 font-display italic text-[14px] md:text-[15px] leading-tight text-ink/80 truncate">{nameOf(it)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

    </div>
  );
}
