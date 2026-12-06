// What a scanned tag means: our links, GS1 Digital Links, barcodes, and other
// sites. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./_loadTs.mjs";

test("GTIN check digits", async () => {
  const { validGtin } = await loadTs("lib/scan");
  assert.equal(validGtin("4006381333931"), true); // EAN-13 example from GS1
  assert.equal(validGtin("036000291452"), true); // UPC-A
  assert.equal(validGtin("4006381333932"), false);
  assert.equal(validGtin("12345"), false);
});

test("our own passport links, old and new", async () => {
  const { classifyScan } = await loadTs("lib/scan");
  assert.deepEqual(classifyScan("https://wornwith.care/en?item=s1lk"), { kind: "ours", itemId: "s1lk", serial: undefined });
  assert.deepEqual(classifyScan("https://wornwith.care/fr?dpp=4f2a"), { kind: "ours", itemId: "4f2a", serial: undefined });
});

test("a GS1 Digital Link on a brand's domain gives the product and the piece", async () => {
  const { classifyScan } = await loadTs("lib/scan");
  const r = classifyScan("https://id.examplebrand.com/01/04006381333931/10/LOT7/21/SN-00042?linkType=gs1:pip");
  assert.equal(r.kind, "gs1");
  assert.equal(r.gtin, "04006381333931");
  assert.equal(r.serial, "SN-00042");
  assert.equal(r.batch, "LOT7");
});

test("a printed barcode and any other site", async () => {
  const { classifyScan } = await loadTs("lib/scan");
  assert.deepEqual(classifyScan("036000291452"), { kind: "barcode", gtin: "00036000291452" });
  const u = classifyScan("https://www.examplebrand.com/product/123");
  assert.equal(u.kind, "url");
  assert.equal(u.host, "examplebrand.com");
  assert.equal(classifyScan("hello").kind, "unknown");
});
