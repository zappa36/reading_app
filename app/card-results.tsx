// The word cards of one stop, for the grown-ups' results ("What to work on"):
// each card's word, whether it was new or came back from an earlier stop,
// pictures or Italian words, and how it went.

import type { ReactElement } from "react";
import type { Language } from "@/lib/sentences";
import { cardResult, cardWord, newOrEarlier, rightFirstTry, type CardRound } from "@/lib/word-card-round";
import { entryById, type CardDeck } from "@/lib/word-cards";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function CardResults({
  round,
  stop,
  earlier,
  deck,
  language,
}: {
  round: CardRound;
  stop: number; // the stop of this round, counted from 0
  earlier: CardRound[]; // the rounds of the stops before it, to tell where a word came back from
  deck: CardDeck | undefined;
  language: Language;
}): ReactElement {
  const right = round.cards.filter(rightFirstTry).length;
  return (
    <section className="card card-results">
      <h3>Word cards</h3>
      <p>
        {right} of {round.cards.length} {round.cards.length === 1 ? "card" : "cards"} right first time.
        {round.skipped && " The cards were skipped by a grown-up."}
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Word</th>
              <th>New or earlier</th>
              <th>Picture or Italian</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {round.cards.map((card, i) => {
              const entry = deck && entryById(deck, card.entryId);
              return (
                <tr key={i}>
                  <td lang={language}>
                    <b>{cardWord(card, deck, language)}</b>
                  </td>
                  <td>{newOrEarlier(card, stop, earlier)}</td>
                  <td>{entry ? (entry.kind === "picture" ? "Picture" : "Italian") : "–"}</td>
                  <td>{capital(cardResult(card))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Right first time = she tapped the right picture or Italian word without a wrong tap first. Words she missed come
        back at later stops until she gets them right first time.
      </p>
    </section>
  );
}
