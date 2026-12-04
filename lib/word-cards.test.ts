// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FLOCKE } from "./journeys.ts";
import { normalizeWord } from "./compare.ts";
import { isAskableWord } from "./voice-questions.ts";
import { PICTURES, isPictureId } from "./card-pictures.ts";
import {
  FLOCKE_CARDS,
  choicesOf,
  deckFor,
  entriesByFirstStop,
  entryAt,
  entryById,
  rightChoice,
  type CardDeck,
} from "./word-cards.ts";

const deck: CardDeck = {
  journeyId: "test",
  version: "1",
  entries: [
    {
      id: "berg",
      display: { de: "der Berg", en: "the mountain" },
      italian: "la montagna",
      forms: { de: ["berg"], en: ["mountain"] },
      kind: "picture",
      picture: "berg",
      others: ["hund", "fluss"],
    },
    {
      id: "wissen",
      display: { de: "weiß", en: "" },
      italian: "sa",
      forms: { de: ["weiss"], en: [] },
      stops: [1],
      kind: "italian",
      others: ["dorme", "mangia"],
    },
    {
      id: "weiss",
      display: { de: "weiß", en: "white" },
      italian: "bianco",
      forms: { de: ["weiss", "weisse"], en: ["white"] },
      stops: [0, 5],
      kind: "picture",
      picture: "schnecke",
      others: ["hund", "fisch"],
    },
  ],
};

test("entryAt finds a story word's card by its form and stop", () => {
  assert.equal(entryAt(deck, "de", 4, "Berg,")?.id, "berg");
  assert.equal(entryAt(deck, "en", 4, "mountain.")?.id, "berg");
  assert.equal(entryAt(deck, "de", 1, "weiß")?.id, "wissen");
  assert.equal(entryAt(deck, "de", 5, "weiß")?.id, "weiss");
  assert.equal(entryAt(deck, "de", 3, "weiß"), undefined); // no entry for this stop
  assert.equal(entryAt(deck, "de", 0, "Hund"), undefined);
});

test("choices: the right one first", () => {
  assert.deepEqual(choicesOf(deck.entries[0]), ["berg", "hund", "fluss"]);
  assert.deepEqual(choicesOf(deck.entries[1]), ["sa", "dorme", "mangia"]);
  assert.equal(rightChoice(deck.entries[1]), "sa");
});

test("the Flocke deck and lookups", () => {
  assert.equal(deckFor("flocke", "1"), FLOCKE_CARDS);
  assert.equal(deckFor("flocke", "0"), undefined);
  assert.equal(entryById(deck, "berg"), deck.entries[0]);
  const first = entriesByFirstStop(FLOCKE_CARDS, FLOCKE).map((es) => es.map((e) => e.id));
  assert.ok(first[0].includes("zittern")); // "zittert" at the meadow
  assert.ok(first[1].includes("eichhoernchen")); // the forest
  assert.ok(first[3].includes("berg")); // "Unten am Berg" at the rope bridge
  assert.equal(first.flat().filter((id) => id === "zittern").length, 1);
});

test("picture ids", () => {
  assert.equal(isPictureId("berg"), true);
  assert.equal(isPictureId("nope"), false);
});

// ---------- The Flocke word list ----------

test("every longer word of every stop has exactly one card, in both languages", () => {
  for (const lang of ["de", "en"] as const)
    FLOCKE.stops.forEach((s, stop) => {
      for (const w of s.text[lang].split(/\s+/)) {
        const n = normalizeWord(w);
        if (!n || !isAskableWord(w) || FLOCKE.names.map(normalizeWord).includes(n)) continue;
        const fits = FLOCKE_CARDS.entries.filter((e) => e.forms[lang].includes(n) && (!e.stops || e.stops.includes(stop)));
        assert.equal(fits.length, 1, `${lang} stop ${stop + 1}: "${w}" fits ${fits.map((e) => e.id).join(", ") || "nothing"}`);
      }
    });
});

test("entries are well formed", () => {
  const ids = FLOCKE_CARDS.entries.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, "ids are unique");
  for (const e of FLOCKE_CARDS.entries) {
    assert.match(e.id, /^[a-z0-9-]+$/, e.id);
    assert.ok(e.italian.trim(), `${e.id}: italian`);
    for (const lang of ["de", "en"] as const) {
      for (const f of e.forms[lang]) assert.equal(f, normalizeWord(f), `${e.id}: form "${f}" is normalized`);
      assert.equal(e.display[lang] !== "", e.forms[lang].length > 0, `${e.id}: display.${lang} exactly when it has ${lang} forms`);
    }
    assert.ok(e.forms.de.length + e.forms.en.length > 0, `${e.id}: has forms`);
    if (e.stops) for (const s of e.stops) assert.ok(s >= 0 && s < FLOCKE.stops.length, `${e.id}: stop ${s}`);
  }
});

test("each card has three different choices that exist", () => {
  for (const e of FLOCKE_CARDS.entries) {
    const choices = choicesOf(e);
    assert.equal(new Set(choices).size, 3, `${e.id}: three different choices`);
    if (e.kind === "picture") for (const c of choices) assert.ok(isPictureId(c), `${e.id}: picture "${c}" exists`);
    else for (const c of choices) assert.ok(c.trim(), `${e.id}: Italian choice is not empty`);
  }
});

test("no card's right picture is the only one with a story character, unless the word is that character", () => {
  const character = (id: string) => isPictureId(id) && /owl|Flocke|squirrel|glow-worm/i.test(PICTURES[id]);
  const namesACharacter = new Set(["eichhoernchen", "eule"]); // the word is the squirrel, the owl
  const lone: string[] = [];
  for (const e of FLOCKE_CARDS.entries) {
    if (e.kind !== "picture" || namesACharacter.has(e.id)) continue;
    const [right, ...others] = choicesOf(e);
    if (character(right) && !others.some(character)) lone.push(e.id);
  }
  assert.deepEqual(lone, []);
});

test("word forms, punctuation and homographs find their card", () => {
  assert.equal(entryAt(FLOCKE_CARDS, "de", 0, "Äste")?.id, "ast");
  assert.equal(entryAt(FLOCKE_CARDS, "de", 6, "Ästen")?.id, "ast");
  assert.equal(entryAt(FLOCKE_CARDS, "de", 6, "„Mama!“")?.id, "mama");
  assert.equal(entryAt(FLOCKE_CARDS, "de", 1, "weiß")?.id, "wissen");
  assert.equal(entryAt(FLOCKE_CARDS, "de", 5, "weiß")?.id, "weiss");
  assert.equal(entryAt(FLOCKE_CARDS, "de", 2, "fest.")?.id, "festhalten");
  assert.equal(entryAt(FLOCKE_CARDS, "de", 6, "Fest.")?.id, "fest");
  assert.equal(entryAt(FLOCKE_CARDS, "de", 0, "Flocke"), undefined);
  for (const id of ["ploetzlich", "endlich", "wirklich"]) assert.equal(entryById(FLOCKE_CARDS, id)?.kind, "italian", id);
  for (const id of ["berg", "zittern", "geheim", "schoen", "wild", "hundert"]) assert.equal(entryById(FLOCKE_CARDS, id)?.kind, "picture", id);
});

test("the readable copy lists every card", () => {
  const md = readFileSync(new URL("../content/journeys/flocke-cards.md", import.meta.url), "utf8");
  for (const e of FLOCKE_CARDS.entries) {
    for (const text of [e.display.de, e.display.en, e.italian]) if (text) assert.ok(md.includes(text), `${e.id}: "${text}" in flocke-cards.md`);
    const choices = e.kind === "picture" ? [e.picture, ...e.others].map((p) => PICTURES[p]) : e.others;
    for (const text of choices) assert.ok(md.includes(text), `${e.id}: "${text}" in flocke-cards.md`);
  }
});
