import { useEffect, useState } from "react";
import { useLanguage } from "../lib/i18n";
import type { ItemRecord } from "../lib/items/types";
import { CLOUD_ON } from "../lib/cloud";
import ItemPassport from "./ItemPassport";
import StandaloneShell from "../components/StandaloneShell";

// A brand's published passport (?item=b-…): fetched from the database, or,
// while a brand is previewing in the portal, from that tab's copy.

const COPY = {
  en: { loading: "Opening the passport…", missing: "This passport isn't published yet.", body: "The brand may still be preparing it. You can add the piece from its care label in the meantime.", add: "Add it from the care label" },
  fr: { loading: "Ouverture du passeport…", missing: "Ce passeport n'est pas encore publié.", body: "La marque le prépare peut-être encore. En attendant, vous pouvez ajouter la pièce d'après son étiquette.", add: "L'ajouter d'après l'étiquette" },
  pt: { loading: "A abrir o passaporte…", missing: "Este passaporte ainda não foi publicado.", body: "A marca pode ainda estar a prepará-lo. Entretanto, pode acrescentar a peça pela etiqueta.", add: "Acrescentar pela etiqueta" },
} as const;

export default function RemotePassport({ id }: { id: string }) {
  const { lang } = useLanguage();
  const c = COPY[(lang as keyof typeof COPY)] ?? COPY.en;
  const [rec, setRec] = useState<ItemRecord | null | undefined>(undefined);

  useEffect(() => {
    try {
      const local = (JSON.parse(sessionStorage.getItem("wornwith:brandPreview") || "[]") as ItemRecord[]).find((r) => r.id === id);
      if (local) return setRec(local);
    } catch { /* fall through */ }
    if (!CLOUD_ON) return setRec(null);
    void import("../lib/cloudSync").then((m) => m.fetchBrandItem(id)).then(setRec).catch(() => setRec(null));
  }, [id]);

  if (rec) return <ItemPassport id={id} record={rec} />;
  return (
    <StandaloneShell>
      <section className="pt-16 max-w-[520px] mx-auto text-center" aria-live="polite">
        {rec === undefined ? <p className="font-display italic text-[24px]">{c.loading}</p> : (
          <>
            <h1 className="font-display italic text-[2rem] leading-tight">{c.missing}</h1>
            <p className="mt-3 font-sans text-[14px] text-clay leading-relaxed">{c.body}</p>
            <a href={`/${lang}?mode=add`} className="btn-primary mt-6">{c.add}</a>
          </>
        )}
      </section>
    </StandaloneShell>
  );
}
