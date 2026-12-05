// Choosing a stop's round of word cards, and keeping track of the taps. A round
// is chosen once, when the questions end, and saved with the stop; words come
// back at later stops from what the earlier rounds saved. Pure functions, tested
// with plain Node. The rules are in docs/superpowers/specs/2026-12-03-word-cards-design.md.

import { normalizeWord, sentenceRanges, splitSentences, type HardWord } from "./compare.ts";
import type { Review } from "./review.ts";
import type { Language } from "./sentences.ts";
import { isAskableWord } from "./voice-questions.ts";
import { choicesOf, entryAt, entryById, rightChoice, type CardDeck, type CardEntry } from "./word-cards.ts";

export const CARDS_PER_ROUND = 3;
/** New words in a round when an earlier word is due. */
export const NEW_WHEN_EARLIER_DUE = 2;

/** A word to make a card of: `word` is the form she read, `sentence` the one where it was hard. */
export type Candidate = { entryId: string; word: string; sentence: string; stop: number };

export type CardShown = Candidate & {
  isNew: boolean;
  right: string; // the right choice
  choices: string[]; // the 3 choices, in screen order
  wrongTaps: string[]; // wrong choices tapped, each once, in order
  answeredAt: string | null;
};

export type CardRound = { chosenAt: string; cards: CardShown[]; waiting: Candidate[]; skipped?: boolean };

/** The words to turn into cards, most important first: the review's words, else the hard words in story order. */
export function practiceOrder(review: Review | null, hardWords: HardWord[]): string[] {
  if (review) return review.words.map((w) => w.word);
  return [...hardWords].sort((a, b) => a.index - b.index).map((h) => h.word);
}

/** The word without the punctuation around it ("„Mama!“" → "Mama"). */
function bare(word: string): string {
  return word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

/** This stop's words that have a card, most important first, one per entry. */
export function cardCandidates(opts: {
  deck: CardDeck;
  language: Language;
  stop: number;
  text: string;
  ordered: string[];
  hardWords: HardWord[];
  names: string[];
  canShow?: (e: CardEntry) => boolean; // false: leave the word out (its pictures aren't drawn yet)
}): Candidate[] {
  const { deck, language, stop, text } = opts;
  const names = new Set(opts.names.map(normalizeWord));
  // The story's sentences, with a speech tag split off after a quote („Komm mit!“, ruft sie.) joined to the one before it.
  const ranges = sentenceRanges(text);
  const sentences: { text: string; start: number; end: number }[] = [];
  splitSentences(text).forEach((s, i) => {
    const prev = sentences.at(-1);
    if (prev && /^[,;:]/.test(s)) Object.assign(prev, { text: prev.text + s, end: ranges[i].end });
    else sentences.push({ text: s, ...ranges[i] });
  });
  const sentenceOf = (form: string): string => {
    const h = opts.hardWords.find((w) => normalizeWord(w.word) === form);
    const found = h && sentences.find((r) => h.index >= r.start && h.index < r.end);
    if (found) return found.text;
    return sentences.find((s) => s.text.split(/\s+/).some((w) => normalizeWord(w) === form))?.text ?? "";
  };
  const out: Candidate[] = [];
  for (const word of opts.ordered) {
    const form = normalizeWord(word);
    if (!form || names.has(form) || !isAskableWord(word)) continue;
    const entry = entryAt(deck, language, stop, word);
    if (!entry || out.some((c) => c.entryId === entry.id) || (opts.canShow && !opts.canShow(entry))) continue;
    out.push({ entryId: entry.id, word: bare(word), sentence: sentenceOf(form), stop });
  }
  return out;
}

export function rightFirstTry(card: CardShown): boolean {
  return card.answeredAt !== null && card.wrongTaps.length === 0;
}

const candidateOf = (c: Candidate): Candidate => ({ entryId: c.entryId, word: c.word, sentence: c.sentence, stop: c.stop });

/**
 * Earlier words due to come back, most urgent first (missed oldest first, then waiting, then right once).
 * A word that already had an answer and came up again from a later stop without one (hard again, but it
 * didn't fit or its card was skipped) counts as missed.
 */
export function dueWords(earlier: CardRound[]): Candidate[] {
  type Seen = {
    latest: Candidate; // where it last came up
    answers: { right: boolean; at: number; stop: number }[]; // answered showings, in order (at = index of the round)
    hardAgainAt: number | null; // the round where it was hard again after its last answer, without being answered
    firstSeen: number;
  };
  const seen = new Map<string, Seen>();
  const note = (c: Candidate, at: number, answer?: boolean) => {
    const s = seen.get(c.entryId) ?? { latest: candidateOf(c), answers: [], hardAgainAt: null, firstSeen: at };
    s.latest = candidateOf(c);
    const last = s.answers.at(-1);
    if (answer !== undefined) {
      s.answers.push({ right: answer, at, stop: c.stop });
      s.hardAgainAt = null;
    } else if (last && c.stop > last.stop && s.hardAgainAt === null) s.hardAgainAt = at;
    seen.set(c.entryId, s);
  };
  earlier.forEach((round, at) => {
    for (const card of round.cards) note(card, at, card.answeredAt === null ? undefined : rightFirstTry(card));
    for (const w of round.waiting) note(w, at);
  });

  const missed: [Seen, number][] = [];
  const waiting: [Seen, number][] = [];
  const rightOnce: [Seen, number][] = [];
  for (const s of seen.values()) {
    const last = s.answers.at(-1);
    if (!last) waiting.push([s, s.firstSeen]);
    else if (!last.right) missed.push([s, last.at]);
    else if (s.hardAgainAt !== null) missed.push([s, s.hardAgainAt]);
    else if (s.answers.length === 1) rightOnce.push([s, last.at]);
  }
  const oldestFirst = (list: [Seen, number][]) => list.sort((a, b) => a[1] - b[1]).map(([s]) => s.latest);
  return [...oldestFirst(missed), ...oldestFirst(waiting), ...oldestFirst(rightOnce)];
}

/** Fisher–Yates, from the last element. */
function shuffled<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The round for a stop, or null when there is nothing to show. */
export function chooseRound(opts: {
  deck: CardDeck;
  candidates: Candidate[];
  earlier: CardRound[]; // earlier stops' rounds, in stop order
  now: Date;
  random: () => number;
}): CardRound | null {
  const { deck, earlier, random } = opts;
  const inDeck = opts.candidates.filter((c) => entryById(deck, c.entryId));
  const answeredBefore = new Set(earlier.flatMap((r) => r.cards.filter((c) => c.answeredAt !== null).map((c) => c.entryId)));
  const hardAgain = inDeck.filter((c) => answeredBefore.has(c.entryId));
  const fresh = inDeck.filter((c) => !answeredBefore.has(c.entryId));
  const hardAgainIds = new Set(hardAgain.map((c) => c.entryId));
  const freshById = new Map(fresh.map((c) => [c.entryId, c]));
  // A word waiting from an earlier stop that is hard again here keeps its place among the earlier words,
  // with this stop's sentence, unless it is picked as a new word.
  const due = [
    ...hardAgain,
    ...dueWords(earlier)
      .filter((c) => !hardAgainIds.has(c.entryId) && entryById(deck, c.entryId))
      .map((c) => freshById.get(c.entryId) ?? c),
  ];
  const ids = (cs: Candidate[]) => new Set(cs.map((c) => c.entryId));
  const firstNew = ids(fresh.slice(0, NEW_WHEN_EARLIER_DUE));
  const earlierDue = due.some((c) => !firstNew.has(c.entryId));
  const newWords = fresh.slice(0, earlierDue ? NEW_WHEN_EARLIER_DUE : CARDS_PER_ROUND);
  const newIds = ids(newWords);
  const earlierWords = due.filter((c) => !newIds.has(c.entryId)).slice(0, CARDS_PER_ROUND - newWords.length);
  const picked = [...newWords.map((c) => [c, true] as const), ...earlierWords.map((c) => [c, false] as const)];
  if (picked.length === 0) return null;

  const cards = picked.map(([c, isNew]): CardShown => {
    const entry = entryById(deck, c.entryId)!;
    return { ...candidateOf(c), isNew, right: rightChoice(entry), choices: shuffled(choicesOf(entry), random), wrongTaps: [], answeredAt: null };
  });
  // This stop's words that didn't fit wait for a later stop (earlier words that didn't fit are still due anyway).
  const pickedIds = ids(picked.map(([c]) => c));
  const waiting = [...fresh, ...hardAgain].filter((c) => !pickedIds.has(c.entryId)).map(candidateOf);
  return { chosenAt: opts.now.toISOString(), cards, waiting };
}

/** A tap on one of a card's choices. Taps after the right one, and taps on no choice, change nothing. */
export function withCardTap(round: CardRound, cardIndex: number, choice: string, now: Date): CardRound {
  const card = round.cards[cardIndex];
  if (!card || card.answeredAt !== null || !card.choices.includes(choice)) return round;
  const next: CardShown =
    choice === card.right
      ? { ...card, answeredAt: now.toISOString() }
      : card.wrongTaps.includes(choice)
        ? card
        : { ...card, wrongTaps: [...card.wrongTaps, choice] };
  if (next === card) return round;
  return { ...round, cards: round.cards.map((c, i) => (i === cardIndex ? next : c)) };
}

/** Every card answered. */
export function roundFinished(round: CardRound): boolean {
  return round.cards.every((c) => c.answeredAt !== null);
}

/** The first card not answered yet, else the last card. */
export function firstOpenCard(round: CardRound): number {
  const i = round.cards.findIndex((c) => c.answeredAt === null);
  return i >= 0 ? i : round.cards.length - 1;
}

/** How a card went, for the grown-ups: "right first time", "3 tries" or "not answered". */
export function cardResult(card: CardShown): string {
  if (card.answeredAt === null) return "not answered";
  return card.wrongTaps.length === 0 ? "right first time" : `${card.wrongTaps.length + 1} tries`;
}

/**
 * For the grown-ups' results: "New", or "Earlier (stop 2)" with the stop the word came back from, where it was
 * last hard before this stop (`stop`, counted from 0). That is the stop saved on its card, unless the word was hard
 * again at this stop: then its card has this stop's sentence and number, and the earlier rounds tell where it last
 * came up. With no earlier stop to name, just "Earlier".
 */
export function newOrEarlier(card: CardShown, stop: number, earlier: CardRound[]): string {
  if (card.isNew) return "New";
  const from =
    card.stop < stop
      ? card.stop
      : earlier
          .flatMap((r) => [...r.cards, ...r.waiting])
          .filter((c) => c.entryId === card.entryId)
          .at(-1)?.stop;
  return from === undefined ? "Earlier" : `Earlier (stop ${from + 1})`;
}

/** The word as the card showed it: the entry's word in the child's language, else the form she read. */
export function cardWord(card: CardShown, deck: CardDeck | undefined, language: Language): string {
  return (deck && entryById(deck, card.entryId)?.display[language]) || card.word;
}

/** For the CSV: "der Berg (new, picture, right first time) | plötzlich (earlier, Italian, 3 tries)" and "1 of 2". */
export function describeRound(
  round: CardRound | undefined,
  deck: CardDeck | undefined,
  language: Language,
): { cards: string; rightFirstTry: string } {
  if (!round) return { cards: "", rightFirstTry: "" };
  const cards = round.cards.map((card) => {
    const entry = deck && entryById(deck, card.entryId);
    const kind = entry ? (entry.kind === "picture" ? "picture" : "Italian") : null;
    const about = [card.isNew ? "new" : "earlier", kind, cardResult(card)].filter(Boolean).join(", ");
    return `${cardWord(card, deck, language)} (${about})`;
  });
  const right = round.cards.filter(rightFirstTry).length;
  return { cards: cards.join(" | "), rightFirstTry: `${right} of ${round.cards.length}` };
}
