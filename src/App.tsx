import { lazy, Suspense, useEffect, useState, type ReactElement } from "react";
import LiveApp from "./LiveApp";
import { LanguageProvider } from "./lib/i18n";
import { OTHER_ITEM_IDS } from "./lib/items/coat";

// The presenter deck and printable tag are rarely used, so they load on demand.
const DeckPreview = lazy(() => import("./DeckPreview"));
const PrintableTag = lazy(() => import("./screens/PrintableTag"));
const WaitlistPage = lazy(() => import("./screens/WaitlistPage"));
const ItemPassport = lazy(() => import("./screens/ItemPassport"));
const OwnerPassport = lazy(() => import("./screens/OwnerPassport"));
const RemotePassport = lazy(() => import("./screens/RemotePassport"));
const ScanTag = lazy(() => import("./screens/ScanTag"));
const AddGarment = lazy(() => import("./screens/AddGarment"));
const BrandPortal = lazy(() => import("./screens/BrandPortal"));

type Mode = "deck" | "live" | "tag" | "waitlist" | "item" | "scan" | "add" | "brand";

const itemParam = () => new URLSearchParams(window.location.search).get("item") ?? "";

function resolveMode(): Mode {
  const params = new URLSearchParams(window.location.search);
  const forced = params.get("mode");
  if (forced === "deck" || forced === "live" || forced === "tag" || forced === "waitlist" || forced === "scan" || forced === "add" || forced === "brand") return forced;
  // wornwith.care/waitlist (and /fr/waitlist, /pt/waitlist)
  if (window.location.pathname.split("/").filter(Boolean).pop() === "waitlist") return "waitlist";
  // wornwith.care/en?item=s1lk opens that garment's passport.
  if (OTHER_ITEM_IDS.includes(itemParam()) || /^[ub]-/.test(itemParam())) return "item";

  // No explicit mode: everyone, on any screen size, lands in the real app.
  // The presenter deck is still available at ?mode=deck.
  return "live";
}

// ?demo=sam opens the sample account: its own copy of storage, never the
// visitor's. Loaded on demand, before anything reads the wardrobe.
const wantsDemo = new URLSearchParams(window.location.search).has("demo");

export default function App() {
  const [mode] = useState<Mode>(resolveMode);
  const [ready, setReady] = useState(!wantsDemo);
  useEffect(() => { if (wantsDemo) void import("./lib/demo").then((m) => { m.startDemo(); setReady(true); }); }, []);
  if (!ready) return null;
  const id = itemParam();

  if (mode === "live") return <LanguageProvider><LiveApp /></LanguageProvider>;
  if (mode === "waitlist") return <LanguageProvider><Suspense fallback={null}><WaitlistPage /></Suspense></LanguageProvider>;
  const page = (el: ReactElement) => <LanguageProvider><Suspense fallback={null}>{el}</Suspense></LanguageProvider>;
  if (mode === "item") return page(id.startsWith("u-") ? <OwnerPassport id={id} /> : id.startsWith("b-") ? <RemotePassport id={id} /> : <ItemPassport id={id} />);
  if (mode === "scan") return page(<ScanTag />);
  if (mode === "add") return page(<AddGarment />);
  if (mode === "brand") return page(<BrandPortal />);
  if (mode === "tag") return <LanguageProvider><Suspense fallback={null}><PrintableTag /></Suspense></LanguageProvider>;
  return <LanguageProvider><Suspense fallback={null}><DeckPreview /></Suspense></LanguageProvider>;
}
