// Regression (TikTok run 47470639140, 2026-12-05): the workflow called v6-make directly, so a topic with no strict real candle
// example (morning_star) went red. tiktok-en / facebook-en / ig-reels must render via v6-auto (skips to the next ready topic)
// and skip the gate + post steps when topic=none.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const wf = (n) => readFileSync(new URL("../../../.github/workflows/" + n, import.meta.url), "utf8");

for (const n of ["tiktok-en.yml", "facebook-en.yml", "ig-reels.yml"]) {
  const y = wf(n);
  test(`${n} renders through v6-auto, not v6-make directly`, () => {
    assert.match(y, /node v2\/v6-auto\.mjs --slot=main --kinds=short/);
    assert.doesNotMatch(y, /node v2\/v6-make\.mjs/);
  });
  test(`${n} skips gates and post when every topic was blocked (topic=none)`, () => {
    assert.match(y, /id: render/);
    const guarded = y.match(/steps\.render\.outputs\.topic != 'none'/g) || [];
    assert.ok(guarded.length >= 2, "gate step and post step must both be guarded");
  });
}
