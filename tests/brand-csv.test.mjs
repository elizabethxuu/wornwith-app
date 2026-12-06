// The brand portal's spreadsheet: rows become passports, problems are
// flagged, and re-uploading keeps the same ids. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./_loadTs.mjs";

test("the sample file becomes two complete passports", async () => {
  const { parseCsv, rowToRecord, SAMPLE_CSV } = await loadTs("lib/brandCsv");
  const rows = parseCsv(SAMPLE_CSV);
  assert.equal(rows.length, 2);
  const a = rowToRecord(rows[0], "Atelier Example", 0);
  assert.deepEqual(a.problems, []);
  assert.equal(a.gtin, "04006381333931");
  assert.equal(a.record.stops.length, 3);
  assert.equal(a.record.stops[1].detail.en, "Biella, Italy");
  assert.equal(a.record.care.length, 3);
  assert.equal(a.record.impact.co2VsCategoryPercent, 25);
  assert.equal(a.record.journey.legsKm.length, a.record.stops.length - 1);
  assert.equal(rowToRecord(rows[0], "Atelier Example", 5).record.id, a.record.id, "same product, same id");
});

test("quoted cells, a bad barcode and a missing name are flagged", async () => {
  const { parseCsv, rowToRecord } = await loadTs("lib/brandCsv");
  const rows = parseCsv('name,composition,gtin\n"Coat, long","70% wool, 30% cashmere",12345\n,cotton,\n');
  assert.equal(rows[0].name, "Coat, long");
  assert.equal(rows[0].composition, "70% wool, 30% cashmere");
  assert.deepEqual(rowToRecord(rows[0], "B", 0).problems, ["gtin"]);
  assert.deepEqual(rowToRecord(rows[1], "B", 1).problems, ["name"]);
});
