# Word cards after the buddy — design

Date: 2026-12-03 · Status: draft, waiting for the owner's approval

Calls marked *(Claude's call)* were proposed by Claude and not explicitly decided by the owner; everything
else was decided with the owner in the conversation of 2026-12-03.

## Intent

After the voice buddy's questions at a stop of the story map, the child practises **her own hard words from
that stop** with picture cards. Each card shows one word at the top and three pictures; only one picture
matches the word. When she taps the right one she hears the word. The point is to **remember what the word
means by linking it to a picture**, an easy way for a 7-year-old to remember things. It is learning, not a
test: the wrong pictures are clearly different, so she can find the right one.

The words are not random: they are the difficult words found by her reading and by her answers to the buddy
(the same list as "What to work on" in a stop's results). Words come back at later stops, because meeting a
word again on another day is what makes it stay.

## Goals

- After each stop's buddy, a round of word cards with this stop's hard words, plus words from earlier stops.
- A picture for every word in the story that can be drawn (about 130 pictures for the whole story), drawn in
  the story map's style.
- Words that can't be drawn ("plötzlich", "endlich", "wirklich", about 60) get a card with three Italian words
  to choose from instead.
- After the right pick, the word is spoken in the buddy's voice and the story sentence it came from is shown.
- Grown-ups see which words came up and whether she got each right on the first try.

## Non-goals

- No AI-generated images, and nothing drawn or spoken by an AI service while she plays.
- No cards after the final buddy; the end of the journey stays as it is. (Stop 7 is a normal stop and has
  its cards before the final buddy.)
- No cards on the Reading check (its readings must stay comparable) or in "Earlier speech tests".
- No saving across devices (milestone 2), no new stars or rewards.
- No word help during reading (that is milestone 4 of the real app).

## Anti-goals (a failure even if it works)

- Cards with words she didn't find hard.
- A card where the right picture can be spotted without reading the word (for example, the only one showing
  the owl).
- A picture that suggests a wrong meaning, or two pictures that could both fit.
- Red crosses, a "wrong" sound, or anything that makes a wrong tap feel like failing.
- A day that gets long: at most 3 cards per stop, about a minute or two.
- Getting stuck on the cards (no way on if something breaks).

## Constraints

- **She reads first** (SPEC.md, Core rule): the word is shown written, and it is spoken only after she has
  picked the right picture.
- **Names are never card words** (Flocke), and neither are grammar words the app already ignores
  (`isAskableWord` in `lib/voice-questions.ts`).
- **Privacy and security:** nothing new leaves the browser while she plays and there is no new server route.
  The ElevenLabs key stays only in `.env.local` / Vercel's environment variables (CLAUDE.md).
- **German level and wording** for the child as the journey: short, simple German on the cards.
- **Changelog** entry for every push; `npm test`, `npm run lint`, `npm run build` before pushing (CLAUDE.md).

## Approaches considered

**How the pictures are made**

1. **Drawn in code, in the story map's style** (flat shapes and the map's colours, like the place pictures) —
   **chosen** by the owner after seeing three sample cards (der Berg, das Eichhörnchen, zittert) on a design
   canvas: https://claude.ai/artifact/YMsgxba6oK5uysk6nATpBw. Free, matches the map, every picture can be
   fixed by asking.
2. An AI image tool (through the Vercel AI Gateway), made once ahead of time — rejected: a new paid account,
   every picture to check, characters that change between pictures, and a style that doesn't match the map.
3. Emoji — rejected: they look different on every device and can't show story moments.

**Which words get cards**

1. **Her own hard words, with a picture for every word that can be drawn** (about 130 pictures) — **chosen**.
2. Pictures for the less common "book words" only (about 70), so everyday words she stumbled on get no card —
   rejected by the owner.
3. A fixed set of words per stop, picked ahead — rejected: the words must come from her reading and answers.

**A hard word with no picture**

1. **Italian choices instead of pictures** — **chosen**: works for any word, and she anchors the meaning in
   her strongest language.
2. The story sentence with a gap and three words to choose from — rejected: harder, several words can fit,
   and it checks the sentence more than the word.
3. A card with the word, its sentence, the sound and a short explanation, without a choice — rejected: no
   choice, so it sticks less.

**Words coming back**

1. Only new words after each stop — rejected: each word is met once.
2. **Each round mixes in up to 2 words from earlier stops, the ones she missed first** — **chosen**.

**How the word is spoken** *(Claude's call)*

1. **Sound files made once, ahead of time, with ElevenLabs text-to-speech in the buddy's voice**, kept with
   the app — chosen: plays instantly, costs nothing per play, and adds no server route anyone could call.
2. A live text-to-speech route — rejected: a new door to the ElevenLabs account to protect, and a wait before
   every word.

## The design

### Where the cards come in

A stop becomes: **Lesen → Fragen → Wörter → Fertig** (the step bar gets a fourth step) *(Claude's call)*.

- The round of cards starts when the buddy finishes, or when a grown-up presses "Skip the questions": the
  cards don't need the microphone *(Claude's call)*.
- If the round has no cards (no hard words and no earlier words due), it goes straight to the stars screen.
- The stop counts as finished after the last card (today it finishes when the buddy ends).
- Leaving during the cards and coming back shows the same round, at the first card not yet answered
  *(Claude's call)*.
- A grown-ups' "Skip the cards" link under the cards finishes the stop without them, like "Skip the
  questions" *(Claude's call)*. Cards not answered count as not shown: their words wait for later stops.

### Choosing the round's cards

The round is chosen once, when the cards step starts, and saved with the stop. **A round has at most 3
cards** (3 rounds of picking, each with 3 pictures or 3 Italian words), decided by the owner on 2026-12-04:

- **Stop 1:** up to 3 new words.
- **From stop 2 on:** up to 2 new words, plus 1 earlier word whenever one is due. If there are fewer new
  words, earlier words fill the gap, still up to 3 cards in all.

1. **New words:** this stop's practice words, in the order the results
   page uses (`reviewAfterQuestions` in `lib/review.ts`: meaning not known, then sentence not understood,
   then understood but hard to read, then not asked). When the questions were skipped there are no answers:
   the reading's hard words are used, in story order. Skipped: names, grammar words, and words that already
   had a card earlier in this journey (those count as earlier words). A word with no entry in the word list
   is skipped. Hard words beyond the ones that fit in the round **wait** for later stops. A word that already had a card and is
   hard again at this stop moves to the front of the earlier words, like a missed word *(Claude's call)*.
2. **Earlier words** *(order: Claude's call)*: from earlier stops of this journey, in this order:
   - words she didn't get right on the first try the last time they came up (oldest first);
   - words waiting from earlier stops;
   - words she got right on the first try that haven't come back yet.

   A missed word keeps coming back until she gets it right on the first try. A word she got right comes back
   once. No word appears twice in a round. With many hard words, some waiting words may not come up before
   the journey ends; they stay on the grown-ups' "What to work on" lists.
3. **Order of the round:** the new words first, while the story is fresh, then the earlier words
   *(Claude's call)*.

"Start the journey again" starts with no card history.

### A card

The look follows the approved samples: the question line, the word large at the top, three big choices in a
row, and a space for the feedback below.

- **The word:** one fixed display word per entry, which is also exactly what the sound says: nouns with
  their article ("der Berg", "die Äste" when the story only has the plural), verbs and adjectives in one form
  the child knows from the story, usually the one it uses most ("zittert", "groß") *(Claude's call)*. The
  story sentence shown after the right pick is the sentence where she found the word hard, with the exact
  form she read in bold; it is saved with the card, so an earlier word shows the sentence from its own stop.
- **Picture card:** "Welches Bild passt?" and three pictures: the word's picture and its two other pictures.
- **Italian card:** "Was heißt das auf Italienisch?" *(wording: Claude's call)* and three Italian words as large
  buttons: the translation and two clearly different Italian words.
- **Order of the three choices:** shuffled when the round is chosen and saved, so a resume shows the same
  order; the right choice is not always in the same place.
- **Wrong tap:** that choice fades and stays faded, and the card says "Schau noch mal!". No red, no sound.
  She tries again until she finds the right one.
- **Right tap:** the choice turns green with a tick, the other choices fade, the German word is spoken, the
  story sentence appears with the word in bold, with a speaker button to hear the word again, and a "Weiter"
  button for the next card *(Claude's call: the samples had no button to go on)*. After the last card: the
  stars screen, as today.
- **Phones:** the three choices stay in one row and shrink to fit; the word stays large.
- **English journey** (for parents trying it): the English word, the same pictures, English sound; Italian
  cards work the same way *(Claude's call)*.

### The pictures

- Simple pictures drawn in code in the story map's style: flat shapes, the map's colours, a light background
  per picture, as in the samples. One picture per word, whatever form the word takes in the story ("Ast",
  "Äste" and "Ästen" share one picture).
- The same characters are drawn the same way everywhere (Flocke, the little owl, the squirrel, the
  glow-worms, Mama Eule), matching the map.
- Feelings and actions are drawn as a moment from the story: for "zittert", the owl shivering in the snow
  with shake lines and worried eyebrows; for "Angst", Flocke frozen on the wobbly bridge.
- **The two other pictures** for each word are chosen once, by us: clearly different in meaning, so she is
  pointed the right way easily, but in the same style and, where it fits, with the same characters or kind of
  scene, so the right picture never stands out on its own (zittert: the owl singing in the sun, the owl
  asleep in the nest, the owl shivering in the snow). They can be other words' pictures, or extra pictures
  made only for this.
- Words that would need a picture of a word the story uses in two meanings are told apart by where they are
  in the text: "fest" (hält sich fest, holds tight / ein großes Fest, a party), "weiß" (white / Flocke weiß
  es nicht, knows).
- Borderline words Claude will still try to draw, with a similar meaning and very different other pictures:
  geheim (secret), schön (beautiful), wild, hundert (a hundred).

### The word list

- A new `lib/word-cards.ts` for the Flocke journey (by journey id and version): one entry per word, with the
  German and English display words, the story forms it covers in each language, and either its picture and
  two other pictures, or its Italian translation and two other Italian words.
- The words that can't be drawn (about 60, listed to the owner on 2026-12-03) are the Italian cards: small
  words that hold sentences together (mein, kann, habe, zwischen, alle …), when/where/how much (jetzt,
  plötzlich, endlich, überall, oben, bisschen, wirklich …) and ideas or actions you can't see (wollt, kenne,
  bleibt, gibt, beginnt, geschafft, schwer …). Grammar words the app already ignores never come up.
- Every longer word in every stop (German and English), except names, maps to exactly one entry.
- A readable copy for the owner (and the teacher), `content/journeys/flocke-cards.md`: every word in German,
  English and Italian, its picture described in words and its two other pictures (or its Italian choices),
  kept in sync by a test, like the story texts.
- A grown-ups' page showing every card with its three pictures, linked from "For grown-ups" on the map, so
  the owner can check all the pictures in one place *(Claude's call)*.

### The sounds

- One short sound per word and language, made once by a script (for example `scripts/make-word-sounds.mjs`)
  with ElevenLabs text-to-speech, in the buddy's voice, a little slower than normal. Saved with the app (for
  example `public/word-sounds/de/<word>.mp3`) and committed. Re-run the script when words change.
- For Italian cards the German word is spoken, not the Italian.
- If a sound can't play, the card still works.
- About 130 + 60 words in two languages: a few thousand characters of ElevenLabs use, once.

### Saving

- Each stop of a saved journey gains its round of cards: for each card, which word, the story form and
  sentence, new or earlier, the order of the choices, the wrong taps, right on the first try or not, and when
  it was answered.
- A journey's card history (what came up, missed or right) is worked out from its stops.
- Journeys saved before this change keep working: their finished stops simply have no cards. A journey that
  is waiting at the questions gets cards at that stop.

### For grown-ups

- In a stop's results, under "What to work on": the stop's cards, each with new or earlier, picture or
  Italian, and right on the first try or how many tries *(Claude's call)*.
- The CSV export gains the cards (each word with its result) and how many were right on the first try.
- The page with all cards (above).

### SPEC.md

Update the story map description (Voice section) and the help system notes to describe the word cards, and
link this design.

## Left to the builder

- Component structure, and how the cards step fits into the stop flow in `app/page.tsx`.
- The drawings themselves, following the samples and the rules above; the owner checks them on the cards
  page. A sensible order is the card screen and the first stop's pictures first, then the other stops'
  pictures in batches the owner reviews.
- Exact wording of grown-up texts, CSV column names, the voice settings for the sounds.
- The mapping of story forms to entries, and how homographs are matched by position.
- Tests: the word list covers every longer word of every stop in both languages; every picture entry has its
  picture and two different other pictures that exist; every Italian entry has three different words; the
  readable copy matches; a sound file exists for every entry and language; choosing the round (order, at most
  3 cards, 3 new at stop 1, 2 new plus 1 earlier when one is due, earlier words filling the gap, waiting words, missed words return until right first time, right words return once,
  no repeats, the skipped-questions path); progress (the stop finishes after the cards, resume mid-round, old
  journeys).
