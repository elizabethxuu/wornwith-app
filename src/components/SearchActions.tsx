import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Mic, Plus, Square, MessageCircle, PenLine, Bell } from "lucide-react";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { transcribeVoiceNote } from "../lib/voice";
import { requestRemindersFocus } from "../lib/reminders";

// The microphone and + beside the search field, like most AI apps.
// Loaded when search opens, so the first visit doesn't carry it; its copy
// lives here for the same reason.
//
// Mic: records, transcribes through the same ElevenLabs route as voice notes
// (api/transcribe.js), and puts the words in the search field.
// +: shortcuts to the things people most often come to do.

const COPY = {
  en: { mic: "Search by voice", stop: "Stop listening", more: "More actions", listening: "Listening… tap the square when you're done", ask: "Ask your wardrobe", moment: "Log a moment", reminder: "Set a care reminder" },
  fr: { mic: "Rechercher à la voix", stop: "Arrêter l'écoute", more: "Plus d'actions", listening: "À l'écoute… touchez le carré quand vous avez fini", ask: "Interroger votre garde-robe", moment: "Noter un moment", reminder: "Créer un rappel d'entretien" },
  pt: { mic: "Pesquisar por voz", stop: "Parar de ouvir", more: "Mais ações", listening: "Ouvindo… toque no quadrado quando terminar", ask: "Pergunte ao guarda-roupa", moment: "Registrar um momento", reminder: "Criar um lembrete de cuidado" },
} as const;

// Spoken searches come as questions ("how do I wash wool?"). Search matches
// every word, so the little words are dropped and the subject is kept.
const FILLER = new Set(
  "a an the i me my is are was do does did can could should would how what when where which who why to of for on in with and or it its this that please tell show find about your you my mon ma mes le la les un une des de du est comment quoi que je il elle pour avec et ou o os um uma do da dos das é como que eu para com e ou meu minha".split(" "),
);
export function searchWords(spoken: string): string {
  const words = spoken.toLowerCase().replace(/[.,?!¿¡]/g, " ").split(/\s+/).filter(Boolean);
  const kept = words.filter((w) => !FILLER.has(w));
  return (kept.length ? kept : words).join(" ");
}

const WARDROBE = 9;
const OWNERSHIP = 8;
const CARE = 4;

export default function SearchActions({ onText, onGo, below }: { onText: (text: string) => void; onGo: (screen: number) => void; below: HTMLElement | null }) {
  const { t, lang } = useLanguage();
  const c = COPY[lang];
  const [moreOpen, setMoreOpen] = useState(false);
  const [mic, setMic] = useState<"idle" | "recording" | "transcribing">("idle");
  const [note, setNote] = useState("");
  const recRef = useRef<MediaRecorder | null>(null);

  // Closing search mid-recording releases the microphone.
  useEffect(() => () => { if (recRef.current?.state === "recording") recRef.current.stop(); }, []);

  const fail = (key: TranslationKey) => {
    setMic("idle");
    setNote(t(key));
    setTimeout(() => setNote(""), 3000);
  };

  const toggleMic = async () => {
    if (mic === "recording") { recRef.current?.stop(); return; }
    if (mic !== "idle") return;
    setMoreOpen(false);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return fail("mic_unavailable");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        setMic("transcribing");
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const b64 = String(reader.result).split(",")[1];
          const text = b64 ? await transcribeVoiceNote(b64, blob.type) : null;
          if (!text) return fail("mic_transcription_failed");
          setMic("idle");
          onText(searchWords(text));
        };
        reader.readAsDataURL(blob);
      };
      recRef.current = rec;
      rec.start();
      setMic("recording");
    } catch {
      fail("mic_permission_denied");
    }
  };

  const status = note || (mic === "recording" ? c.listening : mic === "transcribing" ? t("mic_transcribing_label") : "");
  const actions = [
    [MessageCircle, c.ask, () => onGo(WARDROBE)],
    [PenLine, c.moment, () => onGo(OWNERSHIP)],
    [Bell, c.reminder, () => { requestRemindersFocus(); onGo(CARE); }],
  ] as const;

  return (
    <>
      <button
        type="button"
        onClick={toggleMic}
        aria-label={mic === "recording" ? c.stop : c.mic}
        aria-pressed={mic === "recording"}
        disabled={mic === "transcribing"}
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
          mic === "recording" ? "bg-[#C0485F] text-white animate-pulse" : "text-clay hover:text-ink"
        } ${mic === "transcribing" ? "opacity-40" : ""}`}
      >
        {mic === "recording" ? <Square size={10} fill="currentColor" strokeWidth={0} /> : <Mic size={16} strokeWidth={1.6} />}
      </button>
      <button
        type="button"
        onClick={() => setMoreOpen((o) => !o)}
        aria-label={c.more}
        aria-expanded={moreOpen}
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${moreOpen ? "bg-ink text-paper" : "glass-pill-btn text-ink"}`}
      >
        <Plus size={16} strokeWidth={1.75} />
      </button>

      {/* Below the field: what the mic is doing, or the + shortcuts. */}
      {below && (status || moreOpen) && createPortal(
        <div className="mt-2">
          {status && <p role="status" className="px-4 font-sans text-[11px] text-clay">{status}</p>}
          {moreOpen && (
            <ul className="glass-panel rounded-2xl py-1 fade-up shadow-[0_10px_30px_-14px_rgba(43,38,34,0.35)]">
              {actions.map(([Icon, label, act]) => (
                <li key={label}>
                  <button type="button" onClick={act} className="w-full flex items-center gap-3 px-4 py-2.5 text-left font-sans text-[13px] text-ink">
                    <Icon size={16} strokeWidth={1.5} className="text-clay" />
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>,
        below,
      )}
    </>
  );
}
