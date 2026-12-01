// The story journey: one fixed story told in stops, one stop per place on the map.
// The readable copy for the owner and the teacher is content/journeys/flocke.md: keep both the same.
// Once a child has read a version, never edit it: add a new version instead.

import type { Language } from "./sentences.ts";
import type { OverallQuestion } from "./voice-questions.ts";

export type PlaceId = "meadow" | "forest" | "waterfall" | "bridge" | "cave" | "mountain" | "tree";

export type Bilingual = { de: string; en: string };

/** Asked by voice after a stop (or after the whole story); `expected` says what a right answer must contain. */
export type JourneyQuestion = Bilingual & { expected: string };

export type JourneyStop = {
  place: PlaceId;
  name: Bilingual; // the place's name on the map, e.g. "Blumenwiese" / "Flower meadow"
  placeWord: Bilingual; // a word for the place that appears in the text, e.g. "Wiese" / "meadow"
  text: Bilingual; // the passage; "\n\n" between paragraphs
  teaser: Bilingual; // one line for today's bar on the map
  summary: string; // one English sentence: what happens here (for the buddy's "story so far")
  questions: JourneyQuestion[]; // exactly 2: what happened, then why or how
};

export type Journey = {
  id: string; // stays the same across versions
  version: string;
  title: Bilingual;
  names: string[]; // names in the story: never asked about, never hard words
  stops: JourneyStop[];
  finalQuestions: JourneyQuestion[]; // about the whole story, after the last stop
};

export const FLOCKE: Journey = {
  id: "flocke",
  version: "1",
  title: { de: "Flocke und die kleine Eule", en: "Flocke and the Little Owl" },
  names: ["Flocke"],
  stops: [
    {
      place: "meadow",
      name: { de: "Blumenwiese", en: "Flower meadow" },
      placeWord: { de: "Wiese", en: "meadow" },
      text: {
        de: [
          "In der Nacht war ein großer Sturm. Jetzt scheint wieder die Sonne. Flocke, das kleine weiße Einhorn, läuft über die Blumenwiese. Überall liegen Äste und Blätter.",
          "Plötzlich hört Flocke ein leises Piepen. Zwischen den Blumen sitzt eine kleine Eule. Sie ist ganz nass und zittert.",
          "„Ich bin im Sturm aus meinem Nest gefallen“, piept die kleine Eule. „Ich kann noch nicht fliegen. Mein Nest ist im großen alten Baum hinter dem Schneeberg.“",
          "Das ist sehr weit weg. Aber Flocke sagt: „Keine Angst, ich bringe dich nach Hause!“ Flocke nimmt die kleine Eule auf den Rücken, und die beiden laufen los. Am Ende der Wiese beginnt ein großer, dunkler Wald …",
        ].join("\n\n"),
        en: [
          "In the night there was a big storm. Now the sun is shining again. Flocke, the little white unicorn, is running across the flower meadow. There are branches and leaves lying everywhere.",
          "Suddenly Flocke hears a soft cheeping. A little owl is sitting among the flowers. She is all wet and shivering.",
          "“I fell out of my nest in the storm,” cheeps the little owl. “I can’t fly yet. My nest is in the big old tree beyond the snowy mountain.”",
          "That is very far away. But Flocke says: “Don’t be afraid, I’ll take you home!” Flocke takes the little owl on its back, and the two of them set off. At the end of the meadow a big, dark forest begins …",
        ].join("\n\n"),
      },
      teaser: {
        de: "Nach dem Sturm findet Flocke etwas im Gras.",
        en: "After the storm, Flocke finds something in the grass.",
      },
      summary:
        "After a stormy night, Flocke the little white unicorn finds a little owl in the flower meadow who fell out of her nest and can't fly yet, and sets off to carry her home to the big old tree beyond the snowy mountain.",
      questions: [
        {
          de: "Was findet Flocke auf der Wiese?",
          en: "What does Flocke find in the meadow?",
          expected: "A little owl (a baby owl).",
        },
        {
          de: "Warum kann die kleine Eule nicht allein nach Hause?",
          en: "Why can't the little owl get home on her own?",
          expected: "Because she can't fly yet (she fell out of her nest in the storm).",
        },
      ],
    },
    {
      place: "forest",
      name: { de: "Wald", en: "Forest" },
      placeWord: { de: "Wald", en: "forest" },
      text: {
        de: [
          "Im Wald ist es still und ein bisschen dunkel. Die Bäume sind sehr hoch, und überall gibt es kleine Wege. Welcher Weg ist der richtige? Flocke weiß es nicht.",
          "Da springt ein Eichhörnchen von einem Ast. „Hallo! Wohin wollt ihr denn?“, fragt es. „Zum großen alten Baum hinter dem Schneeberg“, sagt die kleine Eule. „Da wohnt meine Mama.“",
          "„Ich kenne den Weg!“, ruft das Eichhörnchen. „Kommt mit!“ Es hüpft von Baum zu Baum, und Flocke läuft hinterher. Bald sind sie an einem Fluss. „Bleibt immer am Fluss, dann findet ihr den Baum“, sagt das Eichhörnchen. „Danke!“, rufen Flocke und die kleine Eule.",
          "Die beiden gehen weiter. Plötzlich hören sie ein lautes Rauschen …",
        ].join("\n\n"),
        en: [
          "In the forest it is quiet and a little dark. The trees are very tall, and there are little paths everywhere. Which path is the right one? Flocke doesn’t know.",
          "Then a squirrel jumps down from a branch. “Hello! Where are you going?” it asks. “To the big old tree beyond the snowy mountain,” says the little owl. “My mama lives there.”",
          "“I know the way!” calls the squirrel. “Come with me!” It hops from tree to tree, and Flocke runs after it. Soon they come to a river. “Always stay by the river, then you’ll find the tree,” says the squirrel. “Thank you!” call Flocke and the little owl.",
          "The two of them walk on. Suddenly they hear a loud rushing sound …",
        ].join("\n\n"),
      },
      teaser: {
        de: "Welcher Weg führt durch den Wald?",
        en: "Which path leads through the forest?",
      },
      summary:
        "In the forest, where there are many paths, a squirrel shows Flocke and the little owl the way to a river and tells them to stay by the river to find the tree.",
      questions: [
        {
          de: "Wer zeigt Flocke und der kleinen Eule den Weg?",
          en: "Who shows Flocke and the little owl the way?",
          expected: "The squirrel.",
        },
        {
          de: "Warum braucht Flocke im Wald Hilfe?",
          en: "Why does Flocke need help in the forest?",
          expected: "Because there are lots of paths and Flocke doesn't know which one is right (doesn't know the way).",
        },
      ],
    },
    {
      place: "waterfall",
      name: { de: "Wasserfall", en: "Waterfall" },
      placeWord: { de: "Wasserfall", en: "waterfall" },
      text: {
        de: [
          "Das Rauschen kommt von einem Wasserfall. Das Wasser fällt von hohen Felsen. Es spritzt und glitzert in der Sonne. Aber wie kommen Flocke und die kleine Eule nach oben? Die Felsen sind viel zu hoch.",
          "Die kleine Eule schaut genau hin. „Da!“, ruft sie. „Hinter dem Wasser ist ein geheimer Weg!“ Und wirklich: Hinter dem Wasserfall geht eine Treppe aus Stein nach oben.",
          "Flocke geht ganz langsam, denn die Steine sind nass und glatt. Die kleine Eule hält sich gut an der Mähne fest.",
          "Endlich sind sie oben. Flocke schüttelt sich, und viele Tropfen fliegen durch die Luft. Die kleine Eule lacht. Weiter vorne hängt eine lange Brücke über dem Fluss …",
        ].join("\n\n"),
        en: [
          "The rushing sound comes from a waterfall. The water falls from high rocks. It splashes and sparkles in the sun. But how will Flocke and the little owl get up to the top? The rocks are much too high.",
          "The little owl looks closely. “There!” she calls. “There’s a secret path behind the water!” And really: behind the waterfall, a staircase made of stone goes up.",
          "Flocke walks very slowly, because the stones are wet and slippery. The little owl holds on tight to the mane.",
          "At last they are at the top. Flocke shakes, and lots of drops fly through the air. The little owl laughs. Further ahead, a long bridge hangs over the river …",
        ].join("\n\n"),
      },
      teaser: {
        de: "Was rauscht da so laut?",
        en: "What is making that loud rushing sound?",
      },
      summary:
        "At the waterfall the rocks are too high, but the little owl spots a secret stone staircase behind the falling water, and Flocke climbs it slowly because the stones are wet and slippery.",
      questions: [
        {
          de: "Was findet die kleine Eule hinter dem Wasserfall?",
          en: "What does the little owl find behind the waterfall?",
          expected: "A (secret) path, or stairs made of stone going up.",
        },
        {
          de: "Warum geht Flocke auf der Treppe ganz langsam?",
          en: "Why does Flocke walk very slowly on the stairs?",
          expected: "Because the stones are wet and slippery.",
        },
      ],
    },
    {
      place: "bridge",
      name: { de: "Hängebrücke", en: "Rope bridge" },
      placeWord: { de: "Brücke", en: "bridge" },
      text: {
        de: [
          "Die Brücke ist aus Holz und dicken Seilen. Sie hängt hoch über dem wilden Fluss.",
          "Flocke macht einen Schritt auf die Brücke. Die Brücke wackelt! Flocke bleibt sofort stehen. „Ich habe Angst“, sagt Flocke leise.",
          "„Ich habe auch ein bisschen Angst“, sagt die kleine Eule. „Aber zusammen schaffen wir das! Schau nicht nach unten, schau nach vorne.“",
          "Dann geht es los, ganz langsam, Schritt für Schritt. Die kleine Eule singt ein fröhliches Lied. Die Brücke schaukelt hin und her, aber Flocke geht immer weiter. Endlich sind sie auf der anderen Seite. „Wir haben es geschafft!“, rufen die beiden.",
          "Jetzt steht der Schneeberg vor ihnen. Unten am Berg sehen sie ein großes, dunkles Loch …",
        ].join("\n\n"),
        en: [
          "The bridge is made of wood and thick ropes. It hangs high above the wild river.",
          "Flocke takes a step onto the bridge. The bridge wobbles! Flocke stops at once. “I’m scared,” says Flocke quietly.",
          "“I’m a little bit scared too,” says the little owl. “But together we can do it! Don’t look down, look ahead.”",
          "Then off they go, very slowly, step by step. The little owl sings a happy song. The bridge swings back and forth, but Flocke keeps on walking. At last they are on the other side. “We did it!” the two of them shout.",
          "Now the snowy mountain is in front of them. At the bottom of the mountain they see a big, dark hole …",
        ].join("\n\n"),
      },
      teaser: {
        de: "Eine lange Brücke hoch über dem Fluss.",
        en: "A long bridge high above the river.",
      },
      summary:
        "On the wobbly rope bridge high above the river Flocke is scared, but the little owl says they can do it together and sings a song, and they cross slowly, step by step.",
      questions: [
        {
          de: "Was passiert, als Flocke auf die Brücke geht?",
          en: "What happens when Flocke steps onto the bridge?",
          expected: "The bridge wobbles (and Flocke stops, scared).",
        },
        {
          de: "Wie hilft die kleine Eule Flocke auf der Brücke?",
          en: "How does the little owl help Flocke on the bridge?",
          expected:
            "One of: she says they can do it together; she says not to look down but ahead; she sings a (happy) song.",
        },
      ],
    },
    {
      place: "cave",
      name: { de: "Höhle", en: "Cave" },
      placeWord: { de: "Höhle", en: "cave" },
      text: {
        de: [
          "Das dunkle Loch ist eine Höhle. Der Weg geht mitten in den Berg hinein. Nach ein paar Schritten ist es ganz dunkel. Flocke sieht nichts mehr und stolpert über einen Stein. „Aua!“",
          "Da leuchtet etwas. Erst ist es nur ein kleines gelbes Licht, dann sind es zehn, dann hundert! Es sind Glühwürmchen. „Habt keine Angst“, sagen sie. „Wir zeigen euch den Weg.“",
          "Die Glühwürmchen fliegen voraus und leuchten wie kleine Lampen. Jetzt sieht Flocke den Weg. Der Weg geht immer weiter nach oben. „Wie schön!“, ruft die kleine Eule.",
          "Am Ende der Höhle wird es wieder hell. „Danke, ihr kleinen Lichter!“, ruft Flocke. Draußen weht ein kalter Wind, und überall liegt Schnee …",
        ].join("\n\n"),
        en: [
          "The dark hole is a cave. The path goes right into the mountain. After a few steps it is completely dark. Flocke can’t see anything any more and trips over a stone. “Ouch!”",
          "Then something shines. At first it is just one little yellow light, then there are ten, then a hundred! They are glow-worms. “Don’t be afraid,” they say. “We’ll show you the way.”",
          "The glow-worms fly ahead and shine like little lamps. Now Flocke can see the path. The path goes further and further up. “How beautiful!” calls the little owl.",
          "At the end of the cave it gets light again. “Thank you, little lights!” calls Flocke. Outside a cold wind is blowing, and there is snow everywhere …",
        ].join("\n\n"),
      },
      teaser: {
        de: "Wie finden sie den Weg im Dunkeln?",
        en: "How will they find the way in the dark?",
      },
      summary:
        "In the dark cave inside the mountain Flocke can't see and trips over a stone, until glow-worms fly ahead and light the way like little lamps.",
      questions: [
        {
          de: "Wer bringt Licht in die dunkle Höhle?",
          en: "Who brings light into the dark cave?",
          expected: "The glow-worms.",
        },
        {
          de: "Warum stolpert Flocke in der Höhle?",
          en: "Why does Flocke trip in the cave?",
          expected: "Because it is (completely) dark and Flocke can't see anything.",
        },
      ],
    },
    {
      place: "mountain",
      name: { de: "Schneeberg", en: "Snowy mountain" },
      placeWord: { de: "Berg", en: "mountain" },
      text: {
        de: [
          "Draußen ist alles weiß. Der Schnee ist tief, und der Wind ist eiskalt. Die kleine Eule zittert. Sie kuschelt sich tief in die warme Mähne.",
          "Flocke läuft langsam den Berg hinauf, Schritt für Schritt. Das ist schwer, aber Flocke gibt nicht auf. Endlich sind sie ganz oben.",
          "Unten im Tal sehen sie einen riesigen alten Baum. „Da ist mein Baum!“, ruft die kleine Eule. Sie freut sich so sehr, dass sie mit den Flügeln flattert. Sie flattert und flattert, und auf einmal fliegt sie ein kleines Stück! Dann landet sie weich im Schnee.",
          "„Ich kann fliegen!“, ruft sie und lacht. Flocke lacht auch. Jetzt geht es nur noch hinunter zum großen alten Baum …",
        ].join("\n\n"),
        en: [
          "Outside everything is white. The snow is deep, and the wind is icy cold. The little owl shivers. She snuggles deep into the warm mane.",
          "Flocke walks slowly up the mountain, step by step. It is hard, but Flocke doesn’t give up. At last they are right at the top.",
          "Down in the valley they see a huge old tree. “There’s my tree!” calls the little owl. She is so happy that she flaps her wings. She flaps and flaps, and all at once she flies a little way! Then she lands softly in the snow.",
          "“I can fly!” she shouts and laughs. Flocke laughs too. Now they only have to go down to the big old tree …",
        ].join("\n\n"),
      },
      teaser: {
        de: "Oben auf dem Berg ist es eiskalt.",
        en: "It is icy cold at the top of the mountain.",
      },
      summary:
        "On the cold snowy mountain the little owl snuggles into Flocke's warm mane; from the top she sees her tree in the valley and, for the first time, flies a little way.",
      questions: [
        {
          de: "Was macht die kleine Eule auf dem Berg zum ersten Mal?",
          en: "What does the little owl do for the first time on the mountain?",
          expected: "She flies (a little way).",
        },
        {
          de: "Warum zittert die kleine Eule auf dem Berg?",
          en: "Why is the little owl shivering on the mountain?",
          expected: "Because it is cold (the wind is icy cold, there is snow).",
        },
      ],
    },
    {
      place: "tree",
      name: { de: "Großer Baum", en: "Big tree" },
      placeWord: { de: "Baum", en: "tree" },
      text: {
        de: [
          "Am Abend kommen Flocke und die kleine Eule beim großen alten Baum an. Oben in den Ästen sitzt eine große Eule. Das ist Mama Eule!",
          "„Mama!“, ruft die kleine Eule. Sie fliegt zu ihrer Mama hinauf. Mama Eule legt die Flügel um ihr Kind. „Da bist du ja endlich!“, ruft sie. „Danke, liebes Einhorn, dass du mein Kind nach Hause gebracht hast!“",
          "Dann feiern alle ein großes Fest. Das Eichhörnchen bringt viele Nüsse mit. Die Glühwürmchen tanzen in den Ästen und leuchten wie Sterne. Alle essen, singen und lachen.",
          "Das war eine lange Reise. Flocke ist müde, aber sehr glücklich. Die kleine Eule ist wieder zu Hause, und Flocke hat viele neue Freunde.",
        ].join("\n\n"),
        en: [
          "In the evening Flocke and the little owl arrive at the big old tree. Up in the branches sits a big owl. It’s Mama Owl!",
          "“Mama!” calls the little owl. She flies up to her mama. Mama Owl puts her wings around her child. “There you are at last!” she calls. “Thank you, dear unicorn, for bringing my child home!”",
          "Then everyone has a big party. The squirrel brings lots of nuts. The glow-worms dance in the branches and shine like stars. Everyone eats, sings and laughs.",
          "That was a long journey. Flocke is tired, but very happy. The little owl is home again, and Flocke has lots of new friends.",
        ].join("\n\n"),
      },
      teaser: {
        de: "Wer wartet im großen Baum?",
        en: "Who is waiting in the big tree?",
      },
      summary:
        "At the big old tree the little owl flies up to Mama Owl, who thanks Flocke, and everyone has a party with the squirrel and the glow-worms.",
      questions: [
        {
          de: "Wen findet die kleine Eule im großen Baum?",
          en: "Who does the little owl find in the big tree?",
          expected: "Her mama (Mama Owl, her mother).",
        },
        {
          de: "Warum feiern alle ein Fest?",
          en: "Why does everyone have a party?",
          expected: "Because the little owl is back home (with her mama).",
        },
      ],
    },
  ],
  finalQuestions: [
    {
      de: "Erzähl mir kurz: Was passiert in der ganzen Geschichte?",
      en: "Tell me briefly: what happens in the whole story?",
      expected:
        "Flocke finds a little owl who fell out of her nest in a storm and takes her home to her mama in the big old tree; on the way they go through the forest, behind the waterfall, over the wobbly bridge, through the dark cave and over the snowy mountain; at the end there is a party. Right: the beginning (finding the owl), the end (back with her mama) and a few places or events in between, roughly in order.",
    },
    {
      de: "Wer hilft Flocke und der kleinen Eule auf dem Weg?",
      en: "Who helps Flocke and the little owl on the way?",
      expected:
        "The squirrel (shows the way in the forest) and the glow-worms (light up the dark cave). Naming only one of them is partly right.",
    },
    {
      de: "Warum macht Flocke die lange Reise?",
      en: "Why does Flocke make the long journey?",
      expected:
        "To bring the little owl home to her nest or her mama, because she fell out of the nest and can't fly yet.",
    },
  ],
};

export const JOURNEYS: Journey[] = [FLOCKE];

export function journeyById(id: string, version: string): Journey | undefined {
  return JOURNEYS.find((j) => j.id === id && j.version === version);
}

/** One stop's passage in the language of the reading ("" for a stop that doesn't exist). */
export function stopText(j: Journey, index: number, language: Language): string {
  return j.stops[index]?.text[language] ?? "";
}

/** The whole story, all stops in order, for the final buddy. */
export function storyText(j: Journey, language: Language): string {
  return j.stops.map((s) => s.text[language]).join("\n\n");
}

/** Questions in the shape the voice agent takes, in the language of the reading. */
export function questionsIn(qs: JourneyQuestion[], language: Language): OverallQuestion[] {
  return qs.map((q) => ({ question: q[language], expected: q.expected }));
}
