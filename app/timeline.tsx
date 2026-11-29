import type { CSSProperties, ReactNode } from "react";
import { describeHardWord, type Fluency, type HardWord } from "@/lib/compare";
import { SETTINGS } from "@/lib/sentences";

function fmt(n: number): string {
  return n.toFixed(1);
}

/** One block per word, as wide as the time it took; pauses as dotted gaps; hard words orange. */
export function Timeline({
  fluency,
  hardWords,
  lang,
  range,
}: {
  fluency: Fluency;
  hardWords: HardWord[] | null;
  lang: string;
  range?: { start: number; end: number }; // draw only these words (e.g. one paragraph)
}) {
  const hardAt = new Map((hardWords ?? []).map((h) => [h.index, h]));
  const start = range?.start ?? 0;
  const words = fluency.timeline.slice(start, range?.end ?? fluency.timeline.length);
  const items: ReactNode[] = [];
  words.forEach((w, n) => {
    const i = start + n;
    if (w.gapBefore !== null && w.gapBefore >= 0.15) {
      const long = w.gapBefore > SETTINGS.pauseSeconds;
      items.push(
        <div
          key={`g${i}`}
          className={`gap${long ? " long" : ""}`}
          style={{ "--s": w.gapBefore } as CSSProperties}
          title={`pause ${fmt(w.gapBefore)} s`}
        >
          {long && <span>{fmt(w.gapBefore)} s</span>}
        </div>,
      );
    }
    const found = w.start !== null && w.end !== null;
    const seconds = found ? w.end! - w.start! : 0;
    const hard = hardAt.get(i);
    const reasons = hard
      ? [
          hard.slowSeconds !== null && "slow",
          hard.pauseBeforeSeconds !== null && "pause",
          hard.notRecognised && "unclear",
        ].filter(Boolean)
      : [];
    items.push(
      <div
        key={`w${i}`}
        className={`blk${hard ? " hard" : ""}${found ? "" : " missing"}`}
        // --s = seconds: how much the block stretches (wide screens), or its width (phones).
        style={{ "--s": seconds } as CSSProperties}
        title={
          (found ? `${w.word}: ${fmt(seconds)} s, ${w.syllables} syllable(s)` : `${w.word}: not found`) +
          (hard ? ` — possible hard word: ${describeHardWord(hard)}` : "")
        }
      >
        <b>{w.word}</b>
        <span>{[found ? `${fmt(seconds)} s` : "?", ...reasons].join(" · ")}</span>
      </div>,
    );
  });
  return (
    <div className="timeline" lang={lang}>
      {items}
    </div>
  );
}

export function TimelineLegend() {
  return (
    <p className="muted small">
      Each block is one word, as wide as the time it took. Dotted line = pause.{" "}
      <span className="key hard">Orange</span> = possible hard word: <i>slow</i> = much slower than the
      reader&apos;s other words, <i>pause</i> = stopped before it (pauses at the end of a sentence
      don&apos;t count), <i>unclear</i> = not recognised by Scribe without hints.
    </p>
  );
}
