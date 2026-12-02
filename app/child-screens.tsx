"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { normalizeWord } from "@/lib/compare";
import type { Language } from "@/lib/sentences";
import { RecordBar, Stars } from "./ui";
import { useLiveProgress } from "./use-live-progress";
import type { useReadingRecorder } from "./use-reading-recorder";

/** The smallest the passage may get to fit the screen; below this the page scrolls instead. */
const MIN_FONT_PX = 17;

/**
 * Fits the whole reading screen (top bar, record bar, passage) on one screen, so the child doesn't have to scroll
 * while reading: the passage gets the largest font size (up to its normal size in globals.css, down to
 * MIN_FONT_PX) at which the card's bottom fits the window. Refits when the window or the card changes size, but
 * not while recording or checking, so the text never jumps while she reads.
 */
function useFitToScreen(frozen: boolean) {
  const card = useRef<HTMLElement>(null);
  const passage = useRef<HTMLDivElement>(null);
  const frozenRef = useRef(frozen);
  useLayoutEffect(() => {
    frozenRef.current = frozen;
  });
  useLayoutEffect(() => {
    const box = card.current;
    const text = passage.current;
    if (!box || !text) return;
    const fit = () => {
      if (frozenRef.current) return;
      text.style.fontSize = "";
      const max = parseFloat(getComputedStyle(text).fontSize);
      const main = box.parentElement;
      const below = parseFloat(getComputedStyle(box).marginBottom) + (main ? parseFloat(getComputedStyle(main).paddingBottom) : 0);
      const fits = () => box.getBoundingClientRect().bottom + window.scrollY + below <= window.innerHeight;
      if (fits()) return;
      let lo = Math.min(MIN_FONT_PX, max);
      let hi = max;
      text.style.fontSize = `${lo}px`;
      if (!fits()) return; // a very small screen: the smallest size, and the page scrolls
      while (hi - lo > 0.25) {
        const mid = (lo + hi) / 2;
        text.style.fontSize = `${mid}px`;
        if (fits()) lo = mid;
        else hi = mid;
      }
      text.style.fontSize = `${Math.floor(lo * 4) / 4}px`;
    };
    let frame = 0;
    const refit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };
    fit();
    window.addEventListener("resize", refit);
    const observer = new ResizeObserver(refit);
    observer.observe(box);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", refit);
      observer.disconnect();
    };
  }, []);
  return { cardRef: card, passageRef: passage };
}

/**
 * The passage's paragraphs with each word in its own span; the first `readCount` words get the class "read"
 * (coloured) so the child can see where she is. Words are counted as in lib/live-progress (punctuation alone
 * is not a word).
 */
function TrackedParagraphs({ paragraphs, readCount }: { paragraphs: string[]; readCount: number }) {
  let index = 0;
  return paragraphs.map((p, i) => (
    <p key={i}>
      {p.split(/(\s+)/).map((part, j) => {
        if (!part || /^\s+$/.test(part)) return part;
        if (!normalizeWord(part)) return <span key={j}>{part}</span>;
        const read = index++ < readCount;
        return (
          <span key={j} className={read ? "word read" : "word"}>
            {part}
          </span>
        );
      })}
    </p>
  ));
}

/**
 * The story card: the big Record / Stop button on top (with the place picture beside it), then the passage.
 * With `trackWords`, live speech recognition colours each word once it has been read.
 */
export function ReadingCard({
  paragraphs,
  lang,
  picture,
  recorder,
  text,
  read,
  nextLabel,
  onNext,
  onRedo,
  trackWords = false,
}: {
  paragraphs: string[];
  lang: Language;
  picture?: ReactNode;
  recorder: ReturnType<typeof useReadingRecorder>;
  text: string;
  read: boolean;
  nextLabel: string;
  onNext: () => void;
  onRedo: () => void;
  trackWords?: boolean;
}) {
  const { phase } = recorder;
  const readCount = useLiveProgress({ text: paragraphs.join("\n"), lang, active: trackWords && phase === "recording" });
  const { cardRef, passageRef } = useFitToScreen(phase !== "idle");
  const done = read && phase === "idle";
  return (
    <section ref={cardRef} className={`story-card reading-card${phase === "recording" ? " recording" : ""}`}>
      <div className={`reading-top${picture ? " with-picture" : ""}`}>
        {picture}
        <RecordBar
          phase={phase}
          level={recorder.level}
          elapsed={recorder.elapsed}
          lang={lang}
          onStart={() => recorder.start(text)}
          onStop={() => recorder.stop(text)}
          error={recorder.error}
          note={
            done ? (
              <button className="link" onClick={onRedo} lang="en">
                Record the reading again
              </button>
            ) : undefined
          }
        >
          {done ? (
            <button className="record" onClick={onNext} lang={lang}>
              {nextLabel}
            </button>
          ) : undefined}
        </RecordBar>
      </div>
      <div className="passage" lang={lang} ref={passageRef}>
        {trackWords ? (
          <TrackedParagraphs paragraphs={paragraphs} readCount={phase === "idle" && !read ? 0 : readCount} />
        ) : (
          paragraphs.map((p, i) => <p key={i}>{p}</p>)
        )}
      </div>
    </section>
  );
}

/** The stars screen: title, a line, one big button and a note for grown-ups. */
export function DoneCard({
  lang,
  title,
  sub,
  button,
  onButton,
  note,
}: {
  lang: Language;
  title: string;
  sub: string;
  button: string;
  onButton: () => void;
  note?: string;
}) {
  return (
    <section className="card done-card">
      <Stars />
      <h1 lang={lang}>{title}</h1>
      <p className="voice-sub" lang={lang}>
        {sub}
      </p>
      <button className="record" onClick={onButton} lang={lang}>
        {button}
      </button>
      {note && (
        <p className="muted small" lang="en">
          {note}
        </p>
      )}
    </section>
  );
}
