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
    time: "2026-12-05T17:33:01Z",
    title: "Steadier reading checks, and the map opens a little faster",
    details: [
      "If the internet drops for a moment while a reading is being sent to be checked, or ElevenLabs is busy, the app now sends the same recording again by itself, up to 2 more times. Before, the check failed straight away and she had to read the passage again.",
      "A check that gets no answer now stops after one minute with the message \"The check took too long\", and the buttons work again (\"Record the reading again\" is there). Before, the screen could stay on \"Checking the reading…\" for several minutes.",
      "Recordings are now less than half the size: a one-minute reading is about 270 KB instead of about 600 KB, so it is sent faster on a slow connection. The same real reading, checked both ways, gave exactly the same 109 words.",
      "If the app is open in two tabs or windows of the same browser, saving in one tab no longer erases what the other tab saved, such as a finished stop. Each tab now shows the other tab's progress without reloading.",
      "The story map opens a little faster: the word cards and their pictures now load just after the map appears, instead of before it. The first download is about a tenth smaller.",
      "Export CSV now keeps the file ready for a minute after the tap. Safari on an iPad or iPhone asks before it downloads, and the file could be gone by the time it asked.",
      "Two rare cases on the app's server now give a clear error instead of crashing: a request from a page with no proper address, and an answer from ElevenLabs that can't be read.",
    ],
  },
  {
    time: "2026-12-05T16:17:24Z",
    title: "Results: the right stop for a word that came back",
    details: [
      "In the grown-ups' results, the \"New or earlier\" column says which stop a word came back from. For a word she had a card for before and that was hard for her again in this stop's reading, it named this stop instead. For example, at stop 3 \"der Fluss\" said \"Earlier (stop 3)\", though it came from stop 2. It now names the stop it came back from: \"Earlier (stop 2)\".",
      "This also corrects the journeys you already have: nothing saved has changed, only how it is shown.",
    ],
  },
  {
    time: "2026-12-05T16:03:07Z",
    title: "Word cards: long Italian words stay whole",
    details: [
      "On the Italian cards, a long word like \"completamente\" or \"all'improvviso\" could be split in the middle, with the end of the word on the next line. Now every Italian word stays whole: on a phone the three Italian words go one under the other, and on a tablet or computer a card with a long word uses slightly smaller letters.",
      "On a small phone, after she taps the right answer, the page now scrolls down by itself so that \"Super!\", the sentence and the \"Weiter\" button are on the screen. After \"Weiter\", if the next card starts above the screen, it scrolls back up to it. If the device is set to reduce motion, it jumps there without the smooth slide.",
    ],
  },
  {
    time: "2026-12-04T22:24:26Z",
    title: "Word cards: fixes after the final check",
    details: [
      "A word she already had a card for that is hard for her again now keeps coming back at later stops, like a word she missed. Before, if it didn't fit in that stop's 3 cards, or the cards were skipped, it could be forgotten. A word waiting from an earlier stop that is hard again now also gets its card sooner.",
      "The sentence under a card is now always a whole sentence. Before, a word like \"ruft\" or \"Eichhörnchen\" in „Ich kenne den Weg!“, ruft das Eichhörnchen. showed only \", ruft das Eichhörnchen.\".",
      "In the results, a stop left during its word cards no longer says \"The questions haven't been asked yet\". It now says the word cards aren't finished yet and continue when she opens the stop again.",
      "Two cards gave the answer away: on \"der Rücken\" and \"leuchtet\" the right picture was the only one with a story character. Their other pictures now show the friends too (Flocke walking and the owl looking closely; the squirrel waving and the owl among the flowers).",
    ],
  },
  {
    time: "2026-12-04T22:03:08Z",
    title: "Word cards, step 12: all the pictures are drawn",
    details: [
      "The last 13 pictures are in, for the Schneeberg and the big tree: Flocke sinking deep into the snow, the owl snuggled into her mane, the valley, the giant tree, the owl flapping and landing in the snow, the soft pillow, the evening sky, a child waving, the party in the tree, the glow-worms dancing, the map of the journey and all the friends together.",
      "All 114 pictures are now drawn, so every word card can come up for her. You can see them all on the \"Word cards\" page (under the map, \"see all word cards\").",
    ],
  },
  {
    time: "2026-12-04T10:42:02Z",
    title: "Word cards, step 11: the pictures for stops 3 to 5",
    details: [
      "35 more pictures are drawn for the waterfall, the rope bridge and the cave: the glass of water, the logs, the nuts, the splashing and sparkling water, the owl holding on to Flocke's mane, Flocke slipping, shaking herself dry and tripping over a stone, the wobbling bridge, the swing, the song, the glow-worm shining, the numbers 1, 3, 10 and 100, the rainbow, the icicles and the wind.",
      "They are all on the \"Word cards\" page. The cards of stops 1 to 5 can now come up; the last pictures, for stops 6 and 7, come next.",
    ],
  },
  {
    time: "2026-12-04T10:36:28Z",
    title: "Word cards, step 10: the pictures for stops 1 and 2",
    details: [
      "57 new pictures are drawn, in the style of the samples: everything the cards of the meadow and the forest need (the night, the storm, the elephant, the wet owl, Flocke running, standing, yawning, listening and afraid on the bridge, the squirrel jumping and waving, Mama Eule, the glow-worms, and more).",
      "You can see them all on the \"Word cards\" page (under the map, \"see all word cards\"). The cards of stops 1 and 2 can now come up for her; the pictures for stops 3 to 7 come next.",
    ],
  },
  {
    time: "2026-12-04T10:21:18Z",
    title: "Word cards, step 9: the cards in the results",
    details: [
      "In the results under the map, open a stop and go to \"What to work on\": a new \"Word cards\" table lists each card she got at that stop: the word, whether it was new or came back from an earlier stop, pictures or Italian words, and how it went (right first time, how many tries, or not answered). It also says when a grown-up skipped the cards.",
      "The CSV export has two new columns after \"questions_skipped\": \"cards\" (each word with the same details) and \"cards_right_first_try\" (for example \"2 of 3\"). Both are empty for stops without cards.",
    ],
  },
  {
    time: "2026-12-04T10:18:27Z",
    title: "Word cards, step 8: the cards come after the buddy",
    details: [
      "On the story map, after the questions with the voice buddy (or after \"Skip the questions\"), she now gets up to 3 word cards with her own hard words from that stop, before the stars. The steps at the top now read \"Lesen · Fragen · Wörter · Fertig\".",
      "From the second stop on, a word from an earlier stop comes back when it's due: one she got wrong or needed help with comes first. If she has no hard words at a stop and nothing is due, the cards are left out.",
      "If she leaves in the middle of the cards, she comes back to the same card. Grown-ups can press \"Skip the cards\" under the cards to go straight to the stars.",
      "For now only the cards with Italian words and the cards whose three pictures are already drawn can come up; the others come once their pictures are drawn in the next steps.",
    ],
  },
  {
    time: "2026-12-04T10:13:38Z",
    title: "Word cards, step 7: the card screen",
    details: [
      "The screen the child will see is built, following the samples you approved: \"Welches Bild passt?\", the word large at the top, three big pictures (or three Italian words) in a row. A wrong pick fades and says \"Schau noch mal!\"; the right one turns green with a tick, the word is spoken, and \"Super!\", a button to hear the word again, the story sentence and \"Weiter\" appear.",
      "Nothing visible changes in the app yet: the next step puts the cards after the buddy.",
    ],
  },
  {
    time: "2026-12-04T10:11:39Z",
    title: "Word cards, step 6: a page with every word card",
    details: [
      "New grown-ups' page \"Word cards\": every card of the journey, stop by stop, with its word in German, English and Italian and its three pictures (the right one marked) or its three Italian words. It's linked from \"For grown-ups\" under the map (\"see all word cards\").",
      "The nine sample pictures you approved are in (the mountain, the squirrel, the shivering owl and their other pictures). The other pictures still show a grey box saying what they will show; they are drawn in the coming steps, and a card only comes up for her once its three pictures are drawn.",
    ],
  },
  {
    time: "2026-12-04T10:07:59Z",
    title: "Word cards, step 5: the word sounds",
    details: [
      "Every word card now has its sound, in German and (for the English version) in English: 365 short recordings in the voice buddy's voice, a little slower than the buddy speaks. They were made once with ElevenLabs (about 2,500 characters of text to speech) and are kept with the app, so nothing is sent to ElevenLabs while she plays and the words play straight away.",
      "To check them, 20 of the sounds were played back through ElevenLabs' speech to text, and every one came back as the right word (for example \"Die Glühwürmchen\", \"Hält sich fest\", \"Der Wind\").",
      "Nothing visible changes in the app yet.",
    ],
  },
  {
    time: "2026-12-04T10:04:53Z",
    title: "Word cards, step 4: the cards are saved with the journey",
    details: [
      "Groundwork: each stop of a saved journey can now keep its word cards, and a stop counts as finished after its cards rather than after the buddy. Recording a stop again clears its answers and its cards.",
      "Journeys saved before this change keep working: their finished stops simply have no cards.",
      "Nothing visible changes in the app yet.",
    ],
  },
  {
    time: "2026-12-04T10:03:14Z",
    title: "Word cards, step 3: choosing the cards for a stop",
    details: [
      "The rules that pick each stop's cards are written and tested: at most 3 cards; at the first stop up to 3 of her new hard words; from the second stop up to 2 new words plus 1 earlier word when one is due (missed words first), with earlier words filling the gap when there are fewer new ones.",
      "A word she missed keeps coming back until she gets it right on the first try; a word she got right comes back once. The order of the three choices is mixed when the cards are chosen and kept, so coming back later shows the same card.",
      "Nothing changes in the app yet.",
    ],
  },
  {
    time: "2026-12-04T10:00:44Z",
    title: "Word cards, step 2: every word of the story has a card",
    details: [
      "Every longer word of all 7 stops, in German and in English, now has exactly one word card: 208 cards in all. 107 of them use pictures (114 pictures to draw, counting the pictures used only as the wrong choices); 101 use three Italian words, for words that can't be drawn, like \"plötzlich\", \"endlich\" or \"wirklich\".",
      "You (and the teacher) can read the whole list, stop by stop, in content/journeys/flocke-cards.md: each word in German, English and Italian, what its picture shows, and its two other pictures or Italian words. Tell me anything you'd like changed.",
      "There are more Italian cards than the about 60 in the plan, because the English version of the story needs cards for small words too (\"there\", \"then\", \"don't\"), and a few German words would have needed a picture almost the same as another one (\"scheint\" and \"die Sonne\", \"sieht\" and \"schaut\"), so they get Italian words instead.",
      "Nothing changes in the app yet.",
    ],
  },
  {
    time: "2026-12-04T09:49:13Z",
    title: "Word cards, step 1: the shape of the word list",
    details: [
      "The first building block of the word cards: how each word's card is written down (the word to show and say, its picture and two other pictures, or its Italian word and two other Italian words), with the three sample words (der Berg, das Eichhörnchen, zittert).",
      "Nothing changes in the app yet.",
    ],
  },
  {
    time: "2026-12-04T09:45:57Z",
    title: "Word cards: build plan written (waiting for your OK)",
    details: [
      "The step-by-step build plan for the word cards is written, in 12 steps: the word list, choosing the cards, saving them with the journey, the word sounds, a grown-ups' page with every card, the card screen, the cards after the buddy, the results for grown-ups, and then the pictures in three batches.",
      "The three sample cards you approved are saved with the project, so the pictures in the app match them.",
      "Nothing changes in the app yet.",
    ],
  },
  {
    time: "2026-12-04T09:33:49Z",
    title: "Word cards plan approved",
    details: [
      "You approved the word cards plan. Next: the step-by-step build plan. Nothing changes in the app yet.",
    ],
  },
  {
    time: "2026-12-04T09:22:54Z",
    title: "Word cards plan: at most 3 cards per stop",
    details: [
      "The plan now has at most 3 word cards after each stop, each with 3 pictures (or 3 Italian words) to choose from.",
      "At the first stop, up to 3 of her new hard words. From the second stop on, up to 2 new words plus 1 word from an earlier stop whenever one is due, starting with the ones she missed. If she has fewer new words, earlier words fill the gap.",
      "Nothing changes in the app yet.",
    ],
  },
  {
    time: "2026-12-03T21:31:18Z",
    title: "Word cards plan written (waiting for your OK)",
    details: [
      "A written plan for the word cards: after the buddy's questions at each stop of the story map, she gets picture cards with her own hard words from that stop. Each card shows the word and three pictures; when she taps the right one she hears the word and sees the sentence from the story. Words she missed come back at later stops.",
      "Every word that can be drawn gets a picture in the story map's style (about 130 for the whole story); the words that can't be drawn (about 60, like “plötzlich”) get three Italian words to choose from instead.",
      "Nothing changes in the app yet. Next: your OK on the plan, then the step-by-step build plan.",
    ],
  },
  {
    time: "2026-12-02T18:35:04Z",
    title: "Story map: words turn green as she reads them",
    details: [
      "While she reads a stop of the story map, each word turns green once she has read it, so she can see where she is and doesn't lose her place.",
      "It follows her reading with ElevenLabs' live speech recognition. It only moves forward: repeating a word, saying \u201c\u00e4hm\u201d or going back to an earlier word never moves the green back or jumps ahead; a word she misreads or skips turns green as soon as she reads on; if she skips a whole line it finds her again.",
      "The green words stay after \u201cStopp\u201d and clear when you record the reading again. The results (speed, hard words, questions) still come from the normal recording, exactly as before.",
      "Not on the Reading check, so its readings stay comparable with the earlier ones.",
      "No audio is kept. The live recognition is extra ElevenLabs speech-to-text use while she reads (about the length of the reading). If it doesn't work (no connection), the words just don't change colour and everything else works as before.",
    ],
  },
  {
    time: "2026-12-02T18:14:11Z",
    title: "Story map: the story fits on one screen, Read aloud on top, and other fixes",
    details: [
      "While she reads (a stop of the story map or the Reading check), the whole story now fits on one screen, so she doesn't have to scroll: the text is made as large as the screen allows, on phones, tablets and computers. Only on a very small screen does the page still scroll.",
      "The big \u201cVorlesen\u201d (Read aloud) button is now above the story instead of below it, and so are \u201cWeiter zu den Fragen\u201d and \u201cRecord the reading again\u201d. On a computer the place picture sits next to the button; on a phone it is left out to give the text more room.",
      "The map's place names (\u201cH\u00f6hle\u201d, \u201cGro\u00dfer Baum\u201d) were cut off on phones and tablets; every name is now fully visible at every screen size. When the journey is finished, the map on a phone now opens at the big tree, where Flocke is, instead of at the meadow.",
      "A journey now needs the reader's name: with an empty Reader box, \u201cLos geht\u2019s\u201d asks for the name first instead of starting a journey nobody could find again. Under \u201cFor grown-ups\u201d, \u201cJourneys in this browser\u201d lists every saved journey (reader, language, how far); click one to show it. This also brings back journeys started without a name.",
      "\u201cStart the journey again\u201d is now there at any time, not only at the end. If the journey isn't finished it asks first; the results so far stay in the list.",
      "Flocke is no longer counted as a hard word (names never are): in the hard-word count, the Reading tab, the \u201creading flowed\u201d judgment and the CSV.",
      "The story map's CSV now has all the columns of the old speech test (the text, timings of every word, pauses, what Scribe heard and more), plus the stop and its place.",
      "Smaller fixes: after stop 7 the stars screen says the little owl is with her mama and the last questions come next; tapping \u201cVorlesen\u201d twice quickly no longer starts two recordings; the grown-ups' note before a stop's questions says they are about this part of the story.",
    ],
  },
  {
    time: "2026-12-01T18:01:01Z",
    title: "Story map: the final questions and the celebration",
    details: [
      "After stop 7, “Letzte Fragen” at the big tree now works: the buddy asks 3 questions about the whole story (tell it briefly, who helped Flocke and the little owl on the way, why Flocke made the journey).",
      "Then a celebration screen (“Ihr habt es geschafft! Die kleine Eule ist wieder zu Hause.”), and the map shows the journey as finished, with a star on the big tree.",
      "Once the journey is finished, “Start the journey again” under “For grown-ups” starts a new journey at stop 1. The finished journey's results stay in the list.",
      "If the buddy can't run, “Skip the questions” works here too: the journey is finished without the final questions, and the results show them as skipped. Leaving during the final questions pauses them, as at the stops.",
      "The README and the concept (SPEC.md) now describe the story map.",
    ],
  },
  {
    time: "2026-12-01T17:49:42Z",
    title: "Story map: results for grown-ups",
    details: [
      "Under the map, \u201cFor grown-ups\u201d now lists each stop the child has read, with the date, words per minute, whether it was understood and the number of hard words. Click a stop to see its results page with the four tabs.",
      "When the journey is finished, the answers to the final questions appear as their own entry.",
      "\u201cExport CSV\u201d downloads one row per stop for the current reader and language.",
    ],
  },
  {
    time: "2026-12-01T17:25:24Z",
    title: "Story map: leaving during the questions pauses the stop",
    details: [
      "If you press \u201cBack to the map\u201d while the buddy is asking questions, the stop now stays open: next time it starts with the questions again. Before, it counted the stop as finished with only some answers.",
      "The old Mia readings under \u201cEarlier speech tests\u201d can only be looked at now, not changed.",
    ],
  },
  {
    time: "2026-12-01T17:16:32Z",
    title: "The Speech test is now a story map",
    details: [
      "The first page is now \u201cStory map\u201d: the story \u201cFlocke und die kleine Eule\u201d across an illustrated landscape with 7 stops.",
      "At each stop she reads the passage (one recording), the buddy asks a few questions about that stop, then stars and back to the map, where the next stop opens. The map remembers each reader's progress in this browser.",
      "If the buddy can't run, a grown-ups' \u201cSkip the questions\u201d finishes the stop. Switching the Reader name shows that child's own journey. There is also an English version.",
      "The old Mia readings are under \u201cEarlier speech tests\u201d at the bottom.",
      "Still to come: the final questions at the big tree and the end celebration, and the results list for grown-ups.",
    ],
  },
  {
    time: "2026-12-01T16:59:19Z",
    title: "Story map: the landscape is drawn (not shown yet)",
    details: [
      "The illustrated map for the story is built: meadow, forest, waterfall, rope bridge, cave, snowy mountain and the big tree, with the 7 stops and Flocke at today's stop. It appears on the Speech test page in the next step; the app looks the same for now.",
    ],
  },
  {
    time: "2026-12-01T16:42:58Z",
    title: "Behind the scenes: Reading check screens made reusable",
    details: [
      "The Reading check's reading and stars screens were moved into shared pieces so the story map can use them too. Nothing looks or works differently.",
      "Fixed a small leftover: if you leave the reading screen while recording, the 4-minute timer no longer fires in the background.",
    ],
  },
  {
    time: "2026-12-01T16:35:45Z",
    title: "Story map: groundwork (nothing visible yet)",
    details: [
      "Behind the scenes, the story \u201cFlocke und die kleine Eule\u201d is written (7 stops, German and English, with the buddy's questions), and the app can now remember how far each reader got. The map and the new screens come next; the app looks the same for now.",
      "You can read the story in content/journeys/flocke.md in the project.",
    ],
  },
  {
    time: "2026-12-01T14:40:01Z",
    title: "Story map plan: landscape map, and the build plan",
    details: [
      "The story map will use the illustrated landscape (Map A), on the green background; on phones the landscape scrolls sideways and opens at today's stop.",
      "Added the step-by-step build plan. Nothing changes in the app yet.",
    ],
  },
  {
    time: "2026-12-01T14:36:18Z",
    title: "Story map plan approved",
    details: [
      "You approved the story map plan, with the map on a green background like the landscape mockup. Next: the step-by-step build plan. Nothing changes in the app yet.",
    ],
  },
  {
    time: "2026-12-01T14:34:04Z",
    title: "Story map plan: no daily limit",
    details: [
      "The plan now says there is no limit of stops per day: after each stop she's back on the map and can carry on; you decide when it's enough. Still only a plan, nothing changes in the app.",
    ],
  },
  {
    time: "2026-12-01T14:33:20Z",
    title: "Plan for the story map (not built yet)",
    details: [
      "Added the draft plan for turning the Speech test into a story journey: \u201cFlocke und die kleine Eule\u201d, 7 stops on a map, one or two stops a day, a buddy after every stop and a final buddy at the end.",
      "Nothing changes in the app yet. The plan is in docs/superpowers/specs and waits for your approval.",
    ],
  },
  {
    time: "2026-12-01T14:09:08Z",
    title: "Reading check in English",
    details: [
      "The Reading check has a Deutsch / English switch when you start. In English you read the English version of the text, the buddy asks its questions in English, and the click questions and buttons are in English (Read aloud, Stop, On to the questions, Done).",
      "It's meant for you to try the reading check yourself. Her real checks stay in Deutsch, and only those are compared over time.",
      "English readings are marked \u201cEnglish\u201d in the list, on the results and in the CSV (new \u201clanguage\u201d column).",
    ],
  },
  {
    time: "2026-11-30T16:56:56Z",
    title: "Easier word questions, and a clickable Hard places tile",
    details: [
      "The buddy no longer asks \u201cWhat is a friend?\u201d: children can't define words, even ones they know well. It now asks about the word through the story (\u201cWer ist der Freund in der Geschichte?\u201d), through everyday life (\u201cWo hat ein Pferd eine Mähne?\u201d), or for the word in Italian or English. Tested with the real buddy and a pretend child.",
      "Click the Hard places tile in the Overview to see each hard place: the word or sentence, why it was hard, what the buddy asked, the answer (in English too) and the result. Before the questions it shows the places the buddy will ask about.",
      "The other tiles can be clicked too: Whole story opens the answers, Reading speed and Finished reading open the Reading tab.",
    ],
  },
  {
    time: "2026-11-30T16:37:28Z",
    title: "New look: child screens and a feedback page with tabs",
    details: [
      "The app now looks like the designs in Claude Design, on phones and computers.",
      "Child screens: the story in a large, calm card with easier-to-read letters, and one big German button per step: \u201cVorlesen\u201d, \u201cStopp\u201d, \u201cWeiter zu den Fragen\u201d, \u201cFragen starten\u201d, \u201cFertig\u201d. While recording, the card turns light red and shows a sound bar and a timer.",
      "Reading check: a step bar at the top shows Lesen \u2192 Fragen \u2192 Fertig. \u201cShow English\u201d and \u201cStop the reading check\u201d moved to a \u201cFor grown-ups\u201d area in the top bar, away from the child's buttons.",
      "The voice buddy has a face: blue with an open mouth while it talks (\u201cHör gut zu \u2026\u201d), green with a microphone while it listens (\u201cJetzt bist du dran!\u201d). Dots show which question it's on. At the end: three stars and \u201cSuper gemacht!\u201d.",
      "Results for grown-ups have four tabs: Overview (summary, four result tiles, what went well, next steps), What to work on, Answers and Reading (timings, hard words, playback, words heard).",
      "The summary line now also says when the story was understood overall but the hard places weren't.",
      "The app's name in the top bar is a working name, \u201cLesebuddy\u201d, until you choose one.",
    ],
  },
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
