// What a scanned code means. A tag can carry four kinds of thing:
// - one of our passport links (wornwith.care/…?item= or ?dpp=)
// - a GS1 Digital Link: the industry standard most likely to sit behind EU
//   Digital Product Passports. The address carries the product's GTIN
//   (barcode number) after /01/ and, for one physical piece, a serial after /21/.
// - any other web address: usually a brand's own page, which we can't read
//   as a passport, so we offer to open it or add the piece from its label
// - a plain barcode number (EAN-13, UPC-A, GTIN-14): the product, not the piece

export type ScanResult =
  | { kind: "ours"; itemId: string; serial?: string }
  | { kind: "gs1"; gtin: string; serial?: string; batch?: string; url: string }
  | { kind: "barcode"; gtin: string }
  | { kind: "url"; url: string; host: string }
  | { kind: "unknown"; text: string };

// GS1 check digit (mod 10, weights 3 and 1 from the right).
export function validGtin(code: string): boolean {
  if (!/^\d{8}$|^\d{12,14}$/.test(code)) return false;
  const digits = code.split("").map(Number);
  const check = digits.pop()!;
  const sum = digits.reverse().reduce((s, d, i) => s + d * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}

// Every GTIN padded to 14 digits, so one product has one key.
export const gtin14 = (code: string) => code.padStart(14, "0");

const OUR_HOSTS = /(^|\.)wornwith\.care$|^localhost$|\.vercel\.app$/;

export function classifyScan(raw: string): ScanResult {
  const text = raw.trim();
  const digits = text.replace(/\s/g, "");
  if (/^\d+$/.test(digits)) {
    return validGtin(digits) ? { kind: "barcode", gtin: gtin14(digits) } : { kind: "unknown", text };
  }
  let url: URL;
  try {
    url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return { kind: "unknown", text };
  }
  if (!/\./.test(url.hostname)) return { kind: "unknown", text };

  // GS1 Digital Link: …/01/{gtin}[/22/{cpv}][/10/{batch}][/21/{serial}], on any domain.
  const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const at = parts.indexOf("01");
  if (at >= 0 && parts[at + 1] && validGtin(parts[at + 1])) {
    const ai: Record<string, string> = {};
    for (let i = at + 2; i + 1 < parts.length; i += 2) ai[parts[i]] = parts[i + 1];
    if (OUR_HOSTS.test(url.hostname) && url.searchParams.get("item")) {
      return { kind: "ours", itemId: url.searchParams.get("item")!, serial: ai["21"] };
    }
    return { kind: "gs1", gtin: gtin14(parts[at + 1]), serial: ai["21"], batch: ai["10"], url: url.toString() };
  }

  if (OUR_HOSTS.test(url.hostname)) {
    const id = url.searchParams.get("item") ?? url.searchParams.get("dpp");
    if (id) return { kind: "ours", itemId: id, serial: url.searchParams.get("serial") ?? undefined };
  }
  return { kind: "url", url: url.toString(), host: url.hostname.replace(/^www\./, "") };
}
