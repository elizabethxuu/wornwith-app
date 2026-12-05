import { useLanguage } from "../lib/i18n";

// "Certified wool, with a record you can check": the standards behind the coat
// as quiet line-drawn badges in hairline columns, then what the passport
// itself promises, as a two-column list. The badges are drawn here (no
// third-party logos), each opens the standard itself, and nothing here
// claims more than the record holds: the DPP badge is a pilot, not a seal.

type Lang = "en" | "fr" | "pt";
const COPY = {
  en: {
    h1: "Certified wool,", h2: "with a record you can check",
    rws: "Responsible Wool Standard", grs: "Global Recycled Standard", dpp: "EU DPP Pilot",
    opens: "opens in a new tab",
    claims: [
      ["Signed and anchored", "Every record is signed on Base, and no account is needed to read the passport."],
      ["Linked to the source", "Certificates link to the standard that issues them. Estimates are marked, never passed off as measured."],
      ["Ready for the EU", "Shaped around the EU's coming passport rules and tested against WCAG 2.2 AA accessibility."],
    ],
  },
  fr: {
    h1: "Une laine certifiée,", h2: "un dossier que vous pouvez vérifier",
    rws: "Responsible Wool Standard", grs: "Global Recycled Standard", dpp: "Pilote DPP de l'UE",
    opens: "s'ouvre dans un nouvel onglet",
    claims: [
      ["Signé et ancré", "Chaque dossier est signé sur Base, et aucun compte n'est nécessaire pour lire le passeport."],
      ["Relié à la source", "Les certificats renvoient au référentiel qui les délivre. Les estimations sont signalées, jamais présentées comme mesurées."],
      ["Prêt pour l'UE", "Conçu autour des futures règles européennes sur les passeports et testé selon le niveau AA des WCAG 2.2."],
    ],
  },
  pt: {
    h1: "Lã certificada,", h2: "com um registo que pode verificar",
    rws: "Responsible Wool Standard", grs: "Global Recycled Standard", dpp: "Piloto DPP da UE",
    opens: "abre num novo separador",
    claims: [
      ["Assinado e ancorado", "Cada registo é assinado na Base, e não precisa de conta para ler o passaporte."],
      ["Ligado à fonte", "Os certificados ligam à norma que os emite. As estimativas são assinaladas, nunca apresentadas como medidas."],
      ["Pronto para a UE", "Pensado para as futuras regras europeias de passaportes e testado segundo o nível AA das WCAG 2.2."],
    ],
  },
} as const;

const BADGE = { en: ["Wool", "Recycled", "EU · PILOT"], fr: ["Laine", "Recyclé", "UE · PILOTE"], pt: ["Lã", "Reciclado", "UE · PILOTO"] } as const;

const line = "rgb(var(--c-ink) / 0.55)";
const txt = { fill: "rgb(var(--c-ink) / 0.6)", fontFamily: "Inter, system-ui, sans-serif" } as const;

function SealBadge({ w }: { w: string }) {
  return (
    <svg viewBox="0 0 120 120" className="w-[44px] h-[44px]" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="none" stroke={line} strokeWidth="1.2" />
      <circle cx="60" cy="60" r="50" fill="none" stroke={line} strokeWidth="1.2" />
      <text x="60" y="54" textAnchor="middle" fontSize="17" {...txt}>RWS</text>
      <line x1="34" y1="62" x2="86" y2="62" stroke={line} strokeWidth="1.2" />
      <text x="60" y="81" textAnchor="middle" fontSize="15" {...txt}>{w}</text>
    </svg>
  );
}

function GlobeBadge({ w }: { w: string }) {
  return (
    <svg viewBox="0 0 120 120" className="w-[44px] h-[44px]" aria-hidden="true">
      <circle cx="60" cy="60" r="52" fill="none" stroke={line} strokeWidth="1.2" />
      <ellipse cx="60" cy="60" rx="24" ry="52" fill="none" stroke={line} strokeWidth="1.2" />
      <line x1="60" y1="8" x2="60" y2="112" stroke={line} strokeWidth="1.2" />
      <line x1="8" y1="60" x2="112" y2="60" stroke={line} strokeWidth="1.2" />
      <path d="M16 36 Q60 46 104 36 M16 84 Q60 74 104 84" fill="none" stroke={line} strokeWidth="1.2" />
      <rect x="33" y="44" width="54" height="32" rx="3" fill="rgb(var(--c-paper))" />
      <text x="60" y="60" textAnchor="middle" fontSize="16" {...txt}>GRS</text>
      <text x="60" y="73" textAnchor="middle" fontSize="9.5" letterSpacing="0.5" {...txt}>{w}</text>
    </svg>
  );
}

function PassportBadge({ w }: { w: string }) {
  return (
    <svg viewBox="0 0 120 120" className="w-[44px] h-[44px]" aria-hidden="true">
      <rect x="18" y="10" width="84" height="84" fill="none" stroke={line} strokeWidth="1.2" />
      <rect x="24" y="16" width="72" height="72" fill="none" stroke={line} strokeWidth="1.2" />
      <text x="60" y="58" textAnchor="middle" fontSize="22" fontStyle="italic" style={{ fill: "rgb(var(--c-ink) / 0.6)", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>DPP</text>
      <line x1="38" y1="66" x2="82" y2="66" stroke={line} strokeWidth="1.2" />
      <text x="60" y="79" textAnchor="middle" fontSize="9" letterSpacing="1.4" {...txt}>{w}</text>
    </svg>
  );
}

export default function Standards() {
  const { lang } = useLanguage();
  const l: Lang = (lang as Lang) in COPY ? (lang as Lang) : "en";
  const c = COPY[l];
  const badges = [
    { label: c.rws, art: <SealBadge w={BADGE[l][0]} />, href: "https://textileexchange.org/responsible-wool-standard/" },
    { label: c.grs, art: <GlobeBadge w={BADGE[l][1]} />, href: "https://textileexchange.org/recycled-claim-global-recycled-standard/" },
    { label: c.dpp, art: <PassportBadge w={BADGE[l][2]} />, page: "dpp-pilot" },
  ];

  const item = "flex flex-col md:flex-row items-center gap-2 md:gap-2.5 transition-opacity hover:opacity-70";
  const label = "font-sans text-[12px] leading-tight text-clay text-center md:text-left max-w-[7.5rem] md:max-w-none";

  return (
    <section aria-labelledby="standards-title" className="bg-paper mt-4">
      <div className="mx-auto max-w-[960px] px-6 py-10 md:py-12 text-center">
        <h2 id="standards-title" className="font-display text-[18px] md:text-[20px] leading-snug">
          <span className="text-ink">{c.h1}</span>{" "}
          <span className="text-clay">{c.h2}</span>
        </h2>

        <ul className="mt-5 flex justify-center gap-x-5 md:gap-x-8">
          {badges.map((b) => (
            <li key={b.label}>
              {b.href ? (
                <a href={b.href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} aria-label={`${b.label}, ${c.opens}`} className={item}>
                  {b.art}
                  <span className={label}>{b.label}</span>
                </a>
              ) : (
                <button type="button" onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new CustomEvent("wwc:open-page", { detail: b.page })); }} className={item}>
                  {b.art}
                  <span className={label}>{b.label}</span>
                </button>
              )}
            </li>
          ))}
        </ul>

        <ul className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-y-6 text-left">
          {c.claims.map(([title, body], i) => (
            <li key={title} className={`md:px-7 ${i > 0 ? "md:border-l md:border-line" : ""} first:md:pl-0 last:md:pr-0`}>
              <p className="font-sans text-[13px] md:text-[14px] font-medium text-ink">{title}</p>
              <p className="mt-1 font-sans text-[12px] md:text-[13px] leading-relaxed text-clay">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
