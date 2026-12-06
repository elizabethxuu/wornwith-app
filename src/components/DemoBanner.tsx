import { useLanguage } from "../lib/i18n";
import { demoActive, leaveDemo, SAMPLE_PERSON } from "../lib/demo";

const COPY = {
  en: { line: (n: string) => `Sample account preview: you're seeing ${n}'s wardrobe. Invented data.`, leave: "Leave the sample" },
  fr: { line: (n: string) => `Aperçu d'un compte exemple : la garde-robe de ${n}. Données inventées.`, leave: "Quitter l'exemple" },
  pt: { line: (n: string) => `Pré-visualização de uma conta de exemplo: o guarda-roupa de ${n}. Dados inventados.`, leave: "Sair do exemplo" },
} as const;

// A thin band across the top while the sample account is on.
export function DemoBanner() {
  const { lang } = useLanguage();
  if (!demoActive()) return null;
  const c = COPY[(lang as keyof typeof COPY)] ?? COPY.en;
  return (
    <aside aria-label="Sample account" className="bg-ink text-paper font-sans text-[12px] px-4 py-2 flex items-center justify-center gap-3 text-center">
      <span>{c.line(SAMPLE_PERSON.name)}</span>
      <a href={`/${lang}`} onClick={() => leaveDemo()} className="underline underline-offset-2 whitespace-nowrap">{c.leave}</a>
    </aside>
  );
}
