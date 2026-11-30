// What changed, newest first. Shown on the site at /changelog.
// Add an entry at the top for every change that is pushed: the time in UTC,
// a short title, and plain-language details.

export type Change = {
  time: string; // ISO time (UTC) of the push
  title: string;
  details: string[];
};

export const CHANGES: Change[] = [
  {
    time: "2026-11-30T13:04:00Z",
    title: "After the questions: what to work on",
    details: [
      "After the voice questions, a new \u201cWhat to work on\u201d section revises the possible hard words with the answers.",
      "Words to practise, most important first: words whose meaning wasn't known, then words from sentences that weren't understood, then words that were understood but hard to read, then words the buddy didn't ask about.",
      "Small words like \u201ca\u201d, \u201cthe\u201d or \u201cer\u201d are left out of that list: they were only flagged by a stop or the speech recognition. When they matter, their sentence is listed instead.",
      "Areas to improve: the story questions that weren't answered right (with the buddy's reason), sentences to read again together, words to explain, and the reading flow with the longest stops. Plus what went well.",
      "It updates when you change a result, and the CSV has two new columns: words to practise and areas to improve.",
      "\u201cThe reading flowed\u201d now only counts slow words and stops before a word, not words the speech recognition wasn't sure about.",
    ],
  },
  {
    time: "2026-11-29T20:09:12Z",
    title: "Questions by voice: does she understand what she reads?",
    details: [
      "After reading, press “▶ Fragen starten”: a voice buddy asks a few questions out loud and the child answers by talking, in German, Italian or English. It takes about two minutes. On the Speech test you can try it yourself in English with the Mia story.",
      "First two questions about the whole story, the same for every child (“Tell me briefly what happens” and one “why” question). These catch reading fast without understanding, like when you read the German story without speaking German.",
      "Then up to three questions about the places where the reading was hard: what a slow or hard word means, or a simple question about a sentence where she stopped.",
      "The buddy judges each answer right, partly or not yet, with a short reason in English, and shows you the question and the answer in English. It never tells the child whether an answer was right. If you disagree, change the result.",
      "The results start with one line that combines reading and understanding, for example “Read fluently but didn't understand the story”. The tables and CSV have a new “Understood?” column.",
      "Reading check: the voice questions are now the main questions. “Use the click questions instead” brings back the multiple-choice ones, for example without a microphone.",
      "“% recognised” is now called “Words heard” and moved to the end: it only shows that the words were said, not that they were understood.",
      "“The reading flowed” no longer counts the normal pause after a full stop.",
      "Privacy: the conversation runs on ElevenLabs; no audio is kept, and the written conversation is deleted there after 30 days. Results stay in your browser.",
    ],
  },
  {
    time: "2026-11-29T10:19:55Z",
    title: "Reader name, for testing with different children",
    details: [
      "Both pages have a Reader box: type the child's first name or a nickname before they read. It keeps the last name used, so you only change it when the child changes.",
      "Every attempt and reading check is saved with the reader's name. The tables have a Reader column and a Show menu to see one child at a time, and the CSV includes the name.",
      "The Reading check's wording no longer assumes your daughter is the reader.",
    ],
  },
  {
    time: "2026-11-29T10:14:37Z",
    title: "Speech test: a short story about Mia the unicorn",
    details: [
      "The speech test text is now a little story instead of four separate sentences: Mia the unicorn helps her friend Hoppel the bunny get his ball out of the stream.",
      "Six simple sentences (54 words) in three short paragraphs, in German and in English.",
      "It's a different story from the Reading check texts, so those stay new for her.",
      "The unicorn is called Mia because it has only one spelling: with \u201cLilli\u201d, Scribe sometimes wrote \u201cLilly\u201d and marked the name as a hard word.",
    ],
  },
  {
    time: "2026-11-29T10:00:36Z",
    title: "Speech test: one text instead of four sentences",
    details: [
      "The four sentences are now shown together as one short text, read in one go with one recording. The ◀ ▶ buttons are gone.",
      "The results compare the whole text word by word, and the timeline is drawn one row per sentence.",
      "A recording on this page can now last up to 3 minutes.",
      "Attempts saved before this change are still listed.",
    ],
  },
  {
    time: "2026-11-29T09:01:00Z",
    title: "Works on phones and tablets",
    details: [
      "All pages fit a phone screen: nothing scrolls sideways, and buttons, links and fields are big enough to tap with a finger.",
      "Reading check: while she reads, the Record / Stop button stays at the bottom of the screen, so she never has to scroll to stop.",
      "Word timelines wrap onto several lines on a phone, on a fixed time scale, so a slow word is still visibly longer.",
      "Speech test: the comparison shows each service's score with the words underneath, at full width.",
      "Use the Vercel address on the phone: the microphone only works on a secure (https) address.",
    ],
  },
  {
    time: "2026-11-29T08:25:48Z",
    title: "Reading check: the whole text in one go",
    details: [
      "She now reads the benchmark text as one passage: the four paragraphs are on one screen, with one Record and one Stop, then the questions.",
      "A recording on this page can last up to 4 minutes, enough for a slow reader.",
      "The results show the whole reading, with the timeline drawn one row per paragraph. Pauses between paragraphs count as pause time but don't mark a word as hard.",
      "Reading checks done in the old page-by-page way are no longer listed, because the two ways aren't measured the same.",
    ],
  },
  {
    time: "2026-11-28T09:48:03Z",
    title: "English for you on the Reading check",
    details: [
      "While she reads and answers, a “Show English for me” button shows the page, the questions and the answer choices in English, below her German.",
      "It starts hidden each time, because she speaks English and seeing it could help her understand the German.",
      "Before starting, “Read the text in English first” shows the whole story and the questions, with the right answers marked.",
      "The results now list each question in German and English, the right answer, and whether she got it right first time.",
    ],
  },
  {
    time: "2026-11-28T08:32:15Z",
    title: "Reading check page for the benchmark texts",
    details: [
      "New “Reading check” page, linked at the top: she reads this season's benchmark text one page at a time, then answers the three questions by clicking.",
      "Results for parents: words per minute, syllables per second, time spent in pauses, the longest pause, possible hard words, and a timeline for each page. Every reading check is listed, with a CSV export.",
      "The hero's name is left out of the timing. Chrome's own speech recognition isn't used on this page, so her voice only goes to ElevenLabs.",
      "Change for both pages: a pause at the end of a sentence no longer marks the next word as hard. It still counts as pause time.",
    ],
  },
  {
    time: "2026-11-27T21:42:33Z",
    title: "Draft benchmark texts for year 2",
    details: [
      "Three short German texts for autumn, winter and spring (about 62 words each), with English translations and three questions each.",
      "They follow the same pattern and are measured to be equally hard, so readings across the year can be compared.",
      "Status: draft v0.1, waiting for her teacher's check. Saved in the project as content/benchmarks/year-2.md.",
    ],
  },
  {
    time: "2026-11-27T21:37:30Z",
    title: "Spec: her languages",
    details: [
      "Her mother tongue is Italian; the family speaks Italian and English at home. Four years of German kindergarten, so she speaks German without problems.",
      "So her difficulty is reading, not speaking: turning written words into speech quickly enough, plus less common book words.",
      "Answered: she's in the Italian group at school, so German is her partner language.",
    ],
  },
  {
    time: "2026-11-27T21:34:08Z",
    title: "Spec: Berlin curriculum for her school",
    details: [
      "New “Curriculum basis” section, checked against Berlin's official documents.",
      "At her school, German is her partner language, with its own curriculum. Children learn to read in their first language first, so slow German reading in year 2 is expected.",
      "Target for the end of year 2: levels A and B, partly C. There's no official speed target for year 2.",
      "Benchmark texts for year 2: about 50–75 words, written to her curriculum, with separate sets for children with German as their first language.",
      "Three questions for her teacher added to the open questions.",
    ],
  },
  {
    time: "2026-11-27T21:18:18Z",
    title: "Spec: we write the benchmark texts",
    details: [
      "Decided: we write the benchmark texts ourselves.",
      "Rules added: three texts per school year (autumn, winter, spring), the length of a daily story, simple words, a slot for the hero's name and 2–3 questions.",
      "A native German speaker checks each text first, and a text never changes once a child has read it.",
    ],
  },
  {
    time: "2026-11-27T21:16:39Z",
    title: "Spec: peer baseline planned for later",
    details: [
      "Once enough children use the app, their fluency can be compared with children of the same school year and native language, reading the same benchmark texts.",
      "Child profiles will record birth month and year, school year, native language and type of school from the start, so this data exists when it's needed.",
      "The monthly check becomes a set of fixed benchmark texts, the same for every child in a school year.",
      "Privacy rules: parents opt in, only anonymous group figures, and no group small enough to recognise a child. No changes to the test page.",
    ],
  },
  {
    time: "2026-11-27T21:12:36Z",
    title: "Hard words marked in the fluency chart",
    details: [
      "Every possible hard word is now orange in the fluency chart, the same words as in the list below it.",
      "Each orange block says why: “slow”, “pause” (stopped before it) or “unclear” (not recognised by Scribe without hints).",
    ],
  },
  {
    time: "2026-11-27T21:10:21Z",
    title: "“What's new” page",
    details: [
      "This page: every change with the time it was pushed.",
      "The top of the page shows which version is live and when it was built, so you can check that Vercel has the latest change.",
    ],
  },
  {
    time: "2026-11-27T21:05:32Z",
    title: "Fluency is now the main measure",
    details: [
      "A timeline for each attempt: one block per word, as wide as the time it took. Slow words are orange, pauses are dotted gaps.",
      "Sentence fluency: words per minute, syllables per second, share of time spent in pauses, and the longest pause.",
      "Slow words are judged per syllable, against the reader's usual pace in that sentence.",
      "“Finished reading?” check: Scribe with hints heard at least 80% of the words, including the last one.",
      "The spec now describes fluency as the main thing the app measures.",
    ],
  },
  {
    time: "2026-11-27T20:35:09Z",
    title: "Possible hard words",
    details: [
      "Each attempt lists words that may be hard: not recognised, slow, or with a pause before them.",
      "Spec updated: Scribe checks that she finished the page and shows where she struggled, replacing the “spoke long enough” check.",
    ],
  },
  {
    time: "2026-11-27T19:59:52Z",
    title: "English mode",
    details: [
      "A Deutsch / English switch at the top. The English sentences are translations of the German ones, so you can try the page yourself.",
      "Scribe and the browser listen in the chosen language.",
    ],
  },
  {
    time: "2026-11-27T19:43:12Z",
    title: "Ready for Vercel",
    details: [
      "Recordings are limited to 4 MB, under Vercel's 4.5 MB upload limit. A 2-minute recording is about 0.5 MB.",
    ],
  },
  {
    time: "2026-11-27T14:35:29Z",
    title: "Speech test page (milestone 1)",
    details: [
      "Four short German sentences, a Record / Stop button and playback.",
      "Each recording is checked by Scribe with and without hints, and by Chrome's own speech recognition.",
      "Recognised words in green, missed words in red, % recognised, reading time and pauses.",
      "A note per attempt, and a table of all attempts with CSV export.",
    ],
  },
  {
    time: "2026-11-27T14:18:50Z",
    title: "Project spec added",
    details: ["SPEC.md: the concept and build plan for the reading app."],
  },
];
