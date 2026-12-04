// Every picture a word card can show: its id, and what it shows in English.
// The drawings themselves are React components in app/card-pictures/.
// Never remove or rename an id once pushed: saved rounds of cards refer to them.

export const PICTURES = {
  // The approved samples
  berg: "a snowy mountain",
  hund: "a dog",
  fluss: "a winding river",
  eichhoernchen: "a squirrel holding a nut",
  fisch: "a yellow fish",
  schnecke: "a snail on a leaf",
  singen: "the little owl singing in the sun",
  schlafen: "the little owl asleep in its nest at night",
  zittern: "the little owl shivering in the snow",

  // Stop 1: the meadow
  nacht: "a dark night sky with a big moon",
  gross: "a very big elephant",
  sturm: "a storm: dark clouds, rain and a bending tree",
  sonne: "a bright sun in a blue sky",
  klein: "a tiny mouse",
  weiss: "a white sheep on green grass",
  einhorn: "Flocke, the little white unicorn",
  laufen: "Flocke running fast",
  blumenwiese: "a meadow full of colourful flowers",
  ast: "a few bare branches",
  blaetter: "green leaves",
  hoeren: "Flocke listening, ears up, with sound waves coming",
  piepen: "the little owl cheeping, little sound marks at its beak",
  blume: "a few flowers",
  eule: "the little owl",
  nass: "the little owl dripping wet",
  nest: "an empty nest",
  fallen: "the little owl tumbling down out of its nest",
  fliegen: "the little owl flying, wings spread",
  sitzen: "the little owl sitting among the flowers",
  alt: "an old grandfather owl with glasses and a walking stick",
  baum: "a big tree",
  weit: "a long path going far away, to a tiny tree at the horizon",
  schneeberg: "the Schneeberg: a big snowy mountain with the old tree beyond it",
  angst: "Flocke frozen with fear on the wobbly bridge",
  hause: "a cosy little house with a warm, lit window",
  ruecken: "the little owl sitting on Flocke's back",
  wiese: "a green meadow (grass, no flowers)",
  dunkel: "a dark cave where only two eyes can be seen",
  wald: "a forest of tall trees",

  // Stop 2: the forest
  hoch: "the little owl on top of a very tall tower of rocks",
  weg: "a little winding path through the grass",
  springen: "the squirrel jumping down from a branch",
  mama: "Mama Eule, the big owl",
  hallo: "the squirrel waving hello",
  rufen: "the little owl calling out loud, wings around its beak",
  huepfen: "the squirrel hopping from tree to tree",
  gehen: "Flocke walking, step by step",
  laut: "a big drum going BOOM, with big sound lines",

  // Stop 3: the waterfall
  wasserfall: "a waterfall falling from high rocks",
  wasser: "a glass of water",
  felsen: "big grey rocks",
  spritzen: "water splashing up in big drops",
  glitzern: "water sparkling in the sun, with little sparkles",
  schauen: "the little owl looking closely with big round eyes",
  geheim: "a hidden door, half covered by leaves",
  treppe: "a staircase made of stone",
  stein: "a grey stone",
  langsam: "a tortoise walking slowly",
  glatt: "Flocke slipping on a wet, shiny stone",
  festhalten: "the little owl holding on tight to Flocke's mane",
  maehne: "Flocke's flowing mane",
  schuetteln: "Flocke shaking off water drops",
  tropfen: "three big water drops",
  lachen: "the little owl laughing",
  haengen: "a lamp hanging from a rope",
  lang: "a very long snake",
  bruecke: "a rope bridge over a river",

  // Stop 4: the rope bridge
  holz: "a pile of wooden logs",
  dick: "a thick rope next to a thin string",
  seil: "a coil of rope",
  wild: "a wild river with big foaming waves",
  schritt: "a row of hoofprints on the ground",
  wackeln: "the rope bridge wobbling, with wobble lines",
  stehen: "Flocke standing still",
  lied: "music notes floating in the air",
  schaukeln: "a swing swinging back and forth",
  loch: "a dark round hole at the foot of a mountain",

  // Stop 5: the cave
  hoehle: "the dark opening of a cave",
  stolpern: "Flocke tripping over a stone",
  leuchten: "a glow-worm glowing brightly in the dark",
  gelb: "a yellow lemon",
  licht: "a small yellow light glowing",
  zehn: "ten glowing dots, with the number 10",
  hundert: "lots and lots of tiny glowing dots, with the number 100",
  gluehwuermchen: "the glow-worms",
  lampe: "two glowing lamps",
  schoen: "a beautiful rainbow over a meadow",
  hell: "a bright window with sunlight pouring in",
  kalt: "an icicle hanging from a frosty branch",
  wind: "wind lines blowing leaves through the air",
  schnee: "snow falling on snowy ground",

  // Stop 6: the snowy mountain
  tief: "Flocke's legs sinking deep into the snow",
  kuscheln: "the little owl snuggled deep into Flocke's warm mane",
  warm: "a steaming cup of hot cocoa",
  riesig: "a giant tree towering over the little owl",
  fluegel: "the little owl's wings spread wide",
  flattern: "the little owl flapping its wings fast, with motion lines",
  landen: "the little owl landing softly in the snow",
  weich: "a soft, fluffy pillow",
  tal: "a green valley between two mountains",

  // Stop 7: the old tree
  abend: "an orange sunset sky in the evening",
  kind: "a little child waving",
  fest: "a party in the tree: lanterns, a cake with nuts and the friends celebrating",
  nuss: "a pile of nuts",
  tanzen: "the glow-worms dancing in a circle",
  stern: "bright yellow stars",
  essen: "the little owl eating a nut",
  reise: "a little map with a dotted path from a meadow to a big tree",
  muede: "Flocke yawning, with sleepy eyes",
  gluecklich: "Flocke smiling happily, with little hearts",
  freund: "Flocke, the little owl, the squirrel and the glow-worms together, smiling",

  // Other pictures, only for choices
  rot: "a red apple",
  eins: "one single dot, with the number 1",
  drei: "three dots, with the number 3",
} as const satisfies Record<string, string>;

export type PictureId = keyof typeof PICTURES;

export function isPictureId(id: string): id is PictureId {
  return Object.hasOwn(PICTURES, id);
}
