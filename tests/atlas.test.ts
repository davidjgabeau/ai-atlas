import { test } from "node:test";
import assert from "node:assert/strict";
import { day, inWeek, monday, shift } from "../src/lib/atlas/period";
import { normalizeCompany } from "../src/lib/supabase/market-data";
import { stageGroup } from "../src/lib/company-stages";
test("New York weeks preserve source dates and handle daylight saving", () => {
  assert.equal(day("2026-12-14T04:59:59Z"), "2026-12-13");
  assert.equal(day("2026-12-14"), "2026-12-14");
  assert.equal(monday("2027-01-01"), "2026-12-28");
  assert.equal(day("2026-03-09T04:00:00Z"), "2026-03-09");
  assert.equal(shift("2026-03-09", -7), "2026-03-02");
  assert.equal(inWeek("2026-12-16", "2026-12-14", "2026-12-15"), false);
  assert.equal(
    inWeek("2026-12-14T04:59:59Z", "2026-12-07", "2026-12-15"),
    true,
  );
  assert.equal(inWeek("2026-12-14", "2026-12-07", "2026-12-15"), false);
});
test("No index addition is inferred from an update or missing date", () => {
  const record = normalizeCompany({
    slug: "example-unknown",
    updated_at: new Date().toISOString(),
  });
  assert.equal(record.created_at, "");
  assert.equal(inWeek(record.created_at, "2026-12-14", "2026-12-15"), false);
});
test("Early-stage scope includes mixed seed rounds but excludes unclassified companies", () => {
  for (const s of ["Pre-Seed", "Seed / Series A", "Early Stage", "Series A"])
    assert.equal(stageGroup(s), "Early");
  for (const s of ["Series B", "Public", "Unknown", "Acquired"])
    assert.notEqual(stageGroup(s), "Early");
});
