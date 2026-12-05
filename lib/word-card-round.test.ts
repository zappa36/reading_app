// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import type { HardWord } from "./compare.ts";
import type { Review } from "./review.ts";
import type { CardDeck, CardEntry } from "./word-cards.ts";
import {
  cardCandidates,
  chooseRound,
  describeRound,
  dueWords,
  firstOpenCard,
  newOrEarlier,
  practiceOrder,
  rightFirstTry,
  roundFinished,
  withCardTap,
  type Candidate,
  type CardRound,
  type CardShown,
} from "./word-card-round.ts";

const now = new Date("2026-12-04T10:00:00Z");
const italian = (id: string): CardEntry => ({
  id,
  display: { de: id, en: id },
  italian: id,
  forms: { de: [id], en: [id] },
  kind: "italian",
  others: [`${id}-x`, `${id}-y`],
});
const deck: CardDeck = { journeyId: "test", version: "1", entries: ["a", "b", "c", "d", "e", "f"].map(italian) };
const cand = (id: string, stop = 0): Candidate => ({ entryId: id, word: id, sentence: `${id}.`, stop });

/** Every card answered; for ids in `missed`, one wrong tap first. */
function answered(round: CardRound, missed: string[] = []): CardRound {
  return round.cards.reduce((r, c, i) => {
    const wrong = c.choices.find((x) => x !== c.right)!;
    const tapped = missed.includes(c.entryId) ? withCardTap(r, i, wrong, now) : r;
    return withCardTap(tapped, i, c.right, now);
  }, round);
}

/** A card as saved: answered right first time, missed (one wrong tap), or not answered. */
function shown(id: string, stop: number, how: "right" | "missed" | "open"): CardShown {
  return {
    ...cand(id, stop),
    isNew: true,
    right: id,
    choices: [id, `${id}-x`, `${id}-y`],
    wrongTaps: how === "missed" ? [`${id}-x`] : [],
    answeredAt: how === "open" ? null : now.toISOString(),
  };
}
const round = (cards: CardShown[], waiting: Candidate[] = [], skipped?: boolean): CardRound => ({
  chosenAt: now.toISOString(),
  cards,
  waiting,
  ...(skipped && { skipped }),
});
const ids = (cs: { entryId: string }[]) => cs.map((c) => c.entryId);

test("the first stop: up to 3 new cards; the rest wait", () => {
  const r = chooseRound({ deck, candidates: ["a", "b", "c", "d", "e"].map((id) => cand(id)), earlier: [], now, random: () => 0 })!;
  assert.deepEqual(r.cards.map((c) => [c.entryId, c.isNew]), [["a", true], ["b", true], ["c", true]]);
  assert.deepEqual(ids(r.waiting), ["d", "e"]);
  assert.deepEqual(r.cards[0].choices, ["a-x", "a-y", "a"]); // Fisher–Yates with random() = 0
  assert.equal(r.cards[0].right, "a");
  assert.equal(r.cards[0].sentence, "a.");
  assert.deepEqual(r.cards[0].wrongTaps, []);
  assert.equal(r.cards[0].answeredAt, null);
  assert.equal(r.chosenAt, now.toISOString());
});

test("from the second stop: 2 new cards and 1 earlier word when one is due", () => {
  const stop1 = answered(chooseRound({ deck, candidates: [cand("a")], earlier: [], now, random: () => 0 })!, ["a"]);
  const r = chooseRound({ deck, candidates: ["b", "c", "d"].map((id) => cand(id, 1)), earlier: [stop1], now, random: () => 0 })!;
  assert.deepEqual(r.cards.map((c) => [c.entryId, c.isNew]), [["b", true], ["c", true], ["a", false]]);
  assert.deepEqual(ids(r.waiting), ["d"]);
  assert.equal(r.cards[2].sentence, "a."); // an earlier word keeps the sentence from its own stop
});

test("earlier words fill the gap", () => {
  const stop1 = answered(chooseRound({ deck, candidates: ["a", "b", "c"].map((id) => cand(id)), earlier: [], now, random: () => 0 })!, ["a", "b", "c"]);
  const r = chooseRound({ deck, candidates: [cand("d", 1)], earlier: [stop1], now, random: () => 0 })!;
  assert.deepEqual(r.cards.map((c) => [c.entryId, c.isNew]), [["d", true], ["a", false], ["b", false]]);
});

test("nothing to show: no round", () => {
  assert.equal(chooseRound({ deck, candidates: [], earlier: [], now, random: () => 0 }), null);
  const done = round([shown("a", 0, "missed")]);
  const later = round([shown("a", 1, "right")]);
  assert.equal(chooseRound({ deck, candidates: [], earlier: [done, later], now, random: () => 0 }), null);
});

test("earlier words in order: hard again, missed (older stop first), waiting, right once", () => {
  const r1 = round([shown("a", 0, "missed"), shown("b", 0, "right")], [cand("d", 0)]);
  const r2 = round([shown("c", 1, "missed")], [cand("e", 1)]);
  assert.deepEqual(ids(dueWords([r1, r2])), ["a", "c", "d", "e", "b"]);
  // "b" is hard again at stop 3: it goes first, before the missed words.
  const r = chooseRound({ deck, candidates: [cand("b", 2)], earlier: [r1, r2], now, random: () => 0 })!;
  assert.deepEqual(r.cards.map((c) => [c.entryId, c.isNew]), [["b", false], ["a", false], ["c", false]]);
  assert.equal(r.cards[0].stop, 2); // with the sentence where it was hard this time
});

test("a missed word comes back until right first time; a right word comes back once", () => {
  assert.deepEqual(ids(dueWords([round([shown("a", 0, "missed")])])), ["a"]);
  assert.deepEqual(ids(dueWords([round([shown("a", 0, "missed")]), round([shown("a", 1, "missed")])])), ["a"]);
  assert.deepEqual(ids(dueWords([round([shown("a", 0, "missed")]), round([shown("a", 1, "missed")]), round([shown("a", 2, "right")])])), []);
  assert.deepEqual(ids(dueWords([round([shown("b", 0, "right")])])), ["b"]);
  assert.deepEqual(ids(dueWords([round([shown("b", 0, "right")]), round([shown("b", 1, "right")])])), []);
});

test("no word twice in a round", () => {
  const r1 = round([], [cand("a", 0)]); // "a" waited at stop 1 and is hard again at stop 2: one new card
  const r = chooseRound({ deck, candidates: [cand("a", 1)], earlier: [r1], now, random: () => 0 })!;
  assert.deepEqual(r.cards.map((c) => [c.entryId, c.isNew]), [["a", true]]);
});

test("skipped cards wait", () => {
  const r1 = round([shown("m", 0, "missed")]);
  const r2 = round([shown("a", 1, "open")], [], true);
  assert.deepEqual(ids(dueWords([r1, r2])), ["m", "a"]); // "a" waits, after the missed word
  const r3 = round([shown("m", 0, "missed"), shown("r", 0, "right")]);
  assert.deepEqual(ids(dueWords([r3, round([shown("m", 1, "open")], [], true)])), ["m", "r"]); // a skipped showing doesn't count
});

test("a word hard again that doesn't fit stays due, like a missed word", () => {
  // "a" and "b" were right twice (done), then both are hard again at stop 3: one fits, the other waits.
  const r1 = round([shown("a", 0, "right"), shown("b", 0, "right")]);
  const r2 = round([shown("a", 1, "right"), shown("b", 1, "right")]);
  const r3 = chooseRound({ deck, candidates: [cand("c", 2), cand("d", 2), cand("a", 2), cand("b", 2)], earlier: [r1, r2], now, random: () => 0 })!;
  assert.deepEqual(ids(r3.waiting), ["b"]);
  assert.deepEqual(ids(dueWords([r1, r2, answered(r3)])), ["b", "c", "d"]);
  // Right once, then hard again and waiting: it goes with the missed words, not after the right-once words.
  const s1 = round([shown("a", 0, "right")]);
  const s2 = round([shown("x", 1, "right")], [cand("a", 1)]);
  const s3 = round([shown("m", 2, "missed")]);
  assert.deepEqual(ids(dueWords([s1, s2, s3])), ["a", "m", "x"]);
});

test("a word hard again whose card was skipped stays due", () => {
  const r1 = round([shown("a", 0, "right")]);
  const r2 = round([shown("a", 1, "right")]);
  const r3 = round([{ ...shown("a", 2, "open"), isNew: false }], [], true);
  assert.deepEqual(ids(dueWords([r1, r2, r3])), ["a"]);
});

test("a waiting word that is hard again but doesn't fit as new takes the earlier word's place", () => {
  const r1 = round([shown("e", 0, "right")], [cand("f", 0)]); // "f" waited at stop 1, "e" was right once
  const r = chooseRound({ deck, candidates: [cand("a", 1), cand("b", 1), cand("f", 1)], earlier: [r1], now, random: () => 0 })!;
  assert.deepEqual(r.cards.map((c) => [c.entryId, c.isNew]), [["a", true], ["b", true], ["f", false]]);
  assert.equal(r.cards[2].stop, 1); // with the sentence where it was hard this time
  assert.deepEqual(ids(r.waiting), []);
  // Picked as a new word instead, it leaves no earlier word due: 3 new cards.
  const r2 = chooseRound({ deck, candidates: [cand("f", 1), cand("a", 1), cand("b", 1)], earlier: [round([], [cand("f", 0)])], now, random: () => 0 })!;
  assert.deepEqual(r2.cards.map((c) => [c.entryId, c.isNew]), [["f", true], ["a", true], ["b", true]]);
});

test("taps", () => {
  let r = chooseRound({ deck, candidates: [cand("a"), cand("b")], earlier: [], now, random: () => 0 })!;
  assert.equal(firstOpenCard(r), 0);
  assert.equal(roundFinished(r), false);
  r = withCardTap(r, 0, "a-x", now);
  r = withCardTap(r, 0, "a-x", now);
  r = withCardTap(r, 0, "nonsense", now);
  assert.deepEqual(r.cards[0].wrongTaps, ["a-x"]);
  assert.equal(r.cards[0].answeredAt, null);
  r = withCardTap(r, 0, "a", now);
  assert.equal(r.cards[0].answeredAt, now.toISOString());
  assert.equal(rightFirstTry(r.cards[0]), false);
  const after = withCardTap(r, 0, "a-y", new Date("2026-12-04T11:00:00Z"));
  assert.deepEqual(after, r); // taps after the right one change nothing
  assert.equal(firstOpenCard(r), 1);
  r = withCardTap(r, 1, "b", now);
  assert.equal(rightFirstTry(r.cards[1]), true);
  assert.equal(roundFinished(r), true);
  assert.equal(firstOpenCard(r), 1); // all answered: the last card
});

const hard = (word: string, index: number): HardWord => ({ index, word, slowSeconds: 1.5, pauseBeforeSeconds: null, notRecognised: false });

test("practiceOrder: the review's words, else the hard words in story order", () => {
  const hardWords = [hard("zittert", 3), hard("Eule", 2)];
  const review: Review = {
    words: [
      { word: "zittert", group: "meaning", detail: "" },
      { word: "Eule", group: "reading", detail: "" },
    ],
    leftOut: [],
    areas: [],
    strengths: [],
  };
  assert.deepEqual(practiceOrder(review, hardWords), ["zittert", "Eule"]);
  assert.deepEqual(practiceOrder(null, hardWords), ["Eule", "zittert"]);
});

test("cardCandidates: this stop's words with a card, one per entry, with the sentence where they were hard", () => {
  const owlDeck: CardDeck = { journeyId: "t", version: "1", entries: [italian("eule"), italian("zittert")] };
  const text = "Die kleine Eule zittert. Flocke sieht die Eule.";
  const hardWords = [hard("Eule", 2), hard("zittert.", 3), hard("Flocke", 4), hard("Eule.", 7), hard("die", 6)];
  const opts = { deck: owlDeck, language: "de" as const, stop: 1, text, ordered: practiceOrder(null, hardWords), hardWords, names: ["Flocke"] };
  assert.deepEqual(cardCandidates(opts), [
    { entryId: "eule", word: "Eule", sentence: "Die kleine Eule zittert.", stop: 1 },
    { entryId: "zittert", word: "zittert", sentence: "Die kleine Eule zittert.", stop: 1 },
  ]);
  assert.deepEqual(ids(cardCandidates({ ...opts, canShow: (e) => e.id !== "eule" })), ["zittert"]);
  // A review word that isn't one of the hard words gets the first sentence it is in.
  assert.equal(cardCandidates({ ...opts, ordered: ["Eule"], hardWords: [] })[0].sentence, "Die kleine Eule zittert.");
});

test("cardCandidates: a speech tag after a quote stays with the sentence before it", () => {
  const tagDeck: CardDeck = { journeyId: "t", version: "1", entries: [italian("eichhörnchen"), italian("ruft")] };
  const text = "„Komm mit!“, ruft das Eichhörnchen. Dann gehen sie.";
  const hardWords = [hard("Eichhörnchen.", 4), hard("ruft", 2)];
  const opts = { deck: tagDeck, language: "de" as const, stop: 1, text, ordered: practiceOrder(null, hardWords), hardWords, names: [] };
  assert.deepEqual(
    cardCandidates(opts).map((c) => c.sentence),
    ["„Komm mit!“, ruft das Eichhörnchen.", "„Komm mit!“, ruft das Eichhörnchen."],
  );
  assert.equal(cardCandidates({ ...opts, ordered: ["ruft"], hardWords: [] })[0].sentence, "„Komm mit!“, ruft das Eichhörnchen.");
});

test("describeRound: each card's word, new or earlier, picture or Italian, and how it went", () => {
  const berg: CardEntry = {
    id: "berg",
    display: { de: "der Berg", en: "the mountain" },
    italian: "la montagna",
    forms: { de: ["Berg"], en: ["mountain"] },
    kind: "picture",
    picture: "berg",
    others: ["hund", "fluss"],
  };
  const withBerg: CardDeck = { ...deck, entries: [...deck.entries, berg] };
  const twoWrong: CardShown = { ...shown("a", 0, "missed"), isNew: false, wrongTaps: ["a-x", "a-y"] };
  const r = round([shown("berg", 1, "right"), twoWrong, shown("b", 1, "open")]);
  assert.deepEqual(describeRound(r, withBerg, "de"), {
    cards: "der Berg (new, picture, right first time) | a (earlier, Italian, 3 tries) | b (new, Italian, not answered)",
    rightFirstTry: "1 of 3",
  });
  assert.equal(describeRound(r, withBerg, "en").cards.split(" | ")[0], "the mountain (new, picture, right first time)");
  const oneWrong = round([shown("a", 0, "missed")]);
  assert.deepEqual(describeRound(oneWrong, deck, "de"), { cards: "a (new, Italian, 2 tries)", rightFirstTry: "0 of 1" });
});

test("newOrEarlier: a word hard again at this stop names the stop it came back from, not this one", () => {
  // "a" had its card at stop 1 and is hard again at stop 3 (stop 2 had other words).
  const r1 = round([shown("a", 0, "right")]);
  const r2 = round([shown("b", 1, "right")]);
  const r3 = chooseRound({ deck, candidates: [cand("c", 2), cand("d", 2), cand("a", 2)], earlier: [r1, r2], now, random: () => 0 })!;
  const a = r3.cards.find((c) => c.entryId === "a")!;
  assert.equal(a.stop, 2); // its card shows the sentence from stop 3...
  assert.equal(newOrEarlier(a, 2, [r1, r2]), "Earlier (stop 1)"); // ...but it came back from stop 1
  // Hard again at stop 4 too: it came back from stop 3, the last stop where it came up.
  const a4 = { ...shown("a", 3, "open"), isNew: false };
  assert.equal(newOrEarlier(a4, 3, [r1, r2, answered(r3)]), "Earlier (stop 3)");
  // A word that waited at stop 1 and is hard again at stop 2: it came back from stop 1.
  const w1 = round([shown("e", 0, "right")], [cand("f", 0)]);
  const w2 = chooseRound({ deck, candidates: [cand("a", 1), cand("b", 1), cand("f", 1)], earlier: [w1], now, random: () => 0 })!;
  assert.equal(newOrEarlier(w2.cards[2], 1, [w1]), "Earlier (stop 1)");
});

test("newOrEarlier: new; an earlier word names the stop on its card; with no earlier stop to name, just Earlier", () => {
  const r1 = round([shown("a", 0, "missed")]);
  const r2 = chooseRound({ deck, candidates: [cand("b", 1)], earlier: [r1], now, random: () => 0 })!;
  assert.deepEqual(r2.cards.map((c) => newOrEarlier(c, 1, [r1])), ["New", "Earlier (stop 1)"]);
  assert.equal(newOrEarlier(r2.cards[1], 1, []), "Earlier (stop 1)"); // the stop saved on its card, whatever the earlier rounds say
  assert.equal(newOrEarlier({ ...shown("a", 2, "open"), isNew: false }, 2, []), "Earlier"); // hard again here, not found before
});

test("describeRound: no round, or a card no longer in the deck", () => {
  assert.deepEqual(describeRound(undefined, deck, "de"), { cards: "", rightFirstTry: "" });
  const gone = round([{ ...shown("gone", 0, "right"), word: "Gone" }]);
  assert.deepEqual(describeRound(gone, deck, "de"), { cards: "Gone (new, right first time)", rightFirstTry: "1 of 1" });
  assert.deepEqual(describeRound(gone, undefined, "de"), { cards: "Gone (new, right first time)", rightFirstTry: "1 of 1" });
  const noGerman: CardDeck = { ...deck, entries: [{ ...italian("there"), display: { de: "", en: "there" } }] };
  const there = round([{ ...shown("there", 0, "right"), word: "There" }]);
  assert.equal(describeRound(there, noGerman, "de").cards, "There (new, Italian, right first time)");
});
