# German Reading Buddy – Concept

Nov 23, 2026 · Vincenzo · updated Nov 27, 2026 after the first speech test, Nov 29, 2026 with spoken questions, and Dec 1, 2026 with the story map

## Goal

A voice reading buddy that helps a 2nd grader read German stories and understand them, in 10 minutes after school. The first user is in her 2nd year (Jahrgangsstufe 2) at a Berlin state European school (Staatliche Europa-Schule Berlin, German–Italian). Her mother tongue is Italian, and the family speaks Italian and English at home. She spent four years in a German kindergarten, has German friends and speaks German without problems. Her brother will use it too, and later other kids learning German.

She can read aloud, but slowly (her teacher noticed this too), and loses the meaning in two places: single words she doesn't know, and long sentences. Slow reading feeds both: when every word takes effort, the start of a long sentence is forgotten by the end. Her difficulty is reading, not speaking: she understands spoken German well, so the gap is turning written words into speech quickly enough, plus less common "book words" she doesn't hear from friends. So the main thing the app measures is **fluency**: how long each word and each sentence takes her, and where she stops. At her school, children learn to read in their first language first, and German reading starts only once that is secure, so slow German reading in year 2 is expected for her group, not a sign she is behind (see Curriculum basis). Version 1 covers reading only. Math word problems come later as a separate section.

## Core rule: she reads first

The agent never reads the text for her, and never helps before she has tried. Word help, sentence chunking and hearing the text all unlock only after she has read the page or the answer choices aloud.

- Each page she reads goes to speech recognition (see Voice), which confirms she read the page to the end and times every word, so the app can see where her reading was not fluent.
- How fast she reads never matters for unlocking help. She can take as long as she needs.

## Accounts and profiles

One parent account holds a profile per child, like profiles in a streaming app.

- The parent signs in with a secure email link (magic link) through Supabase Auth, with no password. The session stays open on the PC, so sign-in emails are rare.
- Children never get an email or type a password.
- **Who uses it:** Supabase Auth shows each parent account and its last sign-in; the sessions table shows which child read, when and for how long.
- The start screen shows each child's hero; the child clicks theirs.
- Each profile keeps its own hero, outfits, stars, story chapter and word list.
- Each profile has its own settings: story level, help language (Italian first, others later) and session length.
- Each profile also records **birth month and year, school year, native language(s), type of school** (for example Italian–German bilingual), **whether German is the child's first or partner language, and when German reading started**. These are collected from the start for the peer baseline (see Measuring progress), because they can't be filled in afterwards.
- The parent view sits behind a 4-digit PIN.

## The character

Each child creates and dresses their own original hero on the first visit, built around what she loves: animals, superheroes and unicorns. No existing characters or brands.

- **First visit:** pick an animal (unicorn, cat, fox, puppy, little dragon), colours, a name and a first outfit.
- **Story role:** the hero rescues animals and needs the child to read the clues. Reading is the superpower.
- **Items to unlock:** capes, masks, crowns, wings, glasses, shoes, and backgrounds for the hero's home.
- **How to draw it:** layered SVG, a base animal plus outfit layers that snap to fixed points (head, face, back, feet), so items can be mixed freely.
- **Language:** the hero speaks German and switches to Italian only as the last step of help.

## A 10-minute session

Session flow:

1. **Hello:** the hero greets her, wearing her latest outfit.
2. **Read a page aloud:** help stays locked.
3. **Help unlocks after she has read the page:** word help and sentence chunking, starting with the words and sentences she found hard. Then the next page, back to step 2.
4. **Questions, after the last page:** the hero asks a few questions out loud and she answers by talking (see Questions and answers).
5. **Right answer:** she earns stars and spends them on outfits.
   **Wrong answer:** "look back together". The sentence that holds the answer lights up, and she tries again.

Rough timing: hello 1 minute, reading about 5, questions 2–3, stars and dressing up 1. A wrong answer never ends the session; it sends her back to the sentence that holds the answer.

## Stories

Claude writes a new, simple story for every session, as one continuing adventure starring the child's own hero.

- **Length:** 3–4 pages of 2–4 short sentences each (starting values, to tune with her).
- **Level:** common, concrete words and mostly simple sentences, plus one or two longer sentences per story to practise chunking. The starting level follows the curriculum that applies to the child: for her, German as a partner language, level A/B, partly C (see Curriculum basis). It adapts from there.
- **One call, everything included:** the story comes back as JSON with the pages, 2–3 questions with answer choices, and a glossary of hard words (simple German explanation, syllables, Italian translation). Help then opens instantly, with no extra AI call.
- **Practice:** words she tapped before come back in later stories.
- **Continuity:** each request sends the hero, a summary of the last chapter and the child's interests, so the adventure carries on.
- **Safety:** a fixed system prompt (age 7, kind, nothing scary or violent, no links, no personal questions), and a check of every story before it is shown.

## Help system

Help goes in steps from most German to least, and only after she has tried reading.

Words she found hard while reading (see Voice) are suggested first: lightly marked, never forced. A sentence with several hard words offers chunking, since she has probably lost its meaning.

When she taps a word:

1. **Hear it:** the word is read slowly, shown in syllables (Sil-ben).
2. **Explain it in German:** one simple sentence, with a small picture where it helps.
3. **Italian:** the translation, only if she taps again.

When she taps a long sentence:

1. The sentence splits into short meaning blocks (who, does what, where, when).
2. Each block lights up and is read slowly, one at a time.
3. The whole sentence comes back for her to read again.

Every tap, and how far through the steps she went, is saved for the parent view.

On the story map test site, a first piece of this already runs: after each stop's questions, up to 3 **word cards** with her hard words (a picture to match, or the Italian word for words that can't be drawn, then the word spoken), and missed words come back at later stops (see Voice).

## Questions and answers

Reading the words is not understanding them: on the first speech test, a parent who doesn't speak German read the German story and got 100% "words recognised". So understanding is checked separately, by talking.

**Spoken questions (the main understanding check).** After the story, the hero asks 3–5 short questions out loud and she answers by talking (an ElevenLabs voice agent; see Voice):

- **About the whole story, the same for every child:** "Tell me briefly what happens in the story", then one simple "why" question. This catches reading fast without understanding.
- **About the places where her reading was hard** (up to 3, from that reading's hard words): whether she knows a single hard word, or one simple question about a sentence with several hard words or a stop on a small word like *einem*. Names are never asked about.
- **Asking about a word:** children of 7 can't define words, even ones they know well, so the buddy never asks "What is a …?". It asks about the word through the story ("Who is the friend in the story?"), through everyday life ("Where does a horse have its mane?"), or for the word in another language she knows.
- **Judging:** the agent judges each answer right, partly or not yet, and gives a short reason in English for the parent. It judges meaning only: German, Italian or English answers all count, and for a word an explanation, an example or a translation counts. At most one follow-up without hints ("Can you say a bit more?"), only when an answer is unclear or very short; an answer that is right only after the follow-up is "partly".
- **How it talks:** the same short thanks after every answer, so she can't tell how it was judged; it never says an answer is wrong, never gives the answer, never reads or quotes the story, asks nothing personal, and says goodbye when she wants to stop.
- **The parent can correct** any result; the scores update.
- **What to work on, after the questions:** the possible hard words from the reading are revised with the answers. Words whose meaning she didn't know come first, then hard words from sentences she didn't understand, then words she understood but found hard to read; small words that only tripped the speech recognition are dropped. Below that, the areas to improve (story questions not answered right, sentences to read again together, words to explain, reading flow with the longest stops) and what went well. In the real app this list feeds the next stories' word practice.
- **Reading profile:** fluency and understanding together give one line for the parent, for example "Read fluently but didn't understand the story" (decoding without meaning) or "Found the reading hard but understood the story".

**Click questions (practice and fallback).** Multiple-choice questions, answered by clicking, so she reads the question and the choices herself. Used when voice isn't possible (no microphone, a noisy room), and later as reading practice in the daily stories.

- Word help works on questions and choices too, after she has tried reading them.
- The mix: who, what and where for facts, plus one simple "why" question.
- A wrong answer gets no red cross. The hero says "Let's look again", lights up the sentence that holds the answer, and she tries again.
- Right on the first try earns more stars than on the second, but trying always earns something.

## Rewards

Stars reward effort as well as right answers, so a slow reader still moves forward every day. Starting values, to tune:

| Action | Stars |
| --- | --- |
| Read a page aloud | 1 per page |
| Right answer, first try | 2 |
| Right answer, second try | 1 |
| Finish the session | 2 |
| 3 days in a row | 3 bonus |

- Stars buy items in the hero's dressing room.
- New adventure worlds (forest, sea, sky castle) unlock by finishing story chapters, not with stars, so reading always moves the story on.

## Parent view

A page per child, behind the PIN, that shows what to practise next.

- **This week:** days used, minutes, pages read.
- **Hard words:** the words tapped most, with the German explanation and Italian translation, printable for practice at home or with her teacher.
- **Progress:** fluency, understanding and help needed, month by month (see Measuring progress).
- **Slowest sentences:** the word timeline (one block per word, as wide as the time it took, with gaps for pauses) for the sentences she read least fluently this week.
- **Hard sentences:** the sentences she chunked most.
- **Settings:** story level, help language, session length, daily limit.

## Curriculum basis (Berlin)

Checked on Nov 27, 2026 against the official documents listed below.

- **German is her partner language.** At Berlin's state European schools (SESB), German lessons are taught in separate groups by first language until year 8. For a child whose first language is Italian, German is the *partner language* (her second language). It has its own curriculum, *Rahmenlehrplan Teil C Partnersprache SESB* (2019), which replaces the normal German curriculum for years 1–8.
- **Reading starts in the first language.** Children learn to read in their first language first. German reading is introduced once that is secure; the German and Italian teachers decide when. In years 1–2 the guideline is about 5 German and 7 Italian lessons a week.
- **Target at the end of year 2** (the end of the *Schulanfangsphase*, years 1–2): **levels A and B, partly C.** For reading in the partner language this means she can:
  - recognise, read aloud and understand simple words, sentences and phrases she knows from daily life or class, with pictures if needed;
  - use pictures and symbols to find her way, and recognise words at a glance;
  - split short sentences into meaningful chunks, and increasingly read sentences that continue onto the next line;
  - read short, simple texts aloud with expression;
  - use the title, pictures and what she already knows to guess what a text is about;
  - find information stated directly in the text, and check statements about it at word and sentence level;
  - partly (level C, the main target for years 3–4): name and describe characters and places, read short texts on familiar topics with known words sentence by sentence, and retell the content with the help of questions.
- **Fluency as its own goal** ("structure sentences and read ahead") starts at level D, the target for year 6 in her curriculum.
- **No official speed target for year 2.** The only Berlin figure is about 100 words per minute from year 3, on practised texts, for children in the normal German curriculum. It doesn't apply to her: her speed is compared with her own, and later with similar children (see Peer baseline). Berlin's own guidance also recommends measuring progress with the same text each time, as the benchmark texts do.
- **Model texts:** Berlin's fluency practice material for years 1–2 (LISUM, level B) uses texts of about 50, 75 and 100 words: simple statements, questions and exclamations, a few longer sentences, words from the basic vocabulary for years 1–4 (*Grundwortschatz 1–4*), lots of repetition, compound words, and syllable marking.
- **Other children:** children with German as their first language follow the normal curriculum (*Rahmenlehrplan Teil C Deutsch*), which has the same level letters but harder content. Benchmark texts and peer groups keep the two apart.

Sources:

- [Staatliche Europa-Schule Berlin: overview and schools](https://www.berlin.de/sen/bildung/schule/besondere-schulangebote/staatliche-europaschule/)
- [SESB rules (Rahmenvorgaben), sections V–VII](https://www.berlin.de/sen/bildung/schule/besondere-schulangebote/staatliche-europaschule/rahmenvorgaben-sesb.pdf)
- [SESB weekly lessons, primary years (Anlage 6)](https://www.berlin.de/sen/bildung/schule/besondere-schulangebote/staatliche-europaschule/anlage-6-sesb-stundentafel-primarstufe.pdf)
- [Curriculum: German as partner language (Teil C Partnersprache SESB, 2019), pages 12 and 16–17](https://www.berlin.de/sen/bildung/unterricht/faecher-rahmenlehrplaene/rahmenlehrplaene/rlp_teil_c_ps_sesb-2019.pdf)
- [Normal German curriculum (Teil C Deutsch)](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/rahmenlehrplaene/Rahmenlehrplanprojekt/amtliche_Fassung/Teil_C_Deutsch_2024_02_28.pdf)
- [Berlin reading-fluency handout (Berliner Leseband)](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/themen/sprachbildung/Durchgaengige_Sprachbildung/ZeS/Fortbildungsangebote/Handreichung_Leseband_-_final.pdf)
- [Fluency practice material for years 1–2 (level B)](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/themen/sprachbildung/Lesecurriculum/Lesefluessigkeit/Lesefluessigkeit_Trainingspaket_B_mitSilbenmarkierung_2024.pdf)

## Measuring progress

Compare her with herself: a baseline from her first week, then one fair check a month, so you can see whether she reads faster and understands more, not just whether she collects outfits.

| Measure | How it's calculated | Better means |
| --- | --- | --- |
| Reading speed | Syllables per second (and words per minute), from Scribe's word timings, first word to last. This is her teacher's main concern. | Higher at the same story level |
| Pauses | Share of reading time spent in pauses over 1 second | Lower |
| Understanding | Spoken questions about the whole story: share answered right (partly right counts half). "Understood" from 75%. | Higher |
| Hard places understood | Spoken questions about her hard words and sentences: share answered right | Higher |
| Word help | Word taps per 100 words read | Lower |
| Hard words | Possible hard words while reading (slow, pause before, not recognised) per 100 words read | Lower |
| Italian help | Share of word taps that reach the Italian step | Lower: more is understood in German |
| Story level | The level the daily stories have adapted to | Rising |

- **Baseline:** the average of her first 5 sessions.
- **Monthly check (benchmark text):** once a month, one of a small set of fixed benchmark texts for her school year: the same texts for every child, written and reviewed once, not generated per child. Daily stories differ per child and get harder as she improves, so only the benchmark texts compare like with like: with her own earlier readings and, later, with other children. Only the hero's name changes, so to her it looks like part of her adventure; the name is left out of the timing.
- **Writing the benchmark texts:** we write them ourselves, not Claude at session time.
  - Three per school year (autumn, winter, spring), and a separate set for each curriculum: German as a partner language (her) and German as a first language. For year 2, about 50–75 words each, as one passage read in one go (one recording), in 3–4 short paragraphs, with one or two longer sentences (Berlin's own year 1–2 practice texts are 50–100 words).
  - Written to the curriculum level for the end of that year: for her, partner language level A/B, partly C (see Curriculum basis).
  - Common, concrete words, mostly from the basic vocabulary for years 1–4, a neutral topic, a `{hero}` slot for the hero's name, 2 spoken questions (retell, and the "why" question, each with what a right answer must contain), and 2–3 click questions with answer choices as the fallback.
  - A native German speaker (for example her teacher) checks each text before it's used.
  - Once a text has been read by any child it never changes; a correction becomes a new version, so old and new readings are never mixed.
  - The three texts of a set follow the same pattern and are measured so they are equally hard (words, sentences, words per sentence, syllables per word). Each has exactly one longer sentence with *weil*, and that sentence holds the answer to the "why" question.
  - **Drafts:** year 2, German as a partner language, in [`content/benchmarks/year-2.md`](content/benchmarks/year-2.md) (v0.1, waiting for her teacher's check).
- **Until the real app exists:** benchmark readings are done on the test site's Reading check page: the whole text in one recording, then the spoken questions (or the click questions), with the results and a CSV export for parents. An English version of each text lets parents who don't read German try it; English readings are marked as such and never compared with the German ones.
- **In the parent view:** one line per measure, month by month, starting from the baseline.
- **She only sees stars,** never her speed or scores, so reading never feels like a test.
- **Second opinion:** ask her teacher at parent-teacher meetings whether they notice the same change.

### Peer baseline (later)

Where the line between fluent and not fluent lies is hard to define for children reading in a second language, and published norms are mostly for native speakers. Once enough children use the app, it can build its own: how fast children of the same school year and native language read the same benchmark texts.

- **Compare like with like:** same benchmark texts, same school year, same time of year (autumn, winter, spring), same native language, German as a first or partner language, and roughly the same time since German reading started. Age is a secondary filter.
- **Enough children first:** show a group only once it has about 20 children or more. Until then, fall back to a wider group (for example school year only), and say which group is used.
- **What is compared:** overall fluency on the benchmark texts (syllables per second, share of time paused). The slow-word marks stay based on each child's own pace within the sentence.
- **For parents only:** for example "Compared with 34 children in 2nd year who speak Italian at home: about average." The child never sees it.
- **Comparing her with herself stays first.** The peer baseline adds context; it doesn't replace her own progress line.
- **Privacy:** parents opt in explicitly to this use of their child's data, only anonymous group figures are shown, and no group is shown that is so small a child could be recognised (for example a few children from the same class). Parents can opt out at any time.

## Voice

Test speech recognition on her voice before building anything else: it decides how strict the "reads first" check can be.

- **The test:** the first speech test recorded her reading a short story (six sentences, Mia the little unicorn) and ran it through ElevenLabs Scribe, with the browser's built-in speech recognition as a comparison, counting how many words each got right.
- **The story map (the test site's first page since Dec 1, 2026):** the speech test became a reading journey, to make reading more engaging. The story "Flocke und die kleine Eule" is told in 7 stops on an illustrated map, one place per stop (meadow, forest, waterfall, rope bridge, cave, snowy mountain, big tree). At each stop she reads one passage of about 110 words in one recording (Scribe only, with and without hints), the voice buddy asks the stop's 2 questions and up to 2 about her hard places, then up to 3 **word cards** (below), then stars and back to the map, where the next stop opens. She reads one or two stops a day. After the last stop a final buddy asks 3 questions about the whole story, then a celebration; a grown-up can start the journey again. Progress is saved per reader and language in the browser. Each stop's results, the final answers and a CSV export are under the map for parents; the Mia readings stay viewable, read-only, as "Earlier speech tests". Design: [`docs/superpowers/specs/2026-12-01-story-map-journey-design.md`](docs/superpowers/specs/2026-12-01-story-map-journey-design.md); the story for review: [`content/journeys/flocke.md`](content/journeys/flocke.md).
- **Word cards after the buddy (story map, Dec 4, 2026):** to help her remember what her hard words mean by linking each to a picture, every stop ends with up to 3 cards made from her own hard words (the "What to work on" words, or her slow words when the questions were skipped). A card shows the word written at the top and three pictures drawn in the map's style, only one of which fits; words that can't be drawn ("plötzlich", "wirklich") show three Italian words instead. She reads first: the word is spoken (ready-made recordings in the buddy's voice) only after she taps the right picture, together with its sentence from the story. A wrong tap just fades that picture. From stop 2, one word from an earlier stop comes back, missed words first, until she gets it right on the first try. Every card, its taps and the result are saved with the stop and shown in the stop's results and the CSV. Design: [`docs/superpowers/specs/2026-12-03-word-cards-design.md`](docs/superpowers/specs/2026-12-03-word-cards-design.md); every card: [`content/journeys/flocke-cards.md`](content/journeys/flocke-cards.md).
- **Words change colour as she reads (story map, Dec 2, 2026):** so she keeps her place, each word turns green once she has read it. The browser streams the reading to ElevenLabs' live recognition (Scribe v3 Live, with a single-use token from the server) and `lib/live-progress.ts` follows her through the text: only forward, a repeat, a filler or going back never moves the place, a misread or skipped word is passed once the next words fit, and two words in a row that fit find her again after a skipped line. The results still come only from the normal recording. Not on the Reading check, so its readings stay comparable with the earlier ones.
- **Tuning Scribe for her:** send the page's words as key terms, and set Italian as a secondary language, since Italian is her first language and may colour how she reads German.
- **First test results (milestone 1):** on the first real try, Scribe recognised most words while Chrome's built-in recognition got none. Confirm over more tries, but plan on Scribe only.
- **Scribe's job is to find the words and time them, not to judge pronunciation.** Scribe knows German well and quietly corrects small slips (an "a" for "ä", a wrong ending), even without hints. For a comprehension app that is fine: what matters is whether she read fluently.
- **Two Scribe runs on every page,** at the same time:
  - *With the page's words as hints: did she finish, and when was each word said?* Help unlocks when it heard most of the page's words (80% to start), including the last one. The hints let Scribe find more of the words, even sounded-out ones, so all timings come from this run. In the first speech test, "Ku… chen" read in two pieces came back as one word lasting 1.8 s, so it was flagged as slow.
  - *Without hints: a minor clue.* Words it doesn't recognise are added to the possible hard words.
- **Fluency, per word:** each word's time per syllable, compared with her own usual pace in the same sentence. A word much slower than her usual pace (2× to start) is slow. A gap before a word longer than 1 second is a pause. A pause right after the end of a sentence (. ! ?) is normal reading: it counts toward pause time but doesn't make the next word a hard word.
- **Fluency, per sentence:** words per minute, syllables per second, the share of reading time spent in pauses, and the longest pause.
- **Possible hard words:** slow words, words she paused before, and words strict Scribe didn't recognise.
- **Reading a word is not knowing it:** German spelling is regular, so she can read a word fluently without knowing what it means. Hard words from her reading are one clue; her word taps and the questions after the story are the others.
- **"Words recognised" is not a reading score:** it shows whether each word was said, not whether it was understood. Someone who doesn't speak German can score 100% by sounding the words out. The test site shows it last, as "words heard".
- **Spoken questions (ElevenLabs Agents):** one agent, set up by `scripts/setup-agent.mjs`. For every conversation the app sends the story, the questions and the hard places as the agent's instructions (dynamic variables); the agent reports each result to the page through a `record_answer` tool and ends with `end_call`. Only the app can start a conversation, with a short-lived signed link from its server; the agent can't be called directly. It waits patiently (a child needs time to answer), speaks a little slower than normal, and a conversation lasts at most 5 minutes. `scripts/try-agent.mjs` runs a simulated child against it (text only) to check its behaviour after changing the instructions.
- **Check the timings:** Scribe's word timings are estimates. On the test site, compare the word timeline with what you heard while she read before relying on it. Never interrupt her mid-sentence: hard words are offered after the page.
- **Not measured yet:** intonation and phrasing, the other half of fluency.
- **Fallback:** if Scribe fails, a loudness timer unlocks help once she has spoken for a set share of the page's expected reading time.
- **The hero's voice:** ElevenLabs text-to-speech, with a friendly, slow German voice for the hero and an Italian voice for the last help step. Generate each story's audio once and cache it in Supabase Storage, so replays cost nothing.
- **Hardware:** the PC's built-in microphone first. A headset if the test is weak.
- **Her recordings are never stored by the app:** they go to ElevenLabs, get transcribed and are thrown away. For the spoken questions, the agent is set not to record audio, and ElevenLabs deletes the written conversation after 30 days. Check ElevenLabs' data-retention options again before opening the app to other families.

## Tech architecture

A Next.js app on Vercel, with Supabase for login and progress. Every AI call goes through a Vercel server route, so API keys never reach the browser.

Components:

- **Browser on the PC, tablet or phone** (the layout adapts to small screens): profile picker, reading screen (story, help, questions), dressing room, parent view (behind a PIN).
- **Vercel server routes:**
  - Story route: asks the Claude API for a story.
  - Listen route: sends each page recording to ElevenLabs Scribe twice (with and without the page's words as hints) to check she finished, time every word and find hard words.
  - Voice route: gets the hero's voice from ElevenLabs text-to-speech.
  - Agent route: gives the browser a short-lived signed link for one spoken-questions conversation with the ElevenLabs agent. The conversation itself runs between the browser and ElevenLabs.
- **Supabase:** Auth (parent email login), Postgres (profiles, stars, stories), row-level security (each parent sees only their own kids).
- **Connections:** the reading screen calls the Vercel routes; each route calls its AI service; the browser saves progress and stars to Supabase; the story route saves stories to Supabase.

The browser reads and writes progress straight to Supabase; row-level security keeps each family's data separate. For stories, try both Claude Sonnet 5.5 (`claude-sonnet-5-5`, better writing) and Claude Haiku 5.5 (`claude-haiku-5-5`, faster and cheaper), and keep the one that reads better for her.

| Table | Holds |
| --- | --- |
| children | name, parent, story level, help language, session length, birth month and year, school year, native language(s), school type, German as first or partner language, when German reading started, peer-comparison opt-in yes/no |
| benchmark_texts | school year, time of year, text, version |
| heroes | child, animal, colours, name, items worn |
| items | catalogue: name, slot (head, face, back, feet), star price |
| owned_items | which child owns which item |
| stories | child, chapter, world, story JSON (pages, questions, glossary) |
| sessions | child, date, minutes, pages read, words read, seconds reading aloud, syllables per second, share of time paused, stars earned, benchmark text (if it was the monthly check) |
| sentence_timings | child, story, sentence, word timings (word, start, end), date |
| word_lookups | child, word, help step reached, date |
| hard_words | child, story, word, reason (slow, pause before, not recognised), date |
| answers | child, story, question, kind (click, spoken about the whole story, spoken about a hard word or sentence), result (right, partly, not yet; or right on first try), the agent's reason, changed by parent yes/no |

## Privacy

This is children's data, so keep as little as possible.

- No audio stored, first names or nicknames only, no email for children.
- No open chat with the AI: the child reads, taps and clicks; stories are generated on the server. The only conversation is the spoken questions, and the voice agent sticks to fixed questions about the story she just read: it asks nothing personal and brings her back to the questions if she talks about something else.
- The spoken questions go to ElevenLabs and to the language model that ElevenLabs runs the agent on (currently Google's Gemini). No audio is kept; the written conversation is deleted after 30 days. Both need to be covered by the data processing agreements before other families use it.
- Before opening it to other families: parental consent under GDPR, a privacy notice, data processing agreements with each AI and speech provider, and a delete-account button. Check this with a privacy expert before launch.
- The peer baseline needs its own explicit opt-in, shows only anonymous figures for groups large enough that no child can be recognised, and can be switched off at any time (see Measuring progress).

## Security

The three main risks are strangers calling your server routes on your bill, one family seeing another's data, and a child getting into the parent view. Build these protections in from milestone 2, not at the end.

| Risk | Protection |
| --- | --- |
| Someone calls the story or voice routes directly and runs up Claude and ElevenLabs costs | Every server route checks for a valid Supabase session. Rate-limit per account (a counter in Supabase). Set monthly spending limits in the Anthropic and ElevenLabs consoles. |
| API keys leak | Keys live only in Vercel environment variables, never with the `NEXT_PUBLIC_` prefix. The Supabase service-role key is used only on the server; the browser gets only the public anon key. |
| Sign-in links blocked or abused | Supabase's built-in email sender allows only 2 emails per hour for the whole project, and only to team addresses: enough for your family. Before other families join, connect your own email service (Resend or Postmark) as custom SMTP, then set the hourly email limit in Supabase's rate-limit settings. |
| One family sees another's data | Row-level security on every table, with policies tied to the parent's user ID. Test it with a second account. |
| A child opens the parent view | The PIN is stored hashed, never in plain text. Lock for a few minutes after 5 wrong tries. Ask for the PIN again after inactivity. |
| Others read cached audio or stories | A private Supabase Storage bucket, with audio served through short-lived signed URLs. |
| Oversized or junk recordings | The listen route rejects recordings longer than about 4 minutes (she reads slowly, and a whole benchmark text is one recording) or larger than 4 MB (Vercel accepts up to 4.5 MB). |
| Prompt injection | The child never types free text; story requests are built only from stored settings. She does talk to the voice agent, but its instructions come from the app, it can only record a result and end the call, and the worst case is a wrong judgment, which the parent can correct. |
| Someone uses the voice agent on your bill | The agent only accepts signed links from the agent route. Until milestone 2 the route only checks that the request comes from the site itself; from milestone 2 it needs a Supabase session and a rate limit like the other routes. |
| Personal data in logs | Log errors and IDs only: no names, story text or transcripts. |

Keep dependencies updated with Dependabot on the GitHub repo, and add a security check to every milestone: RLS on each new table, a session check on each new route.

## Build plan for Claude Code

Build one milestone at a time, and test each with her before starting the next. Export this doc as Markdown, put it in the repo as the spec, and point Claude Code at one milestone per session.

1. **Speech test page:** record, transcribe, compare services. Decide whether word checking is possible. *(Built. It also has an English mode, so parents can try it, a **Reading check** page for the benchmark texts, so benchmark readings can start before the real app exists, and the **spoken questions** after reading on both pages. Since Dec 1, 2026 the speech test page is the **story map**: "Flocke und die kleine Eule" in 7 stops, read one or two a day, with a voice buddy after each stop and at the end (see Voice).)*
2. **Setup:** Next.js on Vercel, Supabase project, parent login, child profiles (including birth month and year, school year, native language, school type, German as first or partner language, and when German reading started), PIN.
3. **Story engine:** a server route that calls Claude and returns the story JSON, saved in Supabase.
4. **Reading screen:** pages, the Scribe checks (did she finish, word timings and fluency), help locked until she has read the page, word help with her hard words first, chunking.
5. **Questions and stars.**
6. **Hero creator and dressing room.**
7. **Parent view, with the progress chart and the monthly benchmark texts** (the same fixed texts for every child in a school year).
8. **One week with her:** tune story length, level and stars.

## Later and open questions

Later:

- **Math section:** word problems (Textaufgaben). The hero helps her understand the question; she does the calculation.
- **Homework photos:** she photographs a worksheet and the hero reads it with her.
- **More help languages** beyond Italian, for other families.
- **Peer baseline:** compare fluency on the benchmark texts with children of the same school year and native language, once enough children use the app (see Measuring progress).

Open questions:

- [ ] How old is her brother, and what is his German level?
- [ ] Hero art: draw the SVGs yourself, hire an illustrator, or generate them?
- [ ] Should you approve each story before she reads it, or only see it afterwards?
- [ ] Is the PC microphone good enough, or is a headset needed?
- [ ] Working name for the app ("Lesebuddy" is used on the test site until one is chosen).
- [x] Who writes the benchmark texts? We do (decided Nov 27, 2026; see Measuring progress). Her teacher will be asked to check them.
- [ ] Ask her teacher: when did German reading start for her group?
- [ ] Ask her teacher: which German reading materials does the class use?
- [x] Is she in the Italian language group for German? Yes: her mother tongue is Italian, so German is her partner language (see Curriculum basis).
