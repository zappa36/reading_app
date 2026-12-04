// The word card pictures: one drawing per picture id of lib/card-pictures.ts,
// drawn in code in the story map's style. DRAWINGS must have every id (the
// build fails otherwise), so every card can come up.

import type { ReactElement } from "react";
import type { PictureId } from "@/lib/card-pictures";
import type { CardEntry } from "@/lib/word-cards";
import { SAMPLES } from "./samples";
import { STOPS_1_2 } from "./stops-1-2";
import { STOPS_3_5 } from "./stops-3-5";
import { STOPS_6_7 } from "./stops-6-7";

/** The inside of a 200×200 picture. */
export type Drawing = () => ReactElement;

export const DRAWINGS: Record<PictureId, Drawing> = { ...SAMPLES, ...STOPS_1_2, ...STOPS_3_5, ...STOPS_6_7 };

export function isDrawn(id: PictureId): boolean {
  return DRAWINGS[id] !== undefined;
}

/** Italian cards always; picture cards once all three pictures are drawn. */
export function canShowEntry(e: CardEntry): boolean {
  return e.kind === "italian" || [e.picture, ...e.others].every(isDrawn);
}

export function CardPicture({ id, size }: { id: PictureId; size?: number }) {
  return (
    <svg className="card-picture" viewBox="0 0 200 200" width={size} height={size} aria-hidden="true">
      {DRAWINGS[id]()}
    </svg>
  );
}
