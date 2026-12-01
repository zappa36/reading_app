"use client";

import type { ReactNode } from "react";
import type { Language } from "@/lib/sentences";
import { RecordBar, Stars } from "./ui";
import type { useReadingRecorder } from "./use-reading-recorder";

/** The story card with the passage and the big Record / Stop button. */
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
}) {
  const { phase } = recorder;
  return (
    <>
      <section className={`story-card${phase === "recording" ? " recording" : ""}`}>
        {picture}
        <div className="passage" lang={lang}>
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <RecordBar
          phase={phase}
          level={recorder.level}
          elapsed={recorder.elapsed}
          lang={lang}
          onStart={() => recorder.start(text)}
          onStop={() => recorder.stop(text)}
          error={recorder.error}
        >
          {read && phase === "idle" ? (
            <button className="record" onClick={onNext} lang={lang}>
              {nextLabel}
            </button>
          ) : undefined}
        </RecordBar>
      </section>
      {read && phase === "idle" && (
        <p className="center-text small" lang="en">
          <button className="link" onClick={onRedo}>
            Record the reading again
          </button>
        </p>
      )}
    </>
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
