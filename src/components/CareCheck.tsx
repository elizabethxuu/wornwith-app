import { useRef, useState } from "react";
import { Camera, ImagePlus, RotateCcw, Sparkles } from "lucide-react";
import { useLanguage } from "../lib/i18n";

// Photo care check on the Care page: photograph a mark, pilling or a pulled
// thread, and get what it most likely is and the gentlest fix for this coat
// (api/care-check.js). Loaded with the Care chapter, so the first visit
// doesn't carry it; its copy lives here for the same reason.

type Answer = {
  issue: string;
  title: string;
  confidence: "high" | "medium" | "low";
  what: string;
  steps: string[];
  avoid: string[];
  specialist: boolean;
};

const COPY = {
  en: {
    eyebrow: "Care check",
    title: "Show us the spot",
    intro: "A photo of a mark, pilling or a pulled thread. We'll tell you what it likely is, and the gentlest way to care for it.",
    take: "Take photo",
    choose: "Upload",
    looking: "Looking closely at the fibres…",
    conf: { high: "Likely", medium: "Possibly", low: "Hard to tell" },
    steps: "What to do",
    avoid: "Avoid",
    specialist: "This one is worth showing a tailor or specialist cleaner.",
    again: "Check another spot",
    note: "An AI suggestion for this coat, not a diagnosis. Your photo is used for this answer only and isn't stored.",
    error: "The care check is unavailable right now. Try again in a moment.",
  },
  fr: {
    eyebrow: "Diagnostic d'entretien",
    title: "Montrez-nous l'endroit",
    intro: "Une photo d'une tache, de bouloches ou d'un fil tiré. Nous vous dirons ce que c'est probablement, et la façon la plus douce d'en prendre soin.",
    take: "Photo",
    choose: "Importer",
    looking: "Examen attentif des fibres…",
    conf: { high: "Probablement", medium: "Peut-être", low: "Difficile à dire" },
    steps: "Que faire",
    avoid: "À éviter",
    specialist: "Mieux vaut le montrer à un tailleur ou à un pressing spécialisé.",
    again: "Vérifier un autre endroit",
    note: "Une suggestion de l'IA pour ce manteau, pas un diagnostic. Votre photo ne sert qu'à cette réponse et n'est pas conservée.",
    error: "Le diagnostic est indisponible pour le moment. Réessayez dans un instant.",
  },
  pt: {
    eyebrow: "Verificação de cuidado",
    title: "Mostre-nos o local",
    intro: "Uma foto de uma mancha, borbotos ou um fio puxado. Diremos o que provavelmente é e a forma mais suave de cuidar.",
    take: "Tirar foto",
    choose: "Carregar",
    looking: "A observar as fibras de perto…",
    conf: { high: "Provável", medium: "Possível", low: "Difícil dizer" },
    steps: "O que fazer",
    avoid: "Evitar",
    specialist: "Vale a pena mostrar a um alfaiate ou a uma lavandaria especializada.",
    again: "Verificar outro local",
    note: "Uma sugestão de IA para este casaco, não um diagnóstico. A sua foto serve só para esta resposta e não é guardada.",
    error: "A verificação está indisponível agora. Tente novamente daqui a pouco.",
  },
} as const;

// Shrinks the photo to at most 1024 px on its long side, as a JPEG, so it
// uploads quickly and stays well under the server's size limit.
async function shrink(file: File): Promise<{ data: string; url: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const url = canvas.toDataURL("image/jpeg", 0.85);
  return { data: url.split(",")[1], url };
}

export default function CareCheck() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [photo, setPhoto] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "looking" | "done" | "error">("idle");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setAnswer(null);
    setState("looking");
    try {
      const { data, url } = await shrink(file);
      setPhoto(url);
      const res = await fetch("/api/care-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: data, mimeType: "image/jpeg", lang }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error();
      setAnswer(json.answer);
      setState("done");
    } catch {
      setState("error");
    }
  };

  const reset = () => {
    setPhoto(null);
    setAnswer(null);
    setState("idle");
  };

  const picker = (
    <>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={libraryRef} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
    </>
  );

  return (
    <section className="glass-card mt-6 mb-2 rounded-[22px] overflow-hidden fade-up" style={{ transform: "none" }} aria-live="polite">
      {picker}
      <div className="px-5 pt-5">
        <p className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.22em] text-clay">
          {c.eyebrow}
          <span className="inline-flex items-center gap-1 rounded-full border border-line px-1.5 py-[1px] text-[8.5px] tracking-[0.16em] text-ink/70">
            <Sparkles size={9} strokeWidth={1.75} /> AI
          </span>
        </p>
        <h3 className="font-display italic text-[22px] text-ink leading-tight mt-1.5">{c.title}</h3>
      </div>

      {state === "idle" && (
        <div className="px-5 pb-5">
          <p className="font-sans text-[12px] text-clay leading-relaxed mt-1.5">{c.intro}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => cameraRef.current?.click()} className="flex items-center justify-center gap-2 rounded-full bg-ink text-paper py-2.5 px-2 font-sans text-[10.5px] uppercase tracking-[0.1em] whitespace-nowrap">
              <Camera size={14} strokeWidth={1.6} /> {c.take}
            </button>
            <button type="button" onClick={() => libraryRef.current?.click()} className="flex items-center justify-center gap-2 rounded-full border border-ink/25 text-ink py-2.5 px-2 font-sans text-[10.5px] uppercase tracking-[0.1em] whitespace-nowrap">
              <ImagePlus size={14} strokeWidth={1.6} /> {c.choose}
            </button>
          </div>
        </div>
      )}

      {state !== "idle" && (
        <div className="px-5 pb-5 pt-3">
          <div className="relative overflow-hidden rounded-2xl bg-ink/5 aspect-[4/3]">
            {photo && <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover" />}
            {state === "looking" && (
              <>
                {/* A slow scan line while the photo is read. */}
                <div className="absolute inset-0 bg-paper/20" />
                <div className="care-scan absolute inset-x-0 h-16 -top-16" />
              </>
            )}
          </div>

          {state === "looking" && <p className="mt-3 font-display italic text-[15px] text-ink/80">{c.looking}</p>}

          {state === "error" && <p className="mt-3 font-sans text-[12px] text-clay">{c.error}</p>}

          {state === "done" && answer && (
            <div className="mt-4 fade-up">
              <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-clay">{c.conf[answer.confidence]}</p>
              <h4 className="font-display italic text-[20px] text-ink leading-snug mt-0.5">{answer.title}</h4>
              <p className="font-sans text-[12.5px] text-ink/85 leading-relaxed mt-1.5">{answer.what}</p>
              {answer.steps.length > 0 && (
                <>
                  <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.2em] text-clay">{c.steps}</p>
                  <ol className="mt-1.5 space-y-1.5">
                    {answer.steps.map((s, i) => (
                      <li key={i} className="flex gap-3 font-sans text-[12.5px] text-ink leading-snug">
                        <span className="font-display italic text-[15px] text-clay w-3 shrink-0">{i + 1}</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}
              {answer.avoid.length > 0 && (
                <>
                  <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.2em] text-clay">{c.avoid}</p>
                  <ul className="mt-1.5 space-y-1">
                    {answer.avoid.map((s, i) => (
                      <li key={i} className="font-sans text-[12.5px] text-ink/85 leading-snug">— {s}</li>
                    ))}
                  </ul>
                </>
              )}
              {answer.specialist && <p className="mt-4 font-display italic text-[14px]" style={{ color: "#A94C63" }}>{c.specialist}</p>}
            </div>
          )}

          {state !== "looking" && (
            <button type="button" onClick={reset} className="mt-5 inline-flex items-center gap-2 font-sans text-[10.5px] uppercase tracking-[0.18em] text-ink underline underline-offset-4 decoration-line">
              <RotateCcw size={12} strokeWidth={1.6} /> {c.again}
            </button>
          )}
          <p className="mt-4 pt-3 border-t border-line font-sans text-[9.5px] text-clay leading-relaxed">{c.note}</p>
        </div>
      )}
    </section>
  );
}
