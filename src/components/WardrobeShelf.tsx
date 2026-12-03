import { useMemo, useRef, useState } from "react";
import { Search, CalendarDays, Camera, Sparkles, PenLine, X, RotateCcw } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import { type WardrobeItem, logWardrobeEvent, compressImage } from "../lib/persistence";

// My Wardrobe, the shelf: a quiet summary, one smart nudge drawn from the
// owner's own wear, each piece as a card with a wear line, and two ways to
// add: snap a piece (AI reads the photo and fills in the details) or write a
// memory by hand. Loaded with the Wardrobe chapter; its new copy lives here.

type Tag = { garment: boolean; name: string; category: string; color: string; fabric: string; season: string; brand: string; note: string };

const COPY = {
  en: {
    pieces: (n: number) => (n === 1 ? "piece" : "pieces"),
    wears: "wears",
    nextLife: "given a next life",
    rediscover: "Rediscover",
    rediscoverLine: (name: string, n: number) => `${name} has only been out ${n === 1 ? "once" : `${n} times`}. Give it another outing this week.`,
    favourite: "Most worn",
    favouriteLine: (name: string, n: number) => `${name}: ${n} wears and counting. A gentle brush and a night to air keep it at its best.`,
    snap: "Snap a piece",
    write: "Write a memory",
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
    privacy: "Saved on this device only. Photos are read once by AI to fill in the details and aren't stored.",
  },
  fr: {
    pieces: (n: number) => (n === 1 ? "pièce" : "pièces"),
    wears: "portés",
    nextLife: "offertes à une autre vie",
    rediscover: "À redécouvrir",
    rediscoverLine: (name: string, n: number) => `${name} n'est sorti${n === 1 ? " qu'une fois" : ` que ${n} fois`}. Offrez-lui une sortie cette semaine.`,
    favourite: "Le plus porté",
    favouriteLine: (name: string, n: number) => `${name} : ${n} sorties et ce n'est pas fini. Un coup de brosse et une nuit à l'air le gardent au mieux.`,
    snap: "Photographier",
    write: "Écrire un souvenir",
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
    privacy: "Enregistré sur cet appareil uniquement. Les photos sont lues une fois par l'IA et ne sont pas conservées.",
  },
  pt: {
    pieces: (n: number) => (n === 1 ? "peça" : "peças"),
    wears: "usos",
    nextLife: "com uma nova vida",
    rediscover: "Redescobrir",
    rediscoverLine: (name: string, n: number) => `${name} só saiu ${n === 1 ? "uma vez" : `${n} vezes`}. Dê-lhe outra saída esta semana.`,
    favourite: "Mais usado",
    favouriteLine: (name: string, n: number) => `${name}: ${n} usos e a contar. Uma escovadela suave e uma noite a arejar mantêm-no impecável.`,
    snap: "Fotografar peça",
    write: "Escrever memória",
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
    privacy: "Guardado só neste dispositivo. As fotos são lidas uma vez pela IA e não são guardadas.",
  },
} as const;

// Muted house tones for pieces without a photo.
const TONES = ["#2B2622", "#5F7A5C", "#8E3D52", "#1B2951", "#8A7056"];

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
  const [mode, setMode] = useState<"none" | "snap" | "write">("none");
  const [reading, setReading] = useState<"idle" | "busy" | "done" | "none" | "error">("idle");
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [note, setNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const totalWears = items.reduce((n, it) => n + wearCount(it.worn), 0);
  const nextLife = items.filter((it) => it.resold).length;
  const maxWear = Math.max(1, ...items.map((it) => wearCount(it.worn)));
  const insight = useMemo(() => shelfInsight(items, nameOf), [items, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const q = search.trim().toLowerCase();
  const shown = items
    .map((it, i) => ({ it, i }))
    .filter(({ it }) => (!q || `${nameOf(it)} ${noteOf(it)} ${it.brand ?? ""}`.toLowerCase().includes(q)) && (!dateFilter || it.loggedAt === dateFilter));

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

      {/* One smart line from the owner's own wear. */}
      {insight && (
        <div className="mt-4 flex gap-3 rounded-[18px] bg-cream border border-line px-4 py-3.5">
          <Sparkles size={15} strokeWidth={1.5} className="text-[#8E3D52] mt-0.5 shrink-0" aria-hidden="true" />
          <p className="font-sans text-[12.5px] text-ink/85 leading-relaxed">
            <span className="block font-sans text-[9.5px] uppercase tracking-[0.2em] text-[#8E3D52] mb-0.5">
              {insight.kind === "rediscover" ? c.rediscover : c.favourite}
            </span>
            {insight.kind === "rediscover" ? c.rediscoverLine(insight.name, insight.n) : c.favouriteLine(insight.name, insight.n)}
          </p>
        </div>
      )}

      {/* Search and date, one quiet line. */}
      <div className="mt-5 flex items-center gap-2 border-b border-line">
        <Search size={14} strokeWidth={1.6} className="text-clay shrink-0" aria-hidden="true" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("search_placeholder")}
          aria-label={t("search_placeholder")}
          className="flex-1 min-w-0 bg-transparent py-2.5 font-sans text-[13px] text-ink placeholder:text-clay/70 focus:outline-none"
        />
        <label className="relative w-9 h-9 flex items-center justify-center rounded-full cursor-pointer shrink-0">
          <CalendarDays size={15} strokeWidth={1.6} className={dateFilter ? "text-[#8E3D52]" : "text-clay"} aria-hidden="true" />
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} aria-label={c.filter} className="absolute inset-0 opacity-0 cursor-pointer" />
        </label>
        {(q || dateFilter) && (
          <button type="button" onClick={() => { setSearch(""); setDateFilter(""); }} className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#8E3D52] shrink-0">
            {c.clear}
          </button>
        )}
      </div>

      {/* The pieces. */}
      <ul className="mt-1">
        {shown.length === 0 && <li className="py-6 text-center font-sans text-[12px] text-clay">{c.none}</li>}
        {shown.map(({ it, i }) => {
          const n = nameOf(it);
          const wears = wearCount(it.worn);
          return (
            <li key={i} className="relative border-b border-line">
              <button type="button" onClick={(e) => { e.stopPropagation(); onSelect(i); }} aria-label={c.open(n)} className="w-full flex items-center gap-3.5 py-3.5 pr-8 text-left">
                {it.photo ? (
                  <img src={it.photo} alt="" className="w-14 h-14 rounded-[14px] object-cover shrink-0" />
                ) : (
                  <span
                    aria-hidden="true"
                    className="w-14 h-14 rounded-[14px] shrink-0 flex items-center justify-center font-display italic text-[24px] text-white/90"
                    style={{ background: `linear-gradient(145deg, ${TONES[i % TONES.length]}, ${TONES[i % TONES.length]}cc)` }}
                  >
                    {n.charAt(0)}
                  </span>
                )}
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-2 flex-wrap">
                    <span className="font-display italic text-[18px] leading-tight text-ink">{n}</span>
                    {it.tag === "DPP" && <span className="font-sans text-[8.5px] uppercase tracking-[0.16em] text-[#5F7A5C] border border-[#5F7A5C]/40 rounded-full px-1.5 py-[1px]">{c.passport}</span>}
                    {it.resold && <span className="font-sans text-[8.5px] uppercase tracking-[0.16em] text-[#8E3D52] border border-[#8E3D52]/35 rounded-full px-1.5 py-[1px]">{c.resold}</span>}
                  </span>
                  {it.brand && <span className="block font-sans text-[9.5px] uppercase tracking-[0.2em] text-clay mt-0.5">{it.brand}</span>}
                  <span className="block font-sans text-[11.5px] text-clay mt-1 truncate">{noteOf(it)}</span>
                  {/* Wear line: how much this piece is lived in, next to the most-worn. */}
                  <span className="mt-2 flex items-center gap-2">
                    <span className="h-[2px] flex-1 max-w-[140px] bg-line rounded-full overflow-hidden">
                      <span className="block h-full rounded-full bg-ink/70" style={{ width: `${Math.max(6, (wears / maxWear) * 100)}%` }} />
                    </span>
                    <span className="font-sans text-[10px] text-clay">{c.worn(wears)}</span>
                  </span>
                </span>
              </button>
              <div className="absolute right-0 top-3.5 flex flex-col items-end gap-2">
                <button type="button" onClick={(e) => { e.stopPropagation(); update(items.filter((_, j) => j !== i)); }} aria-label={c.remove(n)} className="w-7 h-7 -mr-1.5 flex items-center justify-center text-clay hover:text-[#8E3D52]">
                  <X size={13} strokeWidth={1.75} />
                </button>
              </div>
              {!it.resold && it.tag !== "DPP" && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); update(items.map((x, j) => (j === i ? { ...x, resold: true } : x))); }}
                  className="absolute right-0 bottom-3.5 font-sans text-[9.5px] uppercase tracking-[0.14em] text-clay hover:text-[#8E3D52]"
                >
                  {c.markResold}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {/* Add: snap a piece with AI, or write a memory. */}
      {mode === "none" ? (
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center justify-center gap-2 rounded-full bg-ink text-paper py-3 font-sans text-[11px] uppercase tracking-[0.12em]">
            <Camera size={14} strokeWidth={1.6} /> {c.snap}
            <span className="inline-flex items-center gap-0.5 rounded-full bg-white/15 px-1.5 py-[1px] text-[8.5px]"><Sparkles size={8} strokeWidth={2} />AI</span>
          </button>
          <button type="button" onClick={() => setMode("write")} className="flex items-center justify-center gap-2 rounded-full border border-ink/25 text-ink py-3 font-sans text-[11px] uppercase tracking-[0.12em]">
            <PenLine size={14} strokeWidth={1.6} /> {c.write}
          </button>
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
              <button type="button" onClick={save} disabled={!name.trim()} className="w-full mt-4 rounded-full bg-ink text-paper py-3 font-sans text-[11px] uppercase tracking-[0.14em] disabled:opacity-40">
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
    </div>
  );
}
