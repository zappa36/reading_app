// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { FLOCKE } from "./journeys.ts";
import { isPictureId } from "./card-pictures.ts";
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
