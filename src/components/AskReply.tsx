import { useEffect, useRef, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { requestVoice } from "../lib/voice";
import { CARE_REMINDERS } from "../lib/careReminders";
import { sharedAudio } from "../lib/autoplay";
import { ALL_QUESTIONS } from "../lib/coatTopics";

// Ask's reply, inside the same dark film panel as the question box: the question
// once as a voice note, then the coat answering word by word beside a pink
// waveform, as in the voice film. Care answers bring the coat's care
// reminders in underneath; questions it can't answer get tappable
// suggestions instead of a paragraph. The answer is read aloud as it appears; Listen plays it again.

const WORD_MS = 90;
const PINK = "#E7A6B4";
const PLUM = "#E7A6B4";
const BUTTON = "#C97A8C";
const BARS = [0.35, 0.7, 1, 0.55, 0.85, 0.4, 0.95, 0.6, 0.3];
// Tappable questions. Big enough to tap easily, announced as a group.
export function AskSuggestions({
  keys,
  onAsk,
  heading,
}: {
  keys: TranslationKey[];
  onAsk: (q: string) => void;
  heading?: TranslationKey;
}) {
  const { t } = useLanguage();
  return (
    <div className="px-1.5 pt-3 pb-1">
      {heading && (
        <p className="font-sans text-[10px] uppercase tracking-[0.16em] font-semibold" style={{ color: "#E7A6B4" }}>
          {t(heading)}
        </p>
      )}
      <div role="group" aria-label={t("ask_suggest_label")} className={`flex flex-wrap gap-1.5 ${heading ? "mt-2.5" : ""}`}>
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => onAsk(t(k))}
            className="min-h-[36px] rounded-full px-3.5 py-1.5 font-sans text-[12px] text-white border border-white/20 active:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E7A6B4]"
            style={{ backgroundColor: "rgba(255,255,255,0.1)" }}
          >
            {t(k)}
          </button>
        ))}
      </div>
    </div>
  );
}

function reducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function Waveform({ active }: { active: boolean }) {
  return (
    <span aria-hidden className="flex items-center gap-[3px] h-4">
      {BARS.map((h, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full ${active ? "ask-wave-bar" : ""}`}
          style={{
            height: `${Math.round(h * 16)}px`,
            backgroundColor: PINK,
            opacity: active ? 1 : 0.4,
            animationDelay: `${i * 90}ms`,
          }}
        />
      ))}
    </span>
  );
}

// One earlier question and its answer, kept quietly above the latest one
// so the conversation reads as a thread. It doesn't speak again.
export type AskTurn = { question: string; answer: string; fromCoat: boolean; fallback: boolean };

export function AskHistoryTurn({ question, answer, fromCoat, fallback }: AskTurn) {
  const { t } = useLanguage();
  return (
    <div className="px-1.5 pt-4 opacity-70">
      <div className="flex justify-end">
        <p
          className="max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2 font-sans text-[12px] text-white/90"
          style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
        >
          {question}
        </p>
      </div>
      {!fallback && (
        <>
          <p className="mt-3 font-sans text-[10px] uppercase tracking-[0.16em] font-semibold" style={{ color: PLUM }}>
            {t(fromCoat ? "ask_reply_from" : "ask_reply_from_wardrobe")}
          </p>
          <p className="mt-1.5 font-display italic text-[15px] leading-snug text-white">{answer}</p>
        </>
      )}
    </div>
  );
}

export function AskReply({
  question,
  answer,
  care,
  fromCoat,
  fallback,
  followUps,
  onAsk,
}: {
  question: string;
  answer: string;
  care: boolean;
  fromCoat: boolean;
  fallback: boolean;
  followUps: TranslationKey[];
  onAsk: (q: string) => void;
}) {
  const { t, lang } = useLanguage();
  const words = answer.split(/\s+/).filter(Boolean);
  const [shown, setShown] = useState(() => (reducedMotion() ? words.length : 0));
  const [voice, setVoice] = useState<"idle" | "loading" | "playing">("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const turnRef = useRef(0);

  // Reveal the answer word by word, restarting whenever a new answer arrives.
  useEffect(() => {
    if (fallback || reducedMotion()) {
      setShown(words.length);
      return;
    }
    setShown(0);
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= words.length) clearInterval(id);
    }, WORD_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answer, fallback]);

  const stop = () => {
    // Bumping the turn first marks this pause as ours, so it isn't resumed,
    // and makes any voice still loading out of date.
    turnRef.current += 1;
    audioRef.current?.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setVoice("idle");
  };

  // The answer speaks on its own as it appears (not the suggestions), and
  // stops if a new answer replaces it or the reply goes away.
  useEffect(() => {
    if (!fallback) listen(true);
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answer, fallback]);

  // auto: spoken as the answer appears, so the words keep revealing at their
  // own pace; a tap on Listen shows the whole answer at once.
  const listen = async (auto = false) => {
    if (!auto) setShown(words.length);
    const turn = ++turnRef.current;
    setVoice("loading");
    const result = await requestVoice(answer);
    if (turn !== turnRef.current) return;
    if (result.mode === "premium") {
      // The shared element was unlocked by the tap that asked the question.
      const audio = sharedAudio() ?? new Audio();
      audioRef.current = audio;
      audio.src = result.audioUrl;
      audio.onended = () => setVoice("idle");
      // A phone can pause audio by itself mid-sentence: a system pop-up (such
      // as the location prompt), a notification, another app's sound. If it
      // wasn't Stop or a new question, pick up where it left off, a few
      // times at most, and otherwise show Listen again.
      let resumes = 0;
      audio.onpause = () => {
        setTimeout(() => {
          if (turn !== turnRef.current || audio.ended || !audio.paused) return;
          if (resumes >= 3) {
            setVoice("idle");
            return;
          }
          resumes += 1;
          audio.play().catch(() => setVoice("idle"));
        }, 300);
      };
      audio.play().catch(() => setVoice("idle"));
      setVoice("playing");
    } else if (result.mode === "browser") {
      const u = new SpeechSynthesisUtterance(answer);
      u.lang = lang === "fr" ? "fr-FR" : lang === "pt" ? "pt-PT" : "en-GB";
      u.rate = 0.95;
      u.onend = () => setVoice("idle");
      u.onerror = () => setVoice("idle");
      window.speechSynthesis.speak(u);
      setVoice("playing");
    } else {
      setVoice("idle");
    }
  };

  const revealing = shown < words.length;
  const cards = care ? CARE_REMINDERS.filter((r) => r.key !== "return") : [];

  return (
    <div className="px-1.5 pt-4 pb-1.5 fade-up">
      {/* The question, once, as a voice note. */}
      {question && (
        <div className="flex justify-end">
          <p
            className="max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2 font-sans text-[12px] text-white/90"
            style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
          >
            {question}
          </p>
        </div>
      )}

      {fallback ? (
        // Something it can't answer yet: offer the questions it can.
        <div className="-mx-1.5 mt-1">
          <AskSuggestions keys={ALL_QUESTIONS} onAsk={onAsk} heading="ask_suggest_intro" />
        </div>
      ) : (
        <>
          {/* The coat answers. */}
          <div className="mt-4 flex items-center gap-2.5">
            <span className="font-sans text-[10px] uppercase tracking-[0.16em] font-semibold" style={{ color: PLUM }}>
              {t(fromCoat ? "ask_reply_from" : "ask_reply_from_wardrobe")}
            </span>
            <Waveform active={revealing || voice === "playing"} />
          </div>
          <p className="mt-2 font-display italic text-[17px] leading-snug text-white" aria-live="polite">
            <span className="sr-only">{answer}</span>
            <span aria-hidden>
              {words.map((w, i) => (
                <span key={`${answer}-${i}`} className={i < shown ? "ask-word" : "inline-block whitespace-pre opacity-0"}>
                  {w}{" "}
                </span>
              ))}
            </span>
          </p>

          {/* Care answers bring the coat's care rhythm in underneath. */}
          {cards.length > 0 && !revealing && (
            <ul className="mt-4 grid grid-cols-3 gap-2">
              {cards.map((r, i) => (
                <li
                  key={r.id}
                  className="ask-card rounded-xl px-2.5 py-2.5"
                  style={{ backgroundColor: "rgba(255,255,255,0.08)", animationDelay: `${i * 120}ms` }}
                >
                  <p className="font-sans text-[10px] leading-tight text-white/90">{t(`rem_${r.key}_title` as TranslationKey)}</p>
                  <p className="mt-1 font-sans text-[10px] leading-tight" style={{ color: PLUM }}>
                    {t(`rem_${r.key}_when` as TranslationKey)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={voice === "playing" ? stop : () => listen()}
            disabled={voice === "loading"}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans text-[11px] text-white disabled:opacity-50 active:opacity-80"
            style={{ backgroundColor: BUTTON }}
          >
            {voice === "playing" ? <Square size={11} fill="currentColor" /> : <Volume2 size={12} />}
            {t(voice === "playing" ? "stop_label" : "listen_label")}
          </button>

          {/* Keep the conversation going: what people usually ask next. */}
          {followUps.length > 0 && !revealing && (
            <div className="-mx-1.5 mt-2">
              <AskSuggestions keys={followUps} onAsk={onAsk} heading="ask_followup_intro" />
            </div>
          )}
        </>
      )}
    </div>
  );
}
