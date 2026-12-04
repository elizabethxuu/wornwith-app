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
      "Every record is signed and anchored on Base",
      "No account needed to read the passport",
      "Certificates link to the standard that issues them",
      "Estimates are marked, never passed off as measured",
      "Shaped around the EU's coming passport rules",
      "Tested against WCAG 2.2 AA accessibility",
    ],
  },
  fr: {
    h1: "Une laine certifiée,", h2: "un dossier que vous pouvez vérifier",
    rws: "Responsible Wool Standard", grs: "Global Recycled Standard", dpp: "Pilote DPP de l'UE",
    opens: "s'ouvre dans un nouvel onglet",
    claims: [
      "Chaque dossier est signé et ancré sur Base",
      "Aucun compte nécessaire pour lire le passeport",
      "Les certificats renvoient au référentiel qui les délivre",
      "Les estimations sont signalées, jamais présentées comme mesurées",
      "Conçu autour des futures règles européennes sur les passeports",
      "Testé selon le niveau AA des WCAG 2.2",
    ],
  },
  pt: {
    h1: "Lã certificada,", h2: "com um registo que pode verificar",
    rws: "Responsible Wool Standard", grs: "Global Recycled Standard", dpp: "Piloto DPP da UE",
    opens: "abre num novo separador",
    claims: [
      "Cada registo é assinado e ancorado na Base",
      "Não precisa de conta para ler o passaporte",
      "Os certificados ligam à norma que os emite",
      "As estimativas são assinaladas, nunca apresentadas como medidas",
      "Pensado para as futuras regras europeias de passaportes",
      "Testado segundo o nível AA das WCAG 2.2",
    ],
  },
} as const;

const line = "rgb(var(--c-ink) / 0.55)";
const txt = { fill: "rgb(var(--c-ink) / 0.6)", fontFamily: "Inter, system-ui, sans-serif" } as const;

function SealBadge() {
  return (
    <svg viewBox="0 0 120 120" className="w-[84px] h-[84px] md:w-[104px] md:h-[104px]" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="none" stroke={line} strokeWidth="1.2" />
      <circle cx="60" cy="60" r="50" fill="none" stroke={line} strokeWidth="1.2" />
      <text x="60" y="54" textAnchor="middle" fontSize="17" {...txt}>RWS</text>
      <line x1="34" y1="62" x2="86" y2="62" stroke={line} strokeWidth="1.2" />
      <text x="60" y="81" textAnchor="middle" fontSize="15" {...txt}>Wool</text>
    </svg>
  );
}

function GlobeBadge() {
  return (
    <svg viewBox="0 0 120 120" className="w-[84px] h-[84px] md:w-[104px] md:h-[104px]" aria-hidden="true">
      <circle cx="60" cy="60" r="52" fill="none" stroke={line} strokeWidth="1.2" />
      <ellipse cx="60" cy="60" rx="24" ry="52" fill="none" stroke={line} strokeWidth="1.2" />
      <line x1="60" y1="8" x2="60" y2="112" stroke={line} strokeWidth="1.2" />
      <line x1="8" y1="60" x2="112" y2="60" stroke={line} strokeWidth="1.2" />
      <path d="M16 36 Q60 46 104 36 M16 84 Q60 74 104 84" fill="none" stroke={line} strokeWidth="1.2" />
      <rect x="33" y="44" width="54" height="32" rx="3" fill="rgb(var(--c-paper))" />
      <text x="60" y="60" textAnchor="middle" fontSize="16" {...txt}>GRS</text>
      <text x="60" y="73" textAnchor="middle" fontSize="9.5" letterSpacing="0.5" {...txt}>Recycled</text>
    </svg>
  );
}

function PassportBadge() {
  return (
    <svg viewBox="0 0 120 120" className="w-[84px] h-[84px] md:w-[104px] md:h-[104px]" aria-hidden="true">
      <rect x="18" y="10" width="84" height="84" fill="none" stroke={line} strokeWidth="1.2" />
      <rect x="24" y="16" width="72" height="72" fill="none" stroke={line} strokeWidth="1.2" />
      <text x="60" y="58" textAnchor="middle" fontSize="22" fontStyle="italic" style={{ fill: "rgb(var(--c-ink) / 0.6)", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>DPP</text>
      <line x1="38" y1="66" x2="82" y2="66" stroke={line} strokeWidth="1.2" />
      <text x="60" y="79" textAnchor="middle" fontSize="9" letterSpacing="1.4" {...txt}>EU · PILOT</text>
    </svg>
  );
}

export default function Standards() {
  const { lang } = useLanguage();
  const c = COPY[lang as Lang] ?? COPY.en;
  const badges = [
    { label: c.rws, art: <SealBadge />, href: "https://textileexchange.org/responsible-wool-standard/" },
    { label: c.grs, art: <GlobeBadge />, href: "https://textileexchange.org/recycled-claim-global-recycled-standard/" },
    { label: c.dpp, art: <PassportBadge />, page: "dpp-pilot" },
  ];
  const half = Math.ceil(c.claims.length / 2);
  const cols = [c.claims.slice(0, half), c.claims.slice(half)];

  return (
    <section aria-labelledby="standards-title" className="bg-paper border-t border-line mt-4">
      <div className="mx-auto max-w-[1100px] px-6 md:px-10 py-14 md:py-20 grid grid-cols-1 md:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)] gap-10 md:gap-12">
        <h2 id="standards-title" className="font-display text-[clamp(1.9rem,4.6vw,2.9rem)] leading-[1.08] tracking-[-0.01em]">
          <span className="text-ink">{c.h1}</span>{" "}
          <span className="text-clay">{c.h2}</span>
        </h2>

        <div>
          <ul className="grid grid-cols-3 border-l border-line">
            {badges.map((b) => (
              <li key={b.label} className="border-r border-line last:border-r-0 md:last:border-r">
                {b.href ? (
                  <a
                    href={b.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`${b.label}, ${c.opens}`}
                    className="group flex flex-col items-center justify-center gap-3 py-6 md:py-9 px-2 h-full transition-opacity hover:opacity-70"
                  >
                    {b.art}
                    <span className="font-sans text-[10px] md:text-[11px] leading-snug text-clay text-center">{b.label}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new CustomEvent("wwc:open-page", { detail: b.page })); }}
                    className="w-full flex flex-col items-center justify-center gap-3 py-6 md:py-9 px-2 h-full transition-opacity hover:opacity-70"
                  >
                    {b.art}
                    <span className="font-sans text-[10px] md:text-[11px] leading-snug text-clay text-center">{b.label}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-8 md:mt-10 grid grid-cols-1 md:grid-cols-2 md:gap-x-8">
            {cols.map((col, i) => (
              <ul key={i}>
                {col.map((claim, j) => (
                  <li key={claim} className={`font-sans text-[14px] md:text-[15px] leading-relaxed text-clay py-4 ${j < col.length - 1 ? "border-b border-line" : i === 0 ? "border-b border-line md:border-b-0" : ""}`}>
                    {claim}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
