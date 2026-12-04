// The word card pictures: one drawing per picture id of lib/card-pictures.ts,
// drawn in code in the story map's style. A card is only shown to the child
// once all three of its pictures are drawn; until then the cards page shows a
// placeholder with what the picture will show.

import type { ReactElement } from "react";
import { PICTURES, type PictureId } from "@/lib/card-pictures";
import type { CardEntry } from "@/lib/word-cards";
import { SAMPLES } from "./samples";
import { STOPS_1_2 } from "./stops-1-2";
import { STOPS_3_5 } from "./stops-3-5";

/** The inside of a 200×200 picture. */
export type Drawing = () => ReactElement;

export const DRAWINGS: Partial<Record<PictureId, Drawing>> = { ...SAMPLES, ...STOPS_1_2, ...STOPS_3_5 };

export function isDrawn(id: PictureId): boolean {
  return DRAWINGS[id] !== undefined;
}

/** Italian cards always; picture cards once all three pictures are drawn. */
export function canShowEntry(e: CardEntry): boolean {
  return e.kind === "italian" || [e.picture, ...e.others].every(isDrawn);
}

/** The description cut into short lines, for the placeholder. */
function lines(text: string, width = 20): string[] {
  const out: string[] = [];
  for (const word of text.split(" ")) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= width) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out;
}

function Placeholder({ id }: { id: PictureId }) {
  const text = lines(PICTURES[id]);
  return (
    <g>
      <rect width="200" height="200" fill="#EEF1F6" />
      <rect x="6" y="6" width="188" height="188" rx="10" fill="none" stroke="#C5CCD9" strokeWidth="3" strokeDasharray="8 6" />
      <text x="100" y={100 - (text.length - 1) * 11} textAnchor="middle" fontSize="17" fill="#6B7287" fontFamily="sans-serif">
        {text.map((l, i) => (
          <tspan key={i} x="100" dy={i === 0 ? 0 : 22}>
            {l}
          </tspan>
        ))}
      </text>
    </g>
  );
}

export function CardPicture({ id, size }: { id: PictureId; size?: number }) {
  const drawing = DRAWINGS[id];
  return (
    <svg className="card-picture" viewBox="0 0 200 200" width={size} height={size} aria-hidden="true">
      {drawing ? drawing() : <Placeholder id={id} />}
    </svg>
  );
}
