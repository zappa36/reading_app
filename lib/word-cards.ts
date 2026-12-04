// The word cards of a story journey: one entry per word of the story (whatever
// form it takes), with the word to show and say, and its three choices — a
// picture and two other pictures, or (for words that can't be drawn) the Italian
// word and two other Italian words. Pure data and lookups, tested with plain Node.
// The readable copy for grown-ups is content/journeys/flocke-cards.md.
// Never remove or rename an entry id once pushed: saved rounds refer to them.

import { normalizeWord } from "./compare.ts";
import type { PictureId } from "./card-pictures.ts";
import type { Bilingual, Journey } from "./journeys.ts";
import type { Language } from "./sentences.ts";

export type CardEntry = {
  /** Lowercase ASCII (ä→ae, ö→oe, ü→ue, ß→ss), unique; also the sound file's name. */
  id: string;
  /** Shown on the card and spoken; "" for a language with no forms. */
  display: Bilingual;
  /** The Italian translation (the right answer of an Italian card). */
  italian: string;
  /** The story's forms of the word, as normalizeWord() gives them. */
  forms: { de: string[]; en: string[] };
  /** 0-based stops where these forms mean this entry (only for words with two meanings). */
  stops?: number[];
} & (
  | { kind: "picture"; picture: PictureId; others: [PictureId, PictureId] }
  | { kind: "italian"; others: [string, string] }
);

export type CardDeck = { journeyId: string; version: string; entries: CardEntry[] };

export const FLOCKE_CARDS: CardDeck = {
  journeyId: "flocke",
  version: "1",
  entries: [
    {
      id: "zittern",
      display: { de: "zittert", en: "shivering" },
      italian: "trema",
      forms: { de: ["zittert"], en: ["shivering"] },
      kind: "picture",
      picture: "zittern",
      others: ["singen", "schlafen"],
    },
    {
      id: "eichhoernchen",
      display: { de: "das Eichhörnchen", en: "the squirrel" },
      italian: "lo scoiattolo",
      forms: { de: ["eichhörnchen"], en: ["squirrel"] },
      kind: "picture",
      picture: "eichhoernchen",
      others: ["fisch", "schnecke"],
    },
    {
      id: "berg",
      display: { de: "der Berg", en: "the mountain" },
      italian: "la montagna",
      forms: { de: ["berg"], en: ["mountain"] },
      kind: "picture",
      picture: "berg",
      others: ["hund", "fluss"],
    },
  ],
};

const DECKS: CardDeck[] = [FLOCKE_CARDS];

export function deckFor(journeyId: string, version: string): CardDeck | undefined {
  return DECKS.find((d) => d.journeyId === journeyId && d.version === version);
}

export function entryById(deck: CardDeck, id: string): CardEntry | undefined {
  return deck.entries.find((e) => e.id === id);
}

/** The one entry for a story word at this stop; undefined when none, or more than one, fits. */
export function entryAt(deck: CardDeck, language: Language, stop: number, word: string): CardEntry | undefined {
  const form = normalizeWord(word);
  if (!form) return undefined;
  const fits = deck.entries.filter((e) => e.forms[language].includes(form) && (!e.stops || e.stops.includes(stop)));
  return fits.length === 1 ? fits[0] : undefined;
}

/** The right choice: the picture id, or the Italian word. */
export function rightChoice(e: CardEntry): string {
  return e.kind === "picture" ? e.picture : e.italian;
}

/** The three choices, the right one first. */
export function choicesOf(e: CardEntry): [string, string, string] {
  return [rightChoice(e), e.others[0], e.others[1]];
}

/** Index = stop: the entries first met there (in the German text, else the English), each listed once. */
export function entriesByFirstStop(deck: CardDeck, journey: Journey): CardEntry[][] {
  const firstStop = (e: CardEntry): number => {
    const language: Language = e.forms.de.length > 0 ? "de" : "en";
    return journey.stops.findIndex(
      (s, stop) =>
        (!e.stops || e.stops.includes(stop)) &&
        s.text[language].split(/\s+/).some((w) => e.forms[language].includes(normalizeWord(w))),
    );
  };
  const byStop: CardEntry[][] = journey.stops.map(() => []);
  for (const e of deck.entries) {
    const stop = firstStop(e);
    if (stop >= 0) byStop[stop].push(e);
  }
  return byStop;
}
