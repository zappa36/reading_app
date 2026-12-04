// Run with: npm test
// Every word card has its sound, made by scripts/make-word-sounds.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { FLOCKE_CARDS } from "./word-cards.ts";

test("every card has its sound in each language it has words in", () => {
  for (const e of FLOCKE_CARDS.entries)
    for (const lang of ["de", "en"] as const) {
      if (e.forms[lang].length === 0) continue;
      const file = new URL(`../public/word-sounds/${lang}/${e.id}.mp3`, import.meta.url);
      assert.ok(existsSync(file), `missing ${lang}/${e.id}.mp3 — run: node scripts/make-word-sounds.mjs`);
      const size = statSync(file).size;
      assert.ok(size >= 1_000 && size <= 100_000, `${lang}/${e.id}.mp3 is ${size} bytes`);
    }
});
