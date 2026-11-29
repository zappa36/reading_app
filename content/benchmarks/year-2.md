# Benchmark texts – Jahrgangsstufe 2 (German as partner language)

**Status: draft v0.1, not yet checked by a teacher.** These texts may still change until a
native German speaker (her teacher) has checked them. Once any child has read a text in the
app, it never changes again: a correction becomes a new version (v0.2, v1.1…), so old and new
readings are never mixed. See "Measuring progress" in `SPEC.md`.

## How they are used

- The app reads these texts from `lib/benchmarks.ts`; a test checks that both copies match.
  In the app, the answer choices are shown in a fixed mixed order, so the right answer isn't
  always first.

- One text per time of year: **autumn, winter, spring**. The same texts for every child in
  year 2 with German as a partner language.
- `{hero}` is replaced by the child's hero name. It's left out of the timing, and no pronoun
  (er/sie) ever refers to the hero, because the hero can be any animal.
- Written for the end-of-year-2 target in the partner-language curriculum: level A/B, partly C
  (see "Curriculum basis" in `SPEC.md`).
- The three texts follow the same pattern so they are equally hard: an animal needs help, the
  hero helps, a happy ending. Each has exactly one longer sentence with *weil* ("because"),
  and that sentence holds the answer to the "why" question.

| | Autumn | Winter | Spring |
| --- | --- | --- | --- |
| Words (without the hero name) | 62 | 61 | 63 |
| Sentences | 10 | 10 | 10 |
| Words per sentence (average) | 6.4 | 6.3 | 6.5 |
| Longest sentence (words) | 15 | 15 | 13 |
| Syllables | 82 | 82 | 85 |
| Syllables per word (average) | 1.32 | 1.34 | 1.35 |
| Words with 3+ syllables | zusammen | überall, fröhliches | anderen |

Not yet checked: whether all words are in Berlin's basic vocabulary for years 1–4
(*Grundwortschatz 1–4*). Words that may be harder ("book words"): *raschelt, heraus, nachts,
Körner, pickt, piept, Teich, endlich*.

---

## Autumn: Der kleine Igel

| Paragraph | German | English |
| --- | --- | --- |
| 1 | Es ist Herbst. Die Blätter sind rot und gelb. {hero} spielt im Park. | It is autumn. The leaves are red and yellow. {hero} is playing in the park. |
| 2 | Unter einem Baum liegt ein Berg aus Blättern. Plötzlich raschelt es. | Under a tree there is a mountain of leaves. Suddenly something rustles. |
| 3 | Ein kleiner Igel schaut heraus. Er sucht ein warmes Haus für den Winter, weil es nachts schon sehr kalt ist. | A little hedgehog looks out. He is looking for a warm house for the winter, because it is already very cold at night. |
| 4 | {hero} legt Äste und viele Blätter zusammen. Jetzt hat der Igel ein warmes Haus. Er kann bis zum Frühling schlafen. | {hero} puts branches and lots of leaves together. Now the hedgehog has a warm house. He can sleep until spring. |

**Questions** (✓ = right answer):

1. Wo spielt {hero}? *(Where is {hero} playing?)*
   - im Park ✓ · im Garten · am Teich
     *(in the park ✓ · in the garden · at the pond)*
2. Wer schaut aus den Blättern heraus? *(Who looks out of the leaves?)*
   - ein Igel ✓ · ein Vogel · eine Katze
     *(a hedgehog ✓ · a bird · a cat)*
3. Warum sucht der Igel ein Haus? *(Why is the hedgehog looking for a house?)*
   - Weil es nachts kalt ist. ✓ · Weil er Hunger hat. · Weil er spielen will.
     *(Because it is cold at night. ✓ · Because he is hungry. · Because he wants to play.)*

---

## Winter: Der Vogel im Schnee

| Paragraph | German | English |
| --- | --- | --- |
| 1 | Es ist Winter. Überall liegt weißer Schnee. {hero} baut einen großen Schneemann. | It is winter. There is white snow everywhere. {hero} is building a big snowman. |
| 2 | Auf dem Zaun sitzt ein kleiner Vogel. Er ist ganz still und friert. | A little bird is sitting on the fence. He is very quiet and cold. |
| 3 | Der Vogel findet kein Futter, weil der Boden unter dem Schnee hart und kalt ist. Er hat großen Hunger. | The bird can't find any food, because the ground under the snow is hard and cold. He is very hungry. |
| 4 | {hero} holt Körner und Wasser aus dem Haus. Der Vogel pickt und pickt. Dann singt er ein fröhliches Lied. | {hero} brings seeds and water from the house. The bird pecks and pecks. Then he sings a happy song. |

**Questions:**

1. Was baut {hero}? *(What is {hero} building?)*
   - einen Schneemann ✓ · ein Haus · einen Zaun
     *(a snowman ✓ · a house · a fence)*
2. Wo sitzt der kleine Vogel? *(Where is the little bird sitting?)*
   - auf dem Zaun ✓ · auf dem Baum · auf dem Schneemann
     *(on the fence ✓ · on the tree · on the snowman)*
3. Warum findet der Vogel kein Futter? *(Why can't the bird find food?)*
   - Weil der Boden hart und kalt ist. ✓ · Weil er müde ist. · Weil er singt.
     *(Because the ground is hard and cold. ✓ · Because he is tired. · Because he is singing.)*

---

## Spring: Die kleine Ente

| Paragraph | German | English |
| --- | --- | --- |
| 1 | Es ist Frühling. Die Sonne ist warm. {hero} geht zum Teich. | It is spring. The sun is warm. {hero} goes to the pond. |
| 2 | Im Gras sitzt eine kleine Ente. Sie piept laut und sucht ihre Mama. | A little duck is sitting in the grass. She is peeping loudly and looking for her mum. |
| 3 | Die anderen Enten schwimmen schon auf dem Teich. Die kleine Ente findet den Weg nicht, weil das Gras so hoch ist. | The other ducks are already swimming on the pond. The little duck can't find the way, because the grass is so tall. |
| 4 | {hero} macht einen Weg durch das Gras. Die kleine Ente läuft zum Wasser. Endlich ist sie wieder bei ihrer Mama. | {hero} makes a path through the grass. The little duck runs to the water. At last she is back with her mum. |

**Questions:**

1. Wohin geht {hero}? *(Where does {hero} go?)*
   - zum Teich ✓ · in den Park · nach Hause
     *(to the pond ✓ · to the park · home)*
2. Wer piept im Gras? *(Who is peeping in the grass?)*
   - eine kleine Ente ✓ · ein Igel · ein Vogel
     *(a little duck ✓ · a hedgehog · a bird)*
3. Warum findet die kleine Ente den Weg nicht? *(Why can't the little duck find the way?)*
   - Weil das Gras so hoch ist. ✓ · Weil es regnet. · Weil sie schläft.
     *(Because the grass is so tall. ✓ · Because it is raining. · Because she is asleep.)*

---

## For the teacher's check

What we'd like to know for each text:

1. Is it the right level for the end of year 2, German as a partner language?
2. Is the German natural and correct?
3. Are any words too hard, or not in the basic vocabulary for years 1–4?
4. Are the three texts about equally hard?
5. Are the questions clear, and is only one answer right?
