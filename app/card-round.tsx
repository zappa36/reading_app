"use client";

// The word cards after the voice buddy: one card at a time, the word written at the
// top and three pictures (or three Italian words) to choose from. A wrong choice
// fades; the right one turns green, the word is spoken, and its story sentence
// appears. The parent saves every tap; this screen only shows the round it gets.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { isPictureId } from "@/lib/card-pictures";
import { normalizeWord } from "@/lib/compare";
import type { Language } from "@/lib/sentences";
import { firstOpenCard, type CardRound } from "@/lib/word-card-round";
import { entryById, type CardDeck } from "@/lib/word-cards";
import { CardPicture } from "./card-pictures";

const SAY = {
  de: {
    picture: "Welches Bild passt?",
    italian: "Was heißt das auf Italienisch?",
    again: "Schau noch mal!",
    right: "Super!",
    next: "Weiter",
    hear: "Wort anhören",
    pictureN: (n: number) => `Bild ${n}`,
  },
  en: {
    picture: "Which picture fits?",
    italian: "What is it in Italian?",
    again: "Look again!",
    right: "Great!",
    next: "Next",
    hear: "Hear the word",
    pictureN: (n: number) => `Picture ${n}`,
  },
} as const;

/** Plays a card's word. Browsers only allow it from a tap; if it can't play, the card works without it. */
export function playWordSound(language: Language, entryId: string): void {
  try {
    void new Audio(`/word-sounds/${language}/${entryId}.mp3`).play().catch(() => {});
  } catch {
    // no audio in this browser
  }
}

/** The word, with a leading article in grey ("der Berg"). */
function Word({ text }: { text: string }) {
  const m = /^(der|die|das|the) (.+)$/.exec(text);
  return m ? (
    <>
      <span className="card-article">{m[1]}</span> {m[2]}
    </>
  ) : (
    <>{text}</>
  );
}

/** The story sentence, with the form she read in bold. */
function Sentence({ text, word }: { text: string; word: string }) {
  const form = normalizeWord(word);
  const parts = text.split(/(\s+)/);
  const bold = form ? parts.findIndex((part) => normalizeWord(part) === form) : -1;
  return <p className="card-sentence">{parts.map((part, i) => (i === bold ? <b key={i}>{part}</b> : part))}</p>;
}

/** Smooth scrolling, unless the device is set to reduce motion. */
function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

function Tick() {
  return (
    <span className="card-tick" aria-hidden="true">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5 l5 5 l9 -11" />
      </svg>
    </span>
  );
}

function Speaker() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5 h3.5 L12 5.5 v13 L7.5 14.5 H4 Z" fill="#fff" />
      <path d="M15.5 9 a4 4 0 0 1 0 6 M18.2 6.5 a7.5 7.5 0 0 1 0 11" />
    </svg>
  );
}

export function CardRoundScreen({
  round,
  deck,
  language,
  onTap,
  onFinish,
  footer,
}: {
  round: CardRound;
  deck: CardDeck;
  language: Language;
  onTap: (cardIndex: number, choice: string) => void; // the parent saves it; the screen follows `round`
  onFinish: () => void; // "Weiter" on the last card
  footer?: ReactNode; // the grown-ups' "Skip the cards"
}) {
  const [index, setIndex] = useState(() => firstOpenCard(round));
  const say = SAY[language];
  const card = round.cards[index];
  const answered = !!card && card.answeredAt !== null;
  // On a small screen: after the right tap, scroll down to the sentence and "Weiter" if they are below the
  // screen; on the next card, scroll back up to its top if it starts above the screen.
  const cardRef = useRef<HTMLElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if ((cardRef.current?.getBoundingClientRect().top ?? 0) < 0) cardRef.current?.scrollIntoView({ block: "start", behavior: scrollBehavior() });
  }, [index]);
  useEffect(() => {
    if (answered) nextRef.current?.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
  }, [answered, index]);
  if (!card) return null;
  const entry = entryById(deck, card.entryId);
  const last = index === round.cards.length - 1;

  const tap = (choice: string) => {
    if (answered || card.wrongTaps.includes(choice)) return;
    onTap(index, choice);
    if (choice === card.right) playWordSound(language, card.entryId);
  };
  const next = () => (last ? onFinish() : setIndex(index + 1));

  const choiceClass = (choice: string) =>
    ["card-choice", choice === card.right && answered ? "right" : "", card.wrongTaps.includes(choice) || (answered && choice !== card.right) ? "faded" : ""]
      .filter(Boolean)
      .join(" ");

  return (
    <>
      <section ref={cardRef} className="card card-round" lang={language} aria-labelledby="card-word">
        {round.cards.length > 1 && (
          <ol className="card-dots" aria-hidden="true">
            {round.cards.map((c, i) => (
              <li key={i} className={i === index ? "on" : c.answeredAt ? "done" : undefined} />
            ))}
          </ol>
        )}
        {entry && <p className="card-question">{entry.kind === "picture" ? say.picture : say.italian}</p>}
        <h1 className="card-word" id="card-word">
          <Word text={entry?.display[language] || card.word} />
        </h1>

        {entry?.kind === "picture" && (
          <div className="card-choices">
            {card.choices.map((choice, i) => (
              <button
                key={choice}
                className={choiceClass(choice)}
                aria-label={say.pictureN(i + 1)}
                aria-disabled={answered || card.wrongTaps.includes(choice) || undefined}
                onClick={() => tap(choice)}
              >
                {isPictureId(choice) && <CardPicture id={choice} />}
                {answered && choice === card.right && <Tick />}
              </button>
            ))}
          </div>
        )}
        {entry?.kind === "italian" && (
          // "long": a word like "completamente" gets a slightly smaller font, so it isn't split in the middle.
          <div className={card.choices.some((c) => c.split(/\s+/).some((w) => w.length >= 13)) ? "card-choices italian long" : "card-choices italian"}>
            {card.choices.map((choice) => (
              <button
                key={choice}
                className={choiceClass(choice)}
                lang="it"
                aria-disabled={answered || card.wrongTaps.includes(choice) || undefined}
                onClick={() => tap(choice)}
              >
                {choice}
                {answered && choice === card.right && <Tick />}
              </button>
            ))}
          </div>
        )}

        <div className="card-feedback" aria-live="polite">
          {!entry || answered ? (
            <>
              {entry && (
                <div className="card-super-row">
                  <span className="card-super">{say.right}</span>
                  <button className="card-speaker" aria-label={say.hear} onClick={() => playWordSound(language, card.entryId)}>
                    <Speaker />
                  </button>
                </div>
              )}
              {card.sentence && <Sentence text={card.sentence} word={card.word} />}
              <button ref={nextRef} className="record card-next" onClick={next}>
                {say.next}
              </button>
            </>
          ) : (
            card.wrongTaps.length > 0 && <p className="card-again">{say.again}</p>
          )}
        </div>
      </section>
      {footer}
    </>
  );
}
