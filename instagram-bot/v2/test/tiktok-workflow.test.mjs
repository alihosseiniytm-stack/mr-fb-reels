// Regression (TikTok run 47470639140, 2026-12-05): the workflow called v6-make directly, so a topic with no strict real candle
// example (morning_star) went red. It must render via v6-auto (skips to the next ready topic) and skip gates/post when topic=none.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const y = readFileSync(new URL("../../../.github/workflows/tiktok-en.yml", import.meta.url), "utf8");

test("tiktok-en renders through v6-auto, not v6-make directly", () => {
  assert.match(y, /node v2\/v6-auto\.mjs --slot=main --kinds=short/);
  assert.doesNotMatch(y, /^\s*(ARTICLE_URL=.*)?node v2\/v6-make\.mjs/m);
});
test("tiktok-en skips gates and post when every topic was blocked (topic=none)", () => {
  assert.match(y, /id: render/);
  const guarded = y.match(/steps\.render\.outputs\.topic != 'none'/g) || [];
  assert.ok(guarded.length >= 2, "gate step and post step must both be guarded");
});
