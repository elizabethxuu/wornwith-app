import { useEffect, useState } from "react";
import { Sprout, Factory, Ship, Store } from "lucide-react";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { SUPPLY_CHAIN, ATTESTATION, shortHex } from "../lib/passportRecord";
import { checkChain, STAGE_UIDS, type ChainCheck } from "../lib/custodyChain";

// The Materials chain: four stops, each its own attestation on Base, each
// pointing to the one before. The line fills in as far as the chain checks
// out live. Tapping a stop shows its record. Loaded on demand, so its copy
// lives here rather than in the main dictionary.

const ICONS = { wool_farm: Sprout, milling: Factory, ship: Ship, retail: Store } as const;
const SAGE = "#5F7A5C";
const SAGE_INK = "#4E6A4B";

const COPY = {
  en: {
    checking: "Checking Base…",
    count: (n: number) => `${n} of 4 stops verified`,
    none: "Chain of custody · not yet on Base",
    offline: "Couldn't reach Base just now",
    sub: "Each stop is recorded on Base, linked to the one before",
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
    checking: "Vérification sur Base…",
    count: (n: number) => `${n} étapes sur 4 vérifiées`,
    none: "Chaîne de traçabilité · pas encore sur Base",
    offline: "Base injoignable pour le moment",
    sub: "Chaque étape est enregistrée sur Base, reliée à la précédente",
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
    checking: "Verificando na Base…",
    count: (n: number) => `${n} de 4 etapas verificadas`,
    none: "Cadeia de custódia · ainda não está na Base",
    offline: "Não foi possível acessar a Base agora",
    sub: "Cada etapa é registrada na Base, ligada à anterior",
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
    <section
      aria-label={headline}
      className="mt-5 mb-2 rounded-[22px] px-4 py-5 md:px-8 md:py-7"
      style={{ background: "rgba(95,122,92,0.065)", boxShadow: "inset 0 0 0 1px rgba(95,122,92,0.16)" }}
    >
      {/* One quiet seal: the whole journey, checked on Base. */}
      <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8">
        <span
          aria-hidden="true"
          className={`shrink-0 w-9 h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center text-white text-[15px] md:text-[18px] ${!check ? "animate-pulse" : ""}`}
          style={{ background: linked > 0 ? SAGE : "rgba(95,122,92,0.25)", boxShadow: linked > 0 ? "0 0 0 5px rgba(95,122,92,0.12)" : "none" }}
        >
          {linked > 0 ? "✓" : ""}
        </span>
        <div className="min-w-0">
          <p role="status" className="font-display italic text-[20px] md:text-[26px] leading-tight text-ink">{headline}</p>
          {linked > 0 && <p className="font-sans text-[12px] md:text-[14px] text-clay mt-0.5">{c.sub}</p>}
        </div>
      </div>

      <div className="relative grid grid-cols-4">
        {/* The track, and the part of it the chain has proven so far. */}
        <div aria-hidden="true" className="absolute top-[24px] md:top-[28px] left-[12.5%] right-[12.5%] h-px" style={{ background: "rgba(95,122,92,0.22)" }} />
        <div
          aria-hidden="true"
          className="absolute top-[23.5px] md:top-[27.5px] left-[12.5%] h-[2px] transition-[width] duration-1000 ease-out"
          style={{ width: `${linked > 1 ? ((linked - 1) / 3) * 75 : 0}%`, background: SAGE }}
        />
        {SUPPLY_CHAIN.map((st, i) => {
          const Icon = ICONS[st.stage];
          const ok = check?.stops[i]?.state === "verified";
          return (
            <button
              key={st.stage}
              type="button"
              onClick={() => setSel(sel === i ? null : i)}
              aria-pressed={sel === i}
              style={{ animationDelay: `${i * 150}ms` }}
              className="pop-in relative text-center"
            >
              <span
                className={`relative w-12 h-12 md:w-14 md:h-14 mx-auto rounded-full flex items-center justify-center bg-paper transition-transform duration-300 ${sel === i ? "scale-110" : "hover:scale-105"}`}
                style={{ color: SAGE_INK, boxShadow: `inset 0 0 0 1px ${sel === i ? SAGE : "rgba(95,122,92,0.38)"}, 0 6px 16px -10px rgba(95,122,92,0.6)` }}
              >
                <Icon size={19} strokeWidth={1.3} />
                {ok && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-[18px] h-[18px] rounded-full text-white text-[10px] leading-[18px] ring-2 ring-paper"
                    style={{ background: SAGE }}
                  >
                    {"✓"}
                  </span>
                )}
              </span>
              <span className="block text-[12px] md:text-[15px] font-sans font-medium text-ink mt-2.5">{t(st.stage as TranslationKey)}</span>
              <span className="block text-[11px] md:text-[13px] font-sans text-clay mt-0.5">{st.place}</span>
            </button>
          );
        })}
      </div>

      {/* The record shows only when a stop is tapped. */}
      {s === null || sel === null ? (
        <p className="mt-5 text-center font-sans text-[11px] md:text-[13px] text-clay">{c.hint}</p>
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
