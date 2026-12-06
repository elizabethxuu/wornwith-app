import { useEffect, useState } from "react";
import { Eyebrow, EmptyState, TodaysEdit, AskAnythingBar } from "../components/UI";
import { loadWardrobe, saveWardrobe, type WardrobeItem, compressImage, readingList } from "../lib/persistence";
import { useLanguage } from "../lib/i18n";
import { CLOUD_ON } from "../lib/cloud";

// The sample account (?demo=…) shows the signed-in card with its sample person.
const isDemo = () => { try { return !!sessionStorage.getItem("wornwith:demo"); } catch { return false; } };
import { loadable } from "../lib/loadable";

// The shelf (summary, smart nudge, pieces, snap-a-piece with AI), downloaded
// with this chapter.
const WardrobeShelf = loadable(() => import("../components/WardrobeShelf").then((m) => m.default), {
  loading: <div className="h-[420px]" />,
});
// Account sign-in, only when accounts are switched on.
const CloudRow = loadable(() => import("../components/CloudRow").then((m) => m.default), { loading: null });
import { ChevronLeft, Shirt, Camera, BookOpen } from "lucide-react";


/* 12: MY WARDROBE */
export function MyWardrobe() {
  const { t, locale, lang } = useLanguage();
  const [items, setItems] = useState<WardrobeItem[]>(() => loadWardrobe());
  const demo = isDemo();
  // A signed-in account can bring in pieces saved on another device.
  useEffect(() => {
    const reload = () => setItems(loadWardrobe());
    window.addEventListener("ww:wardrobe-replaced", reload);
    return () => window.removeEventListener("ww:wardrobe-replaced", reload);
  }, []);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const deleteItem = (index: number) => {
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
    saveWardrobe(updated);
  };

  const toggleResold = (index: number) => {
    const updated = items.map((it, i) => (i === index ? { ...it, resold: !it.resold } : it));
    setItems(updated);
    saveWardrobe(updated);
  };

  const [savedFlash, setSavedFlash] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const flashSaved = () => {
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1600);
  };

  // A single generic updater used by every editable field in the detail
  // view, autosaves immediately and briefly shows "Saved" (matching the
  // rest of the app's calm fade language, not a jarring toast).
  const updateItemField = (index: number, field: keyof WardrobeItem, value: string) => {
    const updated = items.map((it, i) => (i === index ? { ...it, [field]: value } : it));
    setItems(updated);
    saveWardrobe(updated);
    flashSaved();
  };

  const handleDetailPhotoChange = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;
    setPhotoUploading(true);
    try {
      const compressed = await compressImage(file);
      const updated = items.map((it, i) => (i === index ? { ...it, photo: compressed } : it));
      setItems(updated);
      saveWardrobe(updated);
      flashSaved();
    } catch {
      // ignore, photo upload failing shouldn't block anything else
    } finally {
      setPhotoUploading(false);
    }
  };

  const removeDetailPhoto = (index: number) => {
    const updated = items.map((it, i) => (i === index ? { ...it, photo: undefined } : it));
    setItems(updated);
    saveWardrobe(updated);
    flashSaved();
  };

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Shirt}
        eyebrow={t("my_wardrobe")}
        title={t("wardrobe_empty_title")}
        subtitle={t("wardrobe_empty_subtitle")}
        actionLabel={t("scan_a_tag")}
        actionHref="?mode=tag"
      />
    );
  }

  if (selectedIndex !== null && items[selectedIndex]) {
    const it = items[selectedIndex];
    const idx = selectedIndex;
    return (
      <div
        key={idx}
        className="h-full px-5 py-6 fade-up overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setSelectedIndex(null)}
            className="flex items-center gap-1 text-clay text-xs font-sans"
          >
            <ChevronLeft size={14} /> {t("my_wardrobe")}
          </button>
          {savedFlash && (
            <p className="font-sans text-[10px] text-sage fade-up">{t("saved_confirmation")}</p>
          )}
        </div>

        {/* Interactive photo, tap the empty state to upload, tap an
            existing photo to replace it, small × to remove it. */}
        <div className="relative mb-4">
          <label className="block cursor-pointer">
            <input
              type="file"
              accept="image/jpeg,image/png,image/heic,image/*"
              className="hidden"
              onChange={(e) => handleDetailPhotoChange(idx, e)}
            />
            {photoUploading ? (
              <div className="w-full aspect-square rounded-card bg-blush-pale/50 flex flex-col items-center justify-center gap-2">
                <div className="w-6 h-6 border-2 border-blush-deep/40 border-t-blush-deep rounded-full animate-spin" />
                <p className="font-sans text-[11px] text-clay">{t("uploading_label")}</p>
              </div>
            ) : it.photo ? (
              <img
                src={it.photo}
                alt={it.name}
                className="w-full aspect-square rounded-card object-cover border border-line"
              />
            ) : (
              <div className="w-full aspect-square rounded-card bg-blush-pale/50 flex flex-col items-center justify-center gap-2">
                <Camera size={32} className="text-[#9E4F63]/40" />
                <p className="font-sans text-[11px] text-clay">{t("upload_photo_label")}</p>
              </div>
            )}
          </label>
          {it.photo && !photoUploading && (
            <button
              onClick={() => removeDetailPhoto(idx)}
              aria-label={t("remove_photo_label")}
              className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-ink/70 text-white flex items-center justify-center text-sm"
            >
              ×
            </button>
          )}
        </div>

        {/* Editable Title */}
        <input
          defaultValue={it.nameKey ? t(it.nameKey) : it.name}
          onBlur={(e) => {
            const value = e.target.value.trim();
            if (!value) return;
            const updated = items.map((item, i) =>
              i === idx ? { ...item, name: value, nameKey: undefined } : item
            );
            setItems(updated);
            saveWardrobe(updated);
          }}
          className="font-display italic text-[1.9rem] md:text-[2.6rem] text-ink leading-tight w-full bg-transparent focus:outline-none focus:border-b focus:border-blush"
        />

        <div className="flex flex-wrap gap-1.5 mt-2 mb-4">
          {it.tag && (
            <span className="text-[10px] text-sage border border-sage/40 rounded-full px-2 py-1">
              {it.tag}
            </span>
          )}
          <button
            onClick={() => toggleResold(idx)}
            className={`text-[10px] rounded-full px-2 py-1 border transition-colors ${
              it.resold
                ? "text-[#9E4F63] border-blush-deep bg-blush-pale/60"
                : "text-clay border-line"
            }`}
          >
            {it.resold ? t("resold_badge") : t("mark_resold")}
          </button>
        </div>

        <div className="divide-y divide-line border-y border-line font-sans text-[12px]">
          <div className="flex justify-between py-2.5">
            <span className="text-clay">{t("brand_label")}</span>
            <span className="text-ink font-medium">{it.brand || "-"}</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="text-clay">{t("worn_label")}</span>
            <span className="text-ink font-medium">{it.worn}</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="text-clay">{t("logged_label")}</span>
            <span className="text-ink font-medium">
              {it.loggedAt
                ? new Date(it.loggedAt).toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
                : "-"}
            </span>
          </div>
        </div>

        {/* Editable Description */}
        <div className="mt-4">
          <p className="text-[10px] font-sans font-semibold text-[#9E4F63] uppercase tracking-wide mb-1">
            {t("description_field_label")}
          </p>
          <textarea
            defaultValue={it.noteKey ? t(it.noteKey) : it.note}
            onBlur={(e) => {
              const value = e.target.value.trim();
              const updated = items.map((item, i) =>
                i === idx ? { ...item, note: value, noteKey: undefined } : item
              );
              setItems(updated);
              saveWardrobe(updated);
              flashSaved();
            }}
            rows={2}
            className="font-display italic text-[15px] text-ink leading-relaxed w-full bg-transparent resize-none focus:outline-none border border-transparent focus:border-line rounded-lg -mx-1 px-1"
          />
        </div>

        {/* Optional fields, Occasion, Season, Favourite Outfit Notes */}
        <div className="mt-4 space-y-3">
          <div>
            <p className="text-[9px] font-sans font-semibold text-clay uppercase tracking-wide mb-1">
              {t("occasion_field_label")}
            </p>
            <input
              defaultValue={it.occasion || ""}
              onBlur={(e) => updateItemField(idx, "occasion", e.target.value.trim())}
              placeholder={t("occasion_placeholder")}
              className="font-sans text-[12px] text-ink w-full bg-transparent focus:outline-none border-b border-line focus:border-blush py-1"
            />
          </div>
          <div>
            <p className="text-[9px] font-sans font-semibold text-clay uppercase tracking-wide mb-1">
              {t("season_field_label")}
            </p>
            <input
              defaultValue={it.season || ""}
              onBlur={(e) => updateItemField(idx, "season", e.target.value.trim())}
              placeholder={t("season_placeholder")}
              className="font-sans text-[12px] text-ink w-full bg-transparent focus:outline-none border-b border-line focus:border-blush py-1"
            />
          </div>
          <div>
            <p className="text-[9px] font-sans font-semibold text-clay uppercase tracking-wide mb-1">
              {t("favorite_notes_field_label")}
            </p>
            <textarea
              defaultValue={it.favoriteNotes || ""}
              onBlur={(e) => updateItemField(idx, "favoriteNotes", e.target.value.trim())}
              placeholder={t("favorite_notes_placeholder")}
              rows={2}
              className="font-sans text-[12px] text-ink w-full bg-transparent resize-none focus:outline-none border border-transparent focus:border-line rounded-lg -mx-1 px-1"
            />
          </div>
          <div>
            <p className="text-[9px] font-sans font-semibold text-clay uppercase tracking-wide mb-1">
              {t("reading_field_label")}
            </p>
            {readingList(it.reading).length > 0 && (
              <ul aria-label={t("a11y_reading_shelf")} className="flex flex-wrap gap-1.5 mb-2">
                {readingList(it.reading).map((title) => (
                  <li
                    key={title}
                    className="flex items-center gap-1.5 bg-blush-pale/60 rounded-full pl-2 pr-3 py-1 font-display italic text-[13px] text-ink"
                  >
                    <BookOpen size={12} className="text-[#9E4F63]" aria-hidden="true" />
                    {title}
                  </li>
                ))}
              </ul>
            )}
            <input
              defaultValue={it.reading || ""}
              onBlur={(e) => updateItemField(idx, "reading", e.target.value.trim())}
              placeholder={t("reading_placeholder")}
              aria-label={t("reading_field_label")}
              className="font-sans text-[12px] text-ink w-full bg-transparent focus:outline-none border-b border-line focus:border-blush py-1"
            />
          </div>
        </div>

        <p className="font-sans text-[9px] text-clay leading-relaxed mt-4">
          {t("save_disclaimer")}
        </p>

        <button
          onClick={() => { deleteItem(idx); setSelectedIndex(null); }}
          className="w-full mt-6 font-sans text-[12px] text-[#9E4F63] border border-line rounded-full py-2.5"
        >
          {t("remove_from_wardrobe")}
        </button>
      </div>
    );
  }

  return (
    <div className="h-full px-5 py-6 md:py-12 fade-up">
      <AskAnythingBar wardrobe={items} />
      <TodaysEdit wardrobe={items} />
      <figure className="relative mt-2 mb-7 overflow-hidden rounded-[22px] bg-[#5f6b66]">
        <img
          src="/images/wardrobe/mood.webp"
          srcSet="/images/wardrobe/mood-sm.webp 800w, /images/wardrobe/mood.webp 1360w"
          sizes="(min-width: 768px) 960px, 100vw"
          alt=""
          loading="lazy"
          decoding="async"
          className="block w-full aspect-[4/3] md:aspect-[21/9] object-cover object-[72%_50%]"
        />
        <figcaption className="absolute left-5 bottom-5 md:left-9 md:bottom-8 font-display italic text-white text-[22px] md:text-[34px] leading-[1.1] drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]">
          {MOOD[lang as "en" | "fr" | "pt"] ?? MOOD.en}
        </figcaption>
      </figure>
      <Eyebrow>{t("my_wardrobe")}</Eyebrow>
      {(CLOUD_ON || demo) && <CloudRow />}
      <WardrobeShelf
        items={items}
        onChange={(updated) => { setItems(updated); saveWardrobe(updated); }}
        onSelect={setSelectedIndex}
      />
      <p className="font-display italic text-[13px] text-clay text-center mt-6">
        {t("signoff_with_care")}
        <br />Elizabeth Xu
      </p>
    </div>
  );
}

const MOOD = { en: "Kept, mended, passed on.", fr: "Gardé, réparé, transmis.", pt: "Guardado, consertado, passado adiante." };

/* PRIVACY POLICY, reached only via the footer link, keeps the same
   application shell (progress bar, nav arrows, margins, typography); this
   just swaps what renders in the content area. */
