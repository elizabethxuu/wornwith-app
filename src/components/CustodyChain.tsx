import { useEffect, useState } from "react";
import { Sprout, Factory, Ship, Store } from "lucide-react";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { STOP_ACCENTS } from "../lib/mapFocus";
import { SUPPLY_CHAIN, ATTESTATION, shortHex } from "../lib/passportRecord";
import { checkChain, STAGE_UIDS, type ChainCheck } from "../lib/custodyChain";

// The Materials chain: four stops, each its own attestation on Base, each
// pointing to the one before. The line fills in as far as the chain checks
// out live. Tapping a stop shows its record. Loaded on demand, so its copy
// lives here rather than in the main dictionary.

const ICONS = { wool_farm: Sprout, milling: Factory, ship: Ship, retail: Store } as const;
const SAGE = "#5F7A5C";

const COPY = {
  en: {
    checking: "Checking Base…",
    count: (n: number) => `${n} of 4 stops recorded on Base`,
    none: "Chain of custody · not yet on Base",
    offline: "Couldn't reach Base just now",
    onBase: "On Base",
    notYet: "Not yet",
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
    count: (n: number) => `${n} étapes sur 4 enregistrées sur Base`,
    none: "Chaîne de traçabilité · pas encore sur Base",
    offline: "Base injoignable pour le moment",
    onBase: "Sur Base",
    notYet: "Pas encore",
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
    count: (n: number) => `${n} de 4 etapas registradas na Base`,
    none: "Cadeia de custódia · ainda não está na Base",
    offline: "Não foi possível acessar a Base agora",
    onBase: "Na Base",
    notYet: "Ainda não",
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
  const [sel, setSel] = useState(0);

  useEffect(() => {
    let live = true;
    checkChain().then((r) => live && setCheck(r));
    return () => { live = false; };
  }, []);

  const linked = check?.linked ?? 0;
  const anyPublished = STAGE_UIDS.some(Boolean);
  const offline = check?.stops.some((s) => s.state === "unreachable");
  const headline = !check ? c.checking : offline ? c.offline : linked > 0 ? c.count(linked) : anyPublished ? c.mismatch : c.none;
  const stop = check?.stops[sel];
  const s = SUPPLY_CHAIN[sel];
  const date = (sec: number) => new Date(sec * 1000).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="mt-2 mb-4">
      <p className="flex items-center gap-1.5 mb-3 font-sans text-[10px] uppercase tracking-[0.16em] text-clay">
        <span
          aria-hidden="true"
          className={`w-1.5 h-1.5 rounded-full ${!check ? "animate-pulse bg-clay/50" : ""}`}
          style={check ? { background: linked > 0 ? SAGE : "transparent", border: linked > 0 ? "none" : "1px solid currentColor" } : undefined}
        />
        <span role="status">{headline}</span>
      </p>

      <div className="relative grid grid-cols-4">
        {/* The track, and the part of it the chain has proven so far. */}
        <div aria-hidden="true" className="absolute top-[22px] left-[12.5%] right-[12.5%] h-px bg-line" />
        <div
          aria-hidden="true"
          className="absolute top-[21.5px] left-[12.5%] h-[2px] transition-[width] duration-1000 ease-out"
          style={{ width: `${linked > 1 ? ((linked - 1) / 3) * 75 : 0}%`, background: SAGE }}
        />
        {SUPPLY_CHAIN.map((st, i) => {
          const Icon = ICONS[st.stage];
          const ok = check?.stops[i]?.state === "verified";
          return (
            <button
              key={st.stage}
              type="button"
              onClick={() => setSel(i)}
              aria-pressed={sel === i}
              style={{ animationDelay: `${i * 150}ms` }}
              className="pop-in relative text-center"
            >
              <span
                className={`chain-glow relative w-11 h-11 mx-auto rounded-full flex items-center justify-center transition-transform ${sel === i ? "scale-110" : ""}`}
                style={{ ["--glow" as string]: STOP_ACCENTS[i % STOP_ACCENTS.length] }}
              >
                <Icon size={18} strokeWidth={1.25} />
                {ok && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full text-white text-[9px] leading-4 ring-2 ring-paper"
                    style={{ background: SAGE }}
                  >
                    {"✓"}
                  </span>
                )}
              </span>
              <span className="block text-[10px] font-sans font-semibold text-ink mt-1.5">{t(st.stage as TranslationKey)}</span>
              <span className="block text-[10px] font-sans text-clay">{st.place}</span>
              <span className="block text-[9px] font-sans text-clay tracking-wide">{st.code}</span>
              <span
                className="block mt-1 text-[8.5px] font-sans uppercase tracking-[0.14em]"
                style={{ color: ok ? SAGE : undefined }}
              >
                {ok ? c.onBase : <span className="text-clay/70">{c.notYet}</span>}
              </span>
            </button>
          );
        })}
      </div>

      {/* The selected stop's record. */}
      <div key={sel} className="fade-up mt-3 rounded-2xl border border-line bg-cream px-3.5 py-3 font-sans text-[11px]">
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
        <p className="mt-2.5 pt-2 border-t border-line text-[9.5px] text-clay leading-relaxed">{c.note}</p>
      </div>
    </div>
  );
}
