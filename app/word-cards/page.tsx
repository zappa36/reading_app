import type { Metadata } from "next";
import { PICTURES } from "@/lib/card-pictures";
import { FLOCKE } from "@/lib/journeys";
import { FLOCKE_CARDS, choicesOf, entriesByFirstStop, rightChoice, type CardEntry } from "@/lib/word-cards";
import { CardPicture, isDrawn } from "../card-pictures";
import { PageNav, TopBar } from "../ui";

export const metadata: Metadata = {
  title: "Word cards",
  description: "Every word card of the story map, with its pictures or Italian words.",
};

function Choices({ entry }: { entry: CardEntry }) {
  const right = rightChoice(entry);
  if (entry.kind === "picture") {
    return (
      <ul className="gallery-choices">
        {choicesOf(entry).map((id) => {
          const pic = id as keyof typeof PICTURES;
          return (
            <li key={id} className={id === right ? "right" : undefined}>
              <CardPicture id={pic} size={120} />
              <span className="small">
                {id === right && <b>Right: </b>}
                {PICTURES[pic]}
              </span>
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <ul className="gallery-choices italian">
      {choicesOf(entry).map((word) => (
        <li key={word} className={word === right ? "right" : undefined} lang="it">
          <span className="gallery-italian">{word}</span>
          {word === right && <b className="small">Right</b>}
        </li>
      ))}
    </ul>
  );
}

export default function WordCardsPage() {
  const deck = FLOCKE_CARDS;
  const byStop = entriesByFirstStop(deck, FLOCKE);
  const pictureCards = deck.entries.filter((e) => e.kind === "picture").length;
  const pictureIds = Object.keys(PICTURES) as (keyof typeof PICTURES)[];
  const drawn = pictureIds.filter(isDrawn).length;

  return (
    <>
      <TopBar>
        <PageNav current="map" />
      </TopBar>
      <main className="word-cards-page" lang="en">
        <header className="top">
          <h1>Word cards</h1>
        </header>
        <section className="card">
          <p>
            After the voice buddy at each stop, the child gets up to 3 of these cards with her own hard words, and later
            on words from earlier stops come back. Each card shows the word and three choices; when she taps the right
            one, she hears the word.
          </p>
          <p className="muted small">
            {deck.entries.length} cards: {pictureCards} with pictures, {deck.entries.length - pictureCards} with Italian
            words. {drawn} of the {pictureIds.length} pictures are drawn so far; a card only comes up once all three of
            its pictures are drawn. The same list in words is in <code>content/journeys/flocke-cards.md</code>.
          </p>
        </section>
        {byStop.map((entries, i) => (
          <section key={FLOCKE.stops[i].place} className="card gallery-stop" aria-labelledby={`stop-${i}`}>
            <h2 id={`stop-${i}`}>
              Stop {i + 1} · {FLOCKE.stops[i].name.de}
            </h2>
            <ul className="gallery-cards">
              {entries.map((e) => (
                <li key={e.id} className="gallery-card">
                  <p className="gallery-word">
                    <b lang="de">{e.display.de || "—"}</b> · <span>{e.display.en || "—"}</span> ·{" "}
                    <span lang="it">{e.italian}</span>
                  </p>
                  <Choices entry={e} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
