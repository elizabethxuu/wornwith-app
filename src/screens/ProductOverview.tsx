import { useState, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import * as ambient from "../lib/ambient";
import { Eyebrow, VerificationInfoPanel, ShareSheet, ProductHero } from "../components/UI";
import { ChapterColorProvider } from "../lib/chapterColor";
import { loadOwnershipRecord } from "../lib/persistence";
import { GARMENT } from "../lib/garment";
import { useLanguage } from "../lib/i18n";
import { Volume2, VolumeX, Pause, Play, ChevronRight, Star, Check } from "lucide-react";
import { ATTESTATION } from "../lib/passportRecord";
import { loadable } from "../lib/loadable";

// Every EU passport category and where it stands, downloaded when shown.
// "Discover the world" section after the opening photo, downloaded when shown.
const DiscoverWorld = loadable(() => import("../components/DiscoverWorld").then((m) => m.default), { loading: <div className="h-[60vh] bg-paper" /> });
// The standards behind the coat, drawn as quiet badges (loaded with the page's lower half).
const Footprint = loadable(() => import("../components/Footprint").then((m) => m.default), { loading: <div className="h-[640px] bg-paper" /> });
const Standards = loadable(() => import("../components/Standards").then((m) => m.default), { loading: <div className="h-[260px]" /> });
const PassportDataSheet = loadable(() => import("../components/PassportDataSheet").then((m) => m.default));



const PILL = { en: "Digital Product Passport", fr: "Passeport numérique", pt: "Passaporte digital" };
const PILL_NOTE = { en: "signed record on Base", fr: "dossier signé sur Base", pt: "registo assinado na Base" };

/* 4: PRODUCT OVERVIEW */

// The W, in white, floating over the opening photo. As the page scrolls it
// drifts up and dissolves, the way a maison's mark lifts off its campaign
// image. Written straight to the element on scroll, so nothing re-renders.
function HeroMark() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const scroller = el?.closest("main");
    if (!el || !scroller) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = scroller.scrollTop;
      const span = Math.max(scroller.clientHeight * 0.45, 1);
      const p = Math.min(y / span, 1);
      el.style.opacity = String(0.82 * (1 - p));
      el.style.transform = still ? "translate(-50%, -50%)" : `translate(-50%, calc(-50% - ${y * 0.45}px)) scale(${1 - p * 0.12})`;
      el.style.filter = still ? "" : `blur(${p * 6}px)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => { scroller.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="hero-mark absolute left-1/2 top-[54%] md:top-[50%] z-[5] pointer-events-none will-change-transform"
      style={{ transform: "translate(-50%, -50%)", opacity: 0.82 }}
    >
      <img src="/images/wornwith-mark-white.webp" alt="" width={600} height={465} className="w-[clamp(4.5rem,16vw,8rem)] h-auto drop-shadow-[0_2px_14px_rgba(20,16,12,0.25)]" />
    </div>
  );
}
export function ProductOverview({
  onExploreJourney,
  intro = false,
}: { onExploreJourney?: () => void; intro?: boolean } = {}) {
  const { t, lang } = useLanguage();
  const [ctaFading, setCtaFading] = useState(false);
  const [showVerificationInfo, setShowVerificationInfo] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const sound = useSyncExternalStore(ambient.subscribe, ambient.getState);
  // The ambient sound belongs to this page: it fades out when you leave.
  useEffect(() => () => ambient.stop(), []);
  const detailsRef = useRef<HTMLDivElement>(null);
  const dppNo = GARMENT.fullDppId.replace("#", "");

  const goExplore = () => {
    if (ctaFading) return;
    setCtaFading(true);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The photo drifts closer while the page dissolves to paper, then the
    // Journey fades in.
    setTimeout(() => onExploreJourney?.(), reduced ? 120 : 700);
  };
  const showDetails = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    detailsRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  // A one-time, bespoke-timed entrance for the Crafted to Last panel,
  // each element has its own specific delay/duration/easing per spec, so
  // this is a small local helper rather than the shared useMountReveal
  // hook (which uses one fixed curve for everything).
  const [craftedMounted, setCraftedMounted] = useState(false);
  const [craftedReducedMotion, setCraftedReducedMotion] = useState(false);
  useEffect(() => {
    const reduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCraftedReducedMotion(reduced);
    if (reduced) {
      setCraftedMounted(true);
      return;
    }
    const timer = setTimeout(() => setCraftedMounted(true), 20);
    return () => clearTimeout(timer);
  }, []);

  const craftedReveal = (
    translateFrom: string,
    delayMs: number,
    durationMs: number,
    easing = "0.16,1,0.3,1"
  ): React.CSSProperties => {
    if (craftedReducedMotion) return { opacity: 1, transform: "none" };
    return {
      opacity: craftedMounted ? 1 : 0,
      transform: craftedMounted ? "translate(0,0)" : translateFrom,
      transition: `opacity ${durationMs}ms cubic-bezier(${easing}) ${delayMs}ms, transform ${durationMs}ms cubic-bezier(${easing}) ${delayMs}ms`,
    };
  };

  // The one-time traveling blush wash only plays if motion isn't reduced,
  // and only once, it's driven by the same craftedMounted flag rather
  // than looping.
  const craftedWashActive = craftedMounted && !craftedReducedMotion;

  // Certifications and the regulation link to their official sources:
  // Textile Exchange owns RWS and GRS; the regulation is on EUR-Lex.
  const euLang = lang === "fr" ? "fra" : lang === "pt" ? "por" : "eng";
  const ext = (href: string, label: string, title: string) => (
    <a key={label} href={href} target="_blank" rel="noopener noreferrer" title={title}
       className="inline-flex items-center gap-1 min-h-[24px] hover:opacity-70 transition-opacity">
      {label}
      <span aria-hidden="true" className="text-[11px] text-clay">↗</span>
      <span className="sr-only">, {t("opens_new_tab")}</span>
    </a>
  );
  const specs: [string, ReactNode][] = [
    [t("spec_made_of"), t("material_value")],
    [t("made_in"), t("made_in_value")],
    [t("spec_lasts"), t("lifespan_value")],
    [t("spec_repair"), t("spec_repair_value")],
    [t("spec_certified"), (
      <span className="flex flex-col">
        {ext("https://textileexchange.org/responsible-wool-standard/", t("spec_cert_rws"), "Responsible Wool Standard (RWS)")}
        {ext("https://textileexchange.org/recycled-claim-global-recycled-standard/", t("spec_cert_grs"), "Global Recycled Standard (GRS)")}
      </span>
    )],
    [t("spec_follows"), ext(`https://eur-lex.europa.eu/eli/reg/2024/1781/oj/${euLang}`, t("spec_espr_value"), { en: "Regulation (EU) 2024/1781 on ecodesign, EUR-Lex", fr: "Règlement (UE) 2024/1781 sur l’écoconception, EUR-Lex", pt: "Regulamento (UE) 2024/1781 sobre conceção ecológica, EUR-Lex" }[lang as "en" | "fr" | "pt"] ?? "Regulation (EU) 2024/1781 on ecodesign, EUR-Lex")],
  ];
  const own = loadOwnershipRecord();
  const mine: [string, ReactNode][] = [
    [t("spec_yours_since"), t("owned_since_date")],
    [t("spec_worn"), t("spec_worn_value").replace("{n}", String(own.wearCount || GARMENT.timesWorn).replace("~", ""))],
    [t("condition"), own.condition || t("excellent")],
  ];
  const factGrid = (items: [string, ReactNode][], cols: string) => (
    <dl className={`grid ${cols} gap-x-6 md:gap-x-10 gap-y-5 md:gap-y-8`}>
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className="font-sans text-[11px] md:text-[13px] text-clay">{k}</dt>
          <dd className="mt-0.5 md:mt-1 font-sans text-[15px] md:text-[19px] leading-snug text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
  return (
    <ChapterColorProvider color="#2B2622">
    <div className="h-full fade-up">
      {/* Full-bleed opening panel: image, quiet controls, one frosted
          panel with the way in. Everything else sits below it. */}
      <section
        className="relative h-full min-h-[460px] overflow-hidden bg-paper flex flex-col"
        style={{ "--lux-d": intro ? "0.6s" : "0.05s" } as React.CSSProperties}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex-1 min-h-0 overflow-hidden bg-[#E9E0D5]">
          <div className="absolute inset-x-3 top-[calc(max(env(safe-area-inset-top),0.5rem)+3.75rem)] z-10 flex flex-col items-stretch gap-2">
          <p
            className="light-island lux-rise mx-auto max-w-md w-full md:ml-[2%] md:max-w-[22rem] px-5 py-[clamp(0.6rem,2dvh,1rem)] text-center font-display italic text-[clamp(0.95rem,2.4dvh,1.15rem)] leading-snug text-ink text-balance border border-white/60 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_30px_-12px_rgba(43,38,34,0.25)]"
            style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.28) 55%, rgba(255,255,255,0.46) 100%)", "--lux-s": "0.1s" } as React.CSSProperties}
          >
            {t("hero_caption")}
          </p>
          </div>
        {/* Lead with the full-length shot, so the opening shows the coat
            itself. Wide screens use a version with the satin extended,
            crisp, out to both edges. */}
        <div aria-hidden="true" className="absolute inset-0 lux-kenburns">
          {/* Wide screens get a version with the studio backdrop extended to
              the sides and above her, so the photo fills the screen and her
              face sits below the caption instead of behind it. */}
          <picture>
            <source
              media="(min-width: 768px)"
              srcSet="/images/product-hero-2-wide-1600.webp 1600w, /images/product-hero-2-wide-2400.webp 2400w"
              sizes="100vw"
            />
          <img
            src="/images/product-hero-2-tall.webp"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-[50%_0%] md:object-[50%_8%] transition-transform duration-[900ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
            style={{ transform: ctaFading ? "scale(1.08)" : "scale(1)" }}
          />
          </picture>
        </div>

        <HeroMark />

        {/* Sound on the left, next on the right: one row, same size and glass,
            so the two always line up and the photo stays clear. The row is
            positioned without a transform because lux-rise animates transform. */}
        <div
          className="lux-rise absolute inset-x-3 top-[calc(36%-1.125rem)] z-10 flex items-start justify-between pointer-events-none"
          style={{ "--lux-s": "0.35s" } as React.CSSProperties}
        >
          <div className="flex flex-col gap-2 pointer-events-auto">
            <button
              onClick={() => ambient.setMuted(!sound.muted)}
              aria-label={sound.muted ? t("sound_turn_on") : t("sound_turn_off")}
              aria-pressed={!sound.muted}
              className="light-island w-9 h-9 flex items-center justify-center bg-white/60 backdrop-blur-md border border-white/60 text-ink"
            >
              {sound.muted ? <VolumeX size={16} strokeWidth={1.25} /> : <Volume2 size={16} strokeWidth={1.25} />}
            </button>
            {!sound.muted && (
              <button
                onClick={() => ambient.setPaused(!sound.paused)}
                aria-label={sound.paused ? t("sound_play") : t("sound_pause")}
                className="light-island w-9 h-9 flex items-center justify-center bg-white/60 backdrop-blur-md border border-white/60 text-ink"
              >
                {sound.paused ? <Play size={14} strokeWidth={1.25} /> : <Pause size={14} strokeWidth={1.25} />}
              </button>
            )}
          </div>
          <button
            onClick={goExplore}
            aria-label={t("hero_next")}
            className="light-island pointer-events-auto w-9 h-9 flex items-center justify-center bg-white/60 backdrop-blur-md border border-white/60 text-ink"
          >
            <ChevronRight size={18} strokeWidth={1.25} />
          </button>
        </div>

        <div
          className="light-island lux-rise absolute inset-x-3 bottom-3 mx-auto max-w-md bg-white/85 backdrop-blur-md border border-white/70 px-4 pt-[clamp(0.6rem,2dvh,1rem)] pb-[clamp(0.4rem,1.2dvh,0.75rem)] text-center"
          style={{ "--lux-s": "0.55s" } as React.CSSProperties}
        >
          <p className="font-display italic text-[clamp(1.05rem,3dvh,1.5rem)] leading-tight text-ink text-balance">
            {t("product_name_l1")} {t("product_name_l2")}
          </p>
          <p className="mt-1 mx-auto max-w-[22rem] font-sans text-[12px] md:text-[13px] leading-snug text-ink/75 text-balance">{t("hero_what")}</p>
          <button
            onClick={() => setShowVerificationInfo(true)}
            className="mt-1.5 font-sans text-[9px] font-medium uppercase tracking-[0.2em] text-clay"
          >
            {t(ATTESTATION.attestationUid ? "dpp_verified" : "dpp_record_pending")} · <span className="whitespace-nowrap">{dppNo} ›</span>
          </button>
          <div className="mt-[clamp(0.35rem,1.2dvh,0.75rem)] border-t border-ink/10 flex flex-col">
            <button
              onClick={goExplore}
              className="py-[clamp(0.4rem,1.6dvh,0.75rem)] font-sans text-[12px] uppercase tracking-[0.2em] text-ink transition-opacity duration-200"
              style={{ opacity: ctaFading ? 0.6 : 1 }}
            >
              {t("hero_explore")} →
            </button>
            <button
              onClick={showDetails}
              className="py-2 min-h-[24px] font-sans text-[10px] uppercase tracking-[0.2em] text-clay"
            >
              {t("hero_details")} ↓
            </button>
          </div>
        </div>

          {/* Dissolve to paper while leaving for the Journey */}
          <div
            aria-hidden="true"
            data-testid="leave-veil"
            className="absolute inset-0 z-20 bg-paper pointer-events-none transition-opacity duration-[650ms] ease-in"
            style={{ opacity: ctaFading ? 1 : 0 }}
          />
        </div>

      </section>

      <DiscoverWorld />

      {/* A sustainability interlude before the product details. */}
      <Footprint />

      {/* The product film runs edge to edge, so the four frames read as
          one wide picture; the details below keep their narrow column. */}
      <div ref={detailsRef} className="bg-paper pt-6 scroll-mt-16">
        <div className="px-5 max-w-[520px] mx-auto md:max-w-[960px] md:px-0 flex items-center gap-3">
          <Eyebrow>{t("section_product")}</Eyebrow>
          {/* A small passport pill: opens the signed record. */}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setShowVerificationInfo(true); }}
            aria-label={`${PILL[lang as keyof typeof PILL] ?? PILL.en}, ${PILL_NOTE[lang as keyof typeof PILL_NOTE] ?? PILL_NOTE.en}`}
            title={PILL_NOTE[lang as keyof typeof PILL_NOTE] ?? PILL_NOTE.en}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2B2622]/90 backdrop-blur-sm pl-2.5 pr-1.5 py-1 text-white shadow-[0_4px_14px_-6px_rgba(43,38,34,0.5)] transition-opacity hover:opacity-90"
          >
            <Star size={12} strokeWidth={1.6} aria-hidden="true" />
            <span className="font-sans text-[12px] leading-none">{PILL[lang as keyof typeof PILL] ?? PILL.en}</span>
            <span aria-hidden="true" className="w-4 h-4 rounded-full bg-[#5F7A5C] flex items-center justify-center"><Check size={10} strokeWidth={3} /></span>
          </button>
        </div>
        <div className="mt-3">
          <ProductHero
            full
            videoSrc="/videos/product-hero-2.mp4"
            posterSrc="/videos/product-hero-2-poster.webp"
            altText={t("product_hero_alt")}
          />
        </div>
      </div>
      <div className="relative bg-paper px-5 pt-5 pb-6 max-w-[520px] mx-auto md:max-w-[960px] md:px-0 md:pt-10 md:pb-12">
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-display italic text-2xl md:text-[2.75rem] text-ink leading-tight">
          {t("product_name_l1")}
          <br />{t("product_name_l2")}
        </h1>
        {/* The ESPR signal, filling the space beside the name: a black
            pill that opens the EU DPP Pilot page. "Pilot", never "verified":
            ESPR is the regulation, not a verifier. */}
        <button
          onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new CustomEvent("wwc:open-page", { detail: "dpp-pilot" })); }}
          aria-label={`${t("espr_verification_label")}, ${t("espr_badge_caption")}`}
          className="shrink-0 mt-1 flex flex-col items-center gap-1.5"
        >
          <span className="flex items-center gap-1.5 bg-ink text-cream rounded-full pl-2.5 pr-3.5 py-2 font-sans text-[10px] md:text-[12px] md:px-5 md:py-2.5 font-medium uppercase tracking-[0.18em] transition-opacity duration-200 hover:opacity-85">
            {t("espr_verification_label")}
          </span>
          <span className="font-sans text-[9px] md:text-[11px] uppercase tracking-[0.18em] text-clay">{t("espr_badge_caption")}</span>
        </button>
      </div>
      <p className="font-sans text-[11px] md:text-[17px] text-clay mt-1 md:mt-2 mb-4 md:mb-8">
        {t("tagline_coat")}
      </p>


      {/* Static editorial heading, never animates, always visible */}
      <p
        className="font-sans text-[13px] md:text-[15px] uppercase font-medium mb-2 md:mb-3"
        style={{ color: "#8E3D52", letterSpacing: "0.20em" }}
      >
        {t("product_editorial_label")}
      </p>
      <div style={{ borderTop: "1px solid rgba(142,61,82,0.18)" }} className="mb-4" />

      {/* A slow editorial reveal, the panel rises into place, a soft
          one-time blush wash drifts across it, then the headline, each
          sentence, and finally the CTA fade in in sequence. Same
          two-column layout as before; only the appearance is new. */}
      <div
        className="relative flex items-center gap-4 md:gap-10 px-4 md:px-8 py-2.5 md:py-6 mb-4 md:mb-10 overflow-hidden border border-[#F0DDE1]"
        style={{ backgroundColor: "rgb(var(--c-card2))", ...craftedReveal("translateY(18px)", 350, 600, ".22,.61,.36,1") }}
      >
        {craftedWashActive && (
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none crafted-wash"
            style={{ animationDelay: "350ms" }}
          />
        )}
        <div className="relative flex-[3] min-w-0">
          <p
            className="font-display italic text-[15px] md:text-[21px] leading-snug"
            style={{ color: "#8E3D52", ...craftedReveal("translateY(8px)", 950, 450) }}
          >
            {t("product_editorial_headline")}
          </p>
          {/* One paragraph that wraps naturally (the clauses used to be
              separate blocks, which stranded words like "fibres," alone). */}
          <p className="mt-2 md:mt-3 font-sans text-[13px] md:text-[16px] text-clay leading-[1.6] text-pretty" style={craftedReveal("translateY(6px)", 1400, 450)}>
            {t("product_editorial_copy_1")} {t("product_editorial_copy_2")} {t("product_editorial_copy_3")}
          </p>
        </div>

        {/* Real navigation, jumps directly to the Journey / Product
            Lifecycle page (index 2), not just the next screen in
            sequence, preserving the editorial progression: how it was
            made, then care, then wardrobe, then story. Its timeline
            animation begins immediately since that page's entrance
            animations are already mount-triggered. */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (ctaFading) return;
            setCtaFading(true);
            setTimeout(() => onExploreJourney?.(), 180);
          }}
          className="relative flex-[1] group flex items-center justify-center gap-1 font-sans text-[10px] md:text-[13px] font-medium cursor-pointer transition-opacity duration-200"
          style={{
            color: "#8E3D52",
            opacity: ctaFading ? 0.7 : 1,
            ...craftedReveal("translateX(10px)", 1990, 300),
          }}
        >
          <span className="relative inline-block group-hover:text-[#6E2F41] transition-colors duration-[180ms]">
            {t("product_editorial_cta")}
            <span
              className="absolute left-0 -bottom-0.5 w-full h-px origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
              style={{ backgroundColor: "#6E2F41" }}
            />
          </span>
          <span className="inline-block transition-transform duration-[180ms] group-hover:translate-x-[4px]">→</span>
        </button>
      </div>

      <div className="pt-2">{factGrid(specs, "grid-cols-2 md:grid-cols-3")}</div>
      <div className="mt-9 md:mt-14">
        <Eyebrow>{t("your_garment")}</Eyebrow>
        <div className="mt-3">{factGrid(mine, "grid-cols-3")}</div>
      </div>

      <PassportDataSheet />

      <p className="font-display italic text-[15px] md:text-[21px] text-ink/80 leading-snug mt-10 md:mt-14 md:max-w-[44rem]">{t("dpp_explainer_short")}</p>
      <p className="font-sans text-[9px] uppercase tracking-[0.2em] text-clay mt-3 mb-2">{t("welcome_by")}</p>
      <VerificationInfoPanel open={showVerificationInfo} onClose={() => setShowVerificationInfo(false)} />
      </div>
      <Standards />
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
    </ChapterColorProvider>
  );
}
