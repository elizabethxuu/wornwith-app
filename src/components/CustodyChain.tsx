import { useEffect, useState } from "react";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { SUPPLY_CHAIN, ATTESTATION, shortHex } from "../lib/passportRecord";
import { checkChain, STAGE_UIDS, type ChainCheck } from "../lib/custodyChain";

// The Materials chain: four stops, each its own attestation on Base, each
// pointing to the one before. The line fills in as far as the chain checks
// out live. Each stop is a photograph tile with its name across the bottom;
// tapping one shows its record. Loaded on demand, so its copy
// lives here rather than in the main dictionary.

const IMAGES = ["/images/chain/nz.webp", "/images/chain/italy.webp", "/images/chain/portugal.webp", "/images/chain/paris.webp"];
const SAGE = "#5F7A5C";

const COPY = {
  en: {
    places: ["New Zealand", "Italy", "Portugal", "Paris"],
    verified: "Recorded",
    checking: "Checking Base…",
    count: (n: number) => `${n} of 4 stops recorded on Base`,
    none: "Chain of custody · not yet on Base",
    offline: "Couldn't reach Base just now",
    hint: "Tap a stop to see its record",
    recorded: "Recorded",
    linksTo: "Links to",
    passport: "Passport record",
    signedBy: "Signed by",
    supplier: "Supplier signature",
    pendingSig: "Pending",
    tx: "Transaction",
    view: "View on Base",
    mismatch: "Doesn't match this page",
    waiting: "Waiting to be recorded",
    note: "Each stop is recorded on Base and points to the one before it, so the journey can't be reordered or edited. Today Worn With Care signs every stop. In a pilot, each supplier signs its own.",
  },
  fr: {
    places: ["Nouvelle-Zélande", "Italie", "Portugal", "Paris"],
    verified: "Enregistrée",
    checking: "Vérification sur Base…",
    count: (n: number) => `${n} étapes sur 4 enregistrées sur Base`,
    none: "Chaîne de traçabilité · pas encore sur Base",
    offline: "Base injoignable pour le moment",
    hint: "Touchez une étape pour voir son dossier",
    recorded: "Enregistré",
    linksTo: "Relié à",
    passport: "Dossier du passeport",
    signedBy: "Signé par",
    supplier: "Signature du fournisseur",
    pendingSig: "En attente",
    tx: "Transaction",
    view: "Voir sur Base",
    mismatch: "Ne correspond pas à cette page",
    waiting: "En attente d'enregistrement",
    note: "Chaque étape est enregistrée sur Base et pointe vers la précédente : le parcours ne peut être ni réordonné ni modifié. Aujourd'hui, Worn With Care signe chaque étape. Lors d'un pilote, chaque fournisseur signe la sienne.",
  },
  pt: {
    places: ["Nova Zelândia", "Itália", "Portugal", "Paris"],
    verified: "Registada",
    checking: "Verificando na Base…",
    count: (n: number) => `${n} de 4 etapas registadas na Base`,
    none: "Cadeia de custódia · ainda não está na Base",
    offline: "Não foi possível acessar a Base agora",
    hint: "Toque numa etapa para ver o registro",
    recorded: "Registrado",
    linksTo: "Ligado a",
    passport: "Registro do passaporte",
    signedBy: "Assinado por",
    supplier: "Assinatura do fornecedor",
    pendingSig: "Pendente",
    tx: "Transação",
    view: "Ver na Base",
    mismatch: "Não corresponde a esta página",
    waiting: "Aguardando registro",
    note: "Cada etapa é registrada na Base e aponta para a anterior, então a jornada não pode ser reordenada nem editada. Hoje a Worn With Care assina cada etapa. Num piloto, cada fornecedor assina a sua.",
  },
} as const;

const LOCALE = { en: "en-US", fr: "fr-FR", pt: "pt-PT" } as const;

export default function CustodyChain() {
  const { t, lang } = useLanguage();
  const c = COPY[lang];
  const [check, setCheck] = useState<ChainCheck | null>(null);
  const [sel, setSel] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    checkChain().then((r) => live && setCheck(r));
    return () => { live = false; };
  }, []);

  const linked = check?.linked ?? 0;
  const anyPublished = STAGE_UIDS.some(Boolean);
  const offline = check?.stops.some((s) => s.state === "unreachable");
  const headline = !check ? c.checking : offline ? c.offline : linked > 0 ? c.count(linked) : anyPublished ? c.mismatch : c.none;
  const stop = sel === null ? undefined : check?.stops[sel];
  const s = sel === null ? null : SUPPLY_CHAIN[sel];
  const date = (sec: number) => new Date(sec * 1000).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "short", year: "numeric" });

  return (
    <section aria-label={headline} className="mt-6 mb-2">
      {/* One quiet seal: the whole journey, checked on Base. */}
      <div className="flex items-center justify-center gap-2.5 mb-5 md:mb-7">
        <span
          aria-hidden="true"
          className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] ${!check ? "animate-pulse" : ""}`}
          style={{ background: linked > 0 ? SAGE : "rgba(95,122,92,0.25)" }}
        >
          {linked > 0 ? "✓" : ""}
        </span>
        <p role="status" className="font-sans uppercase tracking-[0.2em] text-[12px] md:text-[13px] text-ink">{headline}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
        {SUPPLY_CHAIN.map((st, i) => {
          const ok = check?.stops[i]?.state === "verified";
          const on = sel === i;
          return (
            <button
              key={st.stage}
              type="button"
              onClick={() => setSel(on ? null : i)}
              aria-pressed={on}
              style={{ animationDelay: `${i * 120}ms` }}
              className="pop-in group relative block aspect-[4/5] overflow-hidden bg-ink/[0.06] text-white"
            >
              <img src={IMAGES[i]} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]" />
              <span aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(20,16,14,0.62) 0%, rgba(20,16,14,0.12) 45%, rgba(20,16,14,0) 70%)" }} />
              <span className="absolute inset-x-0 bottom-0 px-2 pb-4 md:pb-6 text-center">
                <span className="block font-sans uppercase tracking-[0.18em] text-[12px] md:text-[13px] leading-snug">{t(st.stage as TranslationKey)}</span>
                <span className="block font-sans uppercase tracking-[0.18em] text-[12px] md:text-[13px] leading-snug">{c.places[i]}</span>
                {ok && <span className="mt-1.5 block font-sans text-[12px] opacity-85">✓ {c.verified}</span>}
              </span>
              <span aria-hidden="true" className={`absolute left-1/2 -translate-x-1/2 bottom-2 h-px bg-white transition-all duration-300 ${on ? "w-10" : "w-0"}`} />
            </button>
          );
        })}
      </div>

      {/* The record shows only when a stop is tapped. */}
      {s === null || sel === null ? (
        <p className="mt-4 text-center font-sans text-[12px] md:text-[13px] text-clay">{c.hint}</p>
      ) : (
      <div key={sel} className="fade-up mt-5 rounded-2xl bg-paper px-4 py-3.5 md:px-6 md:py-5 font-sans text-[12px] md:text-[14px]" style={{ boxShadow: "inset 0 0 0 1px rgba(95,122,92,0.18)" }}>
        <p className="text-[12px] font-semibold text-ink">
          {t(s.stage as TranslationKey)} <span className="font-normal text-clay">· {s.place} · {s.code}</span>
        </p>
        <dl className="mt-2 grid grid-cols-[auto,1fr] gap-x-4 gap-y-1">
          <dt className="text-clay">{c.recorded}</dt>
          <dd className="text-ink text-right">
            {stop?.state === "verified" ? date(stop.time) : stop?.state === "mismatch" ? c.mismatch : c.waiting}
          </dd>
          <dt className="text-clay">{c.linksTo}</dt>
          <dd className="text-ink text-right">{sel === 0 ? c.passport : t(SUPPLY_CHAIN[sel - 1].stage as TranslationKey)}</dd>
          <dt className="text-clay">{c.signedBy}</dt>
          <dd className="text-ink text-right">Worn With Care</dd>
          <dt className="text-clay">{c.supplier}</dt>
          <dd className="text-ink text-right">{c.pendingSig}</dd>
          {stop?.state === "verified" && (
            <>
              <dt className="text-clay">{c.tx}</dt>
              <dd className="text-ink text-right font-mono text-[10px]">{shortHex(stop.txid, 6, 4)}</dd>
            </>
          )}
        </dl>
        {stop?.state === "verified" && (
          <a
            href={`${ATTESTATION.explorer}/attestation/view/${stop.uid}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2.5 text-[10px] uppercase tracking-[0.16em] text-ink underline underline-offset-4 decoration-line"
          >
            {c.view} ↗
          </a>
        )}
        <p className="mt-3 text-[11px] text-clay leading-relaxed">{c.note}</p>
      </div>
      )}
    </section>
  );
}
