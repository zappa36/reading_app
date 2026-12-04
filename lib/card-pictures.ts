// Every picture a word card can show: its id, and what it shows in English.
// The drawings themselves are React components in app/card-pictures/.
// Never remove or rename an id once pushed: saved rounds of cards refer to them.

export const PICTURES = {
  berg: "a snowy mountain",
  hund: "a dog",
  fluss: "a winding river",
  eichhoernchen: "a squirrel holding a nut",
  fisch: "a yellow fish",
  schnecke: "a snail on a leaf",
  singen: "the little owl singing in the sun",
  schlafen: "the little owl asleep in its nest at night",
  zittern: "the little owl shivering in the snow",
} as const satisfies Record<string, string>;

export type PictureId = keyof typeof PICTURES;

export function isPictureId(id: string): id is PictureId {
  return Object.hasOwn(PICTURES, id);
}
