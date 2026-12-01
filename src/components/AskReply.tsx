import { useEffect, useRef, useState, type ReactNode } from "react";
import { Mic, Square, Volume2 } from "lucide-react";
import { useLanguage, type TranslationKey } from "../lib/i18n";
import { requestVoice } from "../lib/voice";
import { sharedAudio } from "../lib/autoplay";
import { ALL_QUESTIONS } from "../lib/coatTopics";

// Ask's reply, in the dark film panel, styled after the voice film: the
// question as a voice note, the coat's header (logo, name, how long it
// spoke), the answer appearing word by word with its key phrases in bold,
// and for care questions, photo cards with the coat's care rhythm. The
// answer is read aloud as it appears; Listen plays it again.

const WORD_MS = 90;
// Hot pink from the logo, lifted a little so it reads on the dark panel.
const HOT = "#E5568C";
// Buttons with white words on them use a deeper pink so the words stay
// readable (4.9:1 against white; the brighter pink is 3.5:1).
export const HOT_BUTTON = "#CC3570";
const HOT_TEXT = "#F08DB2";
const PILL_BG = "rgba(214,50,108,0.24)";
const BARS = [0.35, 0.7, 1, 0.55, 0.85, 0.4, 0.95, 0.6, 0.3];

// The coat's care rhythm as cards: a photo, the care line, and when.
const CARDS: { key: string; photo: string; line: TranslationKey; when: TranslationKey }[] = [
  { key: "brush", photo: "/images/ask-card-brush.webp", line: "ritual_brushing_line1", when: "rem_brush_when" },
  { key: "steam", photo: "/images/ask-card-steam.webp", line: "ritual_steaming_line1", when: "rem_steam_when" },
  { key: "store", photo: "/images/ask-card-store.webp", line: "ritual_storage_line1", when: "ask_card_store_when" },
];

// Answers mark their key phrases with **…**. Split into words that each
// know which of their pieces are bold, so the word-by-word reveal keeps the
// bold, and punctuation right after a bold phrase ("**Italy**,") stays
// attached instead of floating after a space. Only ordinary spaces split
// words: a non-breaking space (French "Estimé :") holds its word together.
type Word = { text: string; bold: boolean }[];
function parseRich(answer: string): Word[] {
  const words: Word[] = [];
  let newWord = true;
  answer.split("**").forEach((part, i) => {
    const bold = i % 2 === 1;
    for (const tok of part.split(/([ \t\n\r]+)/)) {
      if (!tok) continue;
      if (/^[ \t\n\r]+$/.test(tok)) {
        newWord = true;
        continue;
      }
      if (newWord || words.length === 0) words.push([{ text: tok, bold }]);
      else words[words.length - 1].push({ text: tok, bold });
      newWord = false;
    }
  });
  return words;
}
const plainText = (answer: string) => answer.replace(/\*\*/g, "");

function RichText({ words, shown }: { words: Word[]; shown: number }) {
  return (
    <>
      {words.map((w, i) => (
        <span
          key={i}
          className={i < shown ? "ask-word" : "inline-block whitespace-pre opacity-0"}
        >
          {w.map((piece, j) => (
            <span key={j} className={piece.bold ? "font-semibold" : undefined}>
              {piece.text}
            </span>
          ))}{" "}
        </span>
      ))}
    </>
  );
}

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
        <p className="font-sans text-[10px] uppercase tracking-[0.16em] font-semibold" style={{ color: HOT_TEXT }}>
          {t(heading)}
        </p>
      )}
      <div role="group" aria-label={t("ask_suggest_label")} className={`flex flex-wrap gap-1.5 ${heading ? "mt-2.5" : ""}`}>
        {keys.map((k, i) => (
          <button
            key={k}
            type="button"
            onClick={() => onAsk(t(k))}
            className="ask-chip min-h-[36px] rounded-full px-3.5 py-1.5 font-sans text-[12px] text-white border border-white/20 active:opacity-70 focus-visible:outline focus-visible:outline-2"
            style={{ backgroundColor: "rgba(255,255,255,0.1)", outlineColor: HOT, animationDelay: `${250 + i * 220}ms` }}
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

function Waveform({ bars = BARS, height = 16 }: { bars?: number[]; height?: number }) {
  return (
    <span aria-hidden className="flex items-center gap-[2px]" style={{ height }}>
      {bars.map((h, i) => (
        <span
          key={i}
          className="w-[2px] rounded-full ask-wave-bar"
          style={{ height: `${Math.round(h * height)}px`, backgroundColor: HOT, animationDelay: `${i * 90}ms` }}
        />
      ))}
    </span>
  );
}

const clock = (s: number) => `0:${String(Math.max(1, Math.round(s))).padStart(2, "0")}`;

function QuestionBubble({ question, voiceSeconds }: { question: string; voiceSeconds?: number }) {
  const { t } = useLanguage();
  return (
    <div className="flex justify-end">
      <div
        className="max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2 font-sans text-[12px] text-white/90"
        style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
      >
        {voiceSeconds !== undefined && (
          <p className="flex items-center gap-1 text-[10px] text-white/55 mb-0.5">
            <Mic size={10} aria-hidden />
            {t("ask_voice_note").replace("{t}", clock(voiceSeconds))}
          </p>
        )}
        {question}
      </div>
    </div>
  );
}

// The coat's header: its W, its name, and what it's doing.
function ReplyHeader({ fromCoat, status }: { fromCoat: boolean; status?: ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="flex items-center gap-2.5">
      <img
        src="/images/wornwith-logo-sm.webp"
        alt=""
        className="w-8 h-8 rounded-full object-contain p-1 shrink-0"
        style={{ backgroundColor: "#FBF3F0" }}
      />
      <div className="min-w-0">
        <p className="font-sans text-[12px] font-semibold text-white leading-tight">
          {t(fromCoat ? "ask_reply_from" : "ask_reply_from_wardrobe")}
        </p>
        {status && <div className="font-sans text-[10px] text-white/55 leading-tight mt-0.5">{status}</div>}
      </div>
    </div>
  );
}

// One earlier question and its answer, kept quietly above the latest one
// so the conversation reads as a thread. It doesn't speak again.
export type AskTurn = { question: string; answer: string; fromCoat: boolean; fallback: boolean; voiceSeconds?: number };

export function AskHistoryTurn({ question, answer, fromCoat, fallback, voiceSeconds }: AskTurn) {
  const words = parseRich(answer);
  return (
    <div className="px-1.5 pt-4 opacity-70">
      <QuestionBubble question={question} voiceSeconds={voiceSeconds} />
      {!fallback && (
        <div className="mt-3">
          <ReplyHeader fromCoat={fromCoat} />
          <p className="mt-2 font-display italic text-[15px] leading-snug text-white">
            <RichText words={words} shown={words.length} />
          </p>
        </div>
      )}
    </div>
  );
}

export function AskReply({
  question,
  voiceSeconds,
  answer,
  care,
  fromCoat,
  fallback,
  voiceSignature,
  followUps,
  onAsk,
}: {
  question: string;
  voiceSeconds?: number;
  answer: string;
  care: boolean;
  fromCoat: boolean;
  fallback: boolean;
  voiceSignature?: string | null;
  followUps: TranslationKey[];
  onAsk: (q: string) => void;
}) {
  const { t, lang } = useLanguage();
  const words = parseRich(answer);
  const spoken = plainText(answer);
  const [shown, setShown] = useState(() => (reducedMotion() ? words.length : 0));
  const [voice, setVoice] = useState<"idle" | "loading" | "playing">("idle");
  const [spokeFor, setSpokeFor] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const replyRef = useRef<HTMLDivElement | null>(null);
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

  // auto: spoken as the answer appears, so the words keep revealing at their
  // own pace; a tap on Listen shows the whole answer at once.
  const listen = async (auto = false) => {
    if (!auto) setShown(words.length);
    const turn = ++turnRef.current;
    setVoice("loading");
    const result = await requestVoice(spoken, voiceSignature);
    if (turn !== turnRef.current) return;
    if (result.mode === "premium") {
      // The shared element was unlocked by the tap that asked the question.
      const audio = sharedAudio() ?? new Audio();
      audioRef.current = audio;
      audio.src = result.audioUrl;
      audio.onended = () => {
        setVoice("idle");
        if (Number.isFinite(audio.duration)) setSpokeFor(audio.duration);
      };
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
      const u = new SpeechSynthesisUtterance(spoken);
      u.lang = lang === "fr" ? "fr-FR" : lang === "pt" ? "pt-PT" : "en-GB";
      u.rate = 0.95;
      const started = Date.now();
      u.onend = () => {
        setVoice("idle");
        setSpokeFor((Date.now() - started) / 1000);
      };
      u.onerror = () => setVoice("idle");
      window.speechSynthesis.speak(u);
      setVoice("playing");
    } else {
      setVoice("idle");
    }
  };

  // The answer speaks on its own as it appears (not the suggestions), and
  // stops if a new answer replaces it or the reply goes away.
  useEffect(() => {
    setSpokeFor(null);
    if (!fallback) listen(true);
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answer, fallback]);

  // A tapped suggestion disappears once it's answered. If keyboard focus
  // went with it, bring it to the reply so the next Tab continues from here
  // instead of the top of the page.
  useEffect(() => {
    const a = document.activeElement;
    if (!a || a === document.body) replyRef.current?.focus({ preventScroll: true });
  }, [answer]);

  const revealing = shown < words.length;
  const speaking = voice === "playing" || voice === "loading";
  const status = speaking ? (
    <span className="flex items-center gap-1.5">
      <Waveform bars={BARS.slice(0, 6)} height={9} />
      {t("ask_status_speaking")}
    </span>
  ) : spokeFor !== null ? (
    t("ask_status_finished").replace("{n}", String(Math.round(spokeFor)))
  ) : undefined;

  return (
    <div ref={replyRef} tabIndex={-1} className="px-1.5 pt-4 pb-1.5 fade-up focus:outline-none">
      {question && <QuestionBubble question={question} voiceSeconds={voiceSeconds} />}

      {fallback ? (
        // Something it can't answer yet: offer the questions it can.
        <div className="-mx-1.5 mt-1">
          <AskSuggestions keys={ALL_QUESTIONS} onAsk={onAsk} heading="ask_suggest_intro" />
        </div>
      ) : (
        <>
          <div className="mt-4">
            <ReplyHeader fromCoat={fromCoat} status={status} />
          </div>
          <p className="mt-2.5 font-display italic text-[17px] leading-snug text-white">
            <span className="sr-only">{spoken}</span>
            <span aria-hidden>
              <RichText words={words} shown={shown} />
            </span>
          </p>

          {/* Care answers bring the coat's care rhythm in, as photo cards. */}
          {care && !revealing && (
            <ul className="mt-4 grid grid-cols-3 gap-2">
              {CARDS.map((c, i) => (
                <li
                  key={c.key}
                  className="ask-card overflow-hidden rounded-xl"
                  style={{ backgroundColor: "rgba(255,255,255,0.07)", animationDelay: `${i * 120}ms` }}
                >
                  <img src={c.photo} alt="" loading="lazy" className="w-full aspect-[8/5] object-cover" />
                  <div className="px-2 pt-2 pb-2.5">
                    <p className="font-sans text-[10px] leading-snug text-white/90">{t(c.line)}</p>
                    <span
                      className="inline-block mt-1.5 rounded-full px-2 py-0.5 font-sans text-[9px] font-semibold"
                      style={{ backgroundColor: PILL_BG, color: HOT_TEXT }}
                    >
                      {t(c.when)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={voice === "playing" ? stop : () => listen()}
            disabled={voice === "loading"}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans text-[11px] text-white disabled:opacity-50 active:opacity-80"
            style={{ backgroundColor: HOT_BUTTON }}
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
