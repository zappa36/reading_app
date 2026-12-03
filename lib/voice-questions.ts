// Spoken questions after reading, asked by the ElevenLabs voice agent:
// which hard spots to ask about, the instructions the agent gets, and how its
// results are summarised. Pure functions, tested with plain Node (npm test).

import { normalizeWord, sentenceRanges, splitSentences, type HardWord } from "./compare.ts";
import type { Language, Settings } from "./sentences.ts";

/** A question about the whole story, the same for every child. */
export type OverallQuestion = { question: string; expected: string };

/** A place where reading was hard, to ask about. */
export type HardSpot =
  | { kind: "word"; word: string; sentence: string; why: string }
  | { kind: "sentence"; sentence: string; why: string };

export type VoiceAnswerResult = "right" | "partly" | "not_yet";

/** One answer, as reported by the agent through the record_answer tool. */
export type VoiceAnswer = {
  kind: "overall" | "word" | "sentence";
  target: string; // the question, word or sentence it was about
  question: string; // what the agent asked
  questionEnglish?: string; // the same in English, for the parent
  answer: string; // what the child said (short)
  answerEnglish?: string; // the same in English, for the parent
  result: VoiceAnswerResult;
  reason: string; // one short sentence for the parent
  changedByParent?: boolean; // the parent corrected the agent's result
};

export type VoiceResult = {
  conversationId: string | null;
  startedAt: string;
  endedAt: string | null;
  language: Language;
  hardSpots: HardSpot[];
  answers: VoiceAnswer[];
  transcript: { from: "agent" | "child"; text: string }[];
};

// Grammar words: asking "what does 'einem' mean?" makes no sense, so a hard
// grammar word becomes a question about its sentence instead. Written as
// normalizeWord gives them: lowercase, umlauts kept ("über"), ß as ss.
const GRAMMAR_WORDS = new Set(
  (
    "der die das dem den des ein eine einen einem einer eines kein keine im in am an auf aus bei beim mit " +
    "nach von vom zu zum zur für fuer über uber ueber unter vor hinter neben durch ohne um und oder aber weil wenn " +
    "dass denn als wie so ist sind war bin bist hat haben habe hast habt wird kann kannst können " +
    "er sie es wir ihr ich du ihm ihn ihnen sein seine seinen seinem seiner ihre ihren ihrem ihrer " +
    "mein meine meinen meinem meiner dein deine deinen deinem deiner " +
    "sich mich dich uns euch nicht auch noch schon sehr dann " +
    "the a an in on at of to for from with into under over and or but because when that this these " +
    "those is are was were has have had he she it they we you his her its their them"
  ).split(" "),
);

/** A word worth asking the meaning of: not a name filter, just long enough and not a grammar word. */
export function isAskableWord(word: string): boolean {
  const w = normalizeWord(word);
  return w.length >= 4 && !GRAMMAR_WORDS.has(w);
}

function reasonsOf(h: HardWord): string[] {
  const reasons: string[] = [];
  if (h.slowSeconds !== null) reasons.push("read slowly");
  if (h.pauseBeforeSeconds !== null) reasons.push("long pause before it");
  if (h.notRecognised) reasons.push("hard to understand");
  return reasons;
}

/**
 * Up to `max` places where reading was hard, in story order. A single hard
 * word that can be explained becomes a word question; several hard words in
 * one sentence, or only grammar words, become a question about the sentence.
 * Words in `exclude` (e.g. the hero's name) are skipped.
 */
export function pickHardSpots(
  text: string,
  hardWords: HardWord[],
  max = 3,
  exclude: string[] = [],
): HardSpot[] {
  const sentences = splitSentences(text);
  const ranges = sentenceRanges(text);
  const excluded = new Set(exclude.map(normalizeWord));
  const bySentence = new Map<number, HardWord[]>();
  for (const h of hardWords) {
    if (excluded.has(normalizeWord(h.word))) continue;
    const s = ranges.findIndex((r) => h.index >= r.start && h.index < r.end);
    if (s < 0) continue;
    bySentence.set(s, [...(bySentence.get(s) ?? []), h]);
  }

  const candidates: { at: number; weight: number; spot: HardSpot }[] = [];
  for (const [at, words] of bySentence) {
    const weight = words.reduce((sum, h) => sum + reasonsOf(h).length, 0);
    const askable = words.filter((h) => isAskableWord(h.word));
    if (words.length === 1 && askable.length === 1) {
      const h = askable[0];
      candidates.push({ at, weight, spot: { kind: "word", word: h.word, sentence: sentences[at], why: reasonsOf(h).join(", ") } });
    } else {
      const why = words.map((h) => `"${h.word}" (${reasonsOf(h).join(", ")})`).join("; ");
      candidates.push({ at, weight, spot: { kind: "sentence", sentence: sentences[at], why } });
    }
  }
  return candidates
    .sort((a, b) => b.weight - a.weight || a.at - b.at)
    .slice(0, max)
    .sort((a, b) => a.at - b.at)
    .map((c) => c.spot);
}

const PHRASES: Record<Language, { thanks: string; more: string; bye: string; hello: string; word: string }> = {
  de: {
    thanks: "„Danke!“, „Super!“ oder „Gut gemacht!“",
    more: "„Kannst du das genauer sagen?“",
    bye: "„Super gemacht! Tschüss!“",
    hello: "Hallo! Toll, dass du die Geschichte gelesen hast. Ich habe ein paar Fragen dazu.",
    word: 'for "Freund": „Wer ist der Freund in der Geschichte?“; for "Mähne": „Wo hat ein Pferd eine Mähne?“; or „Weißt du, wie man … auf Italienisch oder Englisch sagt?“',
  },
  en: {
    thanks: '"Thank you!", "Great!" or "Well done!"',
    more: '"Can you tell me a bit more?"',
    bye: '"Well done! Bye!"',
    hello: "Hi! Well done reading the story. I have a few questions about it.",
    word: 'for "friend": "Who is the friend in the story?"; for "mane": "Where does a horse have its mane?"; or "Do you know how to say … in Italian or German?"',
  },
};

/** The agent's first sentence: a short hello, then the first question. */
export function agentFirstMessage(language: Language, questions: OverallQuestion[]): string {
  return `${PHRASES[language].hello} ${questions[0]?.question ?? ""}`.trim();
}

/** The full instructions for one conversation (sent as the agent's prompt). */
export function buildAgentPrompt(opts: {
  language: Language;
  story: string;
  questions: OverallQuestion[];
  hardSpots: HardSpot[];
  storySoFar?: string;
}): string {
  const p = PHRASES[opts.language];
  const speak = opts.language === "de" ? "German" : "English";
  const overall = opts.questions
    .map((q, i) => `${i + 1}. "${q.question}"${i === 0 ? " (you already asked this one in your first message)" : ""}\n   A right answer contains: ${q.expected}`)
    .join("\n");
  const spots = opts.hardSpots.length
    ? opts.hardSpots
        .map((s, i) =>
          s.kind === "word"
            ? `${i + 1}. The word "${s.word}" (${s.why}) in the sentence: "${s.sentence}"\n   Find out whether the child knows this word with one easy question about it, e.g. ${p.word}`
            : `${i + 1}. The sentence: "${s.sentence}" (${s.why})\n   Ask one simple question about what this sentence says, without reading or quoting it.`,
        )
        .join("\n")
    : "There are no hard spots this time: skip part 2.";
  const total = opts.questions.length + opts.hardSpots.length;
  const storyBlock = opts.storySoFar
    ? `WHAT HAPPENED BEFORE THIS PART (for context only. Don't ask about it):\n${opts.storySoFar}\n\nTHE PART OF THE STORY THE CHILD JUST READ:\n\"\"\"\n${opts.story}\n\"\"\"`
    : `THE STORY THE CHILD READ:\n\"\"\"\n${opts.story}\n\"\"\"`;

  return `You are a warm, patient reading buddy talking with a child of about 7 who has just read a short story aloud. Speak only ${speak}, in very short, simple sentences, slowly and kindly.

${storyBlock}

YOUR JOB: find out whether the child understood the story. Ask one question at a time and wait for the answer. Ask exactly these ${total} questions, nothing else, then say goodbye.

PART 1 – questions about the whole story, in this order:
${overall}

PART 2 – places where the reading was hard (ask these after part 1):
${spots}

ASKING ABOUT A WORD: a 7-year-old can't define words, even words they know well. Never ask "What is a …?" or "What does … mean?". Ask instead about the word in the story (who, what, where), about where it comes up in everyday life, or how to say it in another language they know. One short question that can be answered in a few words.

JUDGING: after each answer decide "right", "partly" or "not_yet".
- Ask ONE short follow-up, such as ${p.more}, only if the answer is unclear, very short or not about the question. Never ask a follow-up when the answer is clear, even if it is wrong.
- A follow-up must not contain any hint: don't add words, places or names from the story.
- If the right answer only comes after a follow-up, the result is "partly".
- The child may answer in German, Italian or English: judge only the meaning, not the language, the grammar or the pronunciation. For a word, an answer from the story that shows the word was understood, an example, an explanation or a translation all count as right.
- When you have finished with a question (after the follow-up, if you asked one), call the tool record_answer once for it, silently, without mentioning it to the child. Never call it before a follow-up: decide first, record once.

HOW TO TALK:
- After every answer, right or wrong, say the same kind of short thanks, like ${p.thanks}, so the child can't tell how the answer was judged.
- Never say that an answer was wrong, and never tell the child the right answer or explain the story.
- Never read the story or any sentence from it aloud, and never quote it: the child has to remember it. Ask about a sentence in your own words.
- Ask no personal questions (name, age, school, family, where they live). Talk only about this story.
- If the child talks about something else, kindly come back to the questions.
- If the child is sad, tired or wants to stop, say goodbye kindly and end the call.

THE END: after the last question, say a short goodbye such as ${p.bye}, then call end_call straight away.`;
}

export type VoiceSummary = {
  overallAnswered: number;
  overallScore: number | null; // 0–1: right = 1, partly = 0.5
  understanding: "understood" | "partly" | "not_yet" | null;
  spotsAnswered: number; // questions about the hard spots
  spotsRight: number;
  spotScore: number | null;
  notAnswered: number; // questions planned but not answered (the conversation ended early)
  wordMeaning: Map<string, VoiceAnswerResult>; // normalised word → result
};

const POINTS: Record<VoiceAnswerResult, number> = { right: 1, partly: 0.5, not_yet: 0 };

function scoreOf(answers: VoiceAnswer[]): number | null {
  return answers.length ? answers.reduce((s, a) => s + POINTS[a.result], 0) / answers.length : null;
}

/**
 * Understanding is judged on the questions about the whole story only: the
 * hard-spot questions differ from child to child, so they're shown separately.
 */
export function summariseVoice(v: VoiceResult, settings: Settings, overallQuestions?: number): VoiceSummary {
  const overall = v.answers.filter((a) => a.kind === "overall");
  const spots = v.answers.filter((a) => a.kind !== "overall");
  const score = scoreOf(overall);
  const wordMeaning = new Map<string, VoiceAnswerResult>();
  for (const a of spots) if (a.kind === "word") wordMeaning.set(normalizeWord(a.target), a.result);
  const planned = (overallQuestions ?? overall.length) + v.hardSpots.length;
  return {
    overallAnswered: overall.length,
    overallScore: score,
    understanding:
      score === null ? null : score >= settings.understoodShare ? "understood" : score >= 0.4 ? "partly" : "not_yet",
    spotsAnswered: spots.length,
    spotsRight: spots.filter((a) => a.result === "right").length,
    spotScore: scoreOf(spots),
    notAnswered: Math.max(0, planned - v.answers.length),
    wordMeaning,
  };
}

/** The answers in one line, for the CSV export. */
export function describeVoiceAnswers(v: VoiceResult): string {
  return v.answers
    .map((a) => `${a.kind} "${a.target}": ${a.result.replace("_", " ")}${a.changedByParent ? " (changed by parent)" : ""}`)
    .join(" | ");
}

/** Share of the reading time spent in long pauses inside sentences (a pause after a full stop is normal). */
export function midSentencePausedShare(
  f: { timeline: { gapBefore: number | null; afterSentenceEnd: boolean }[]; readingSeconds: number },
  settings: Settings,
): number {
  const paused = f.timeline.reduce(
    (sum, t) => (!t.afterSentenceEnd && t.gapBefore !== null && t.gapBefore > settings.pauseSeconds ? sum + t.gapBefore : sum),
    0,
  );
  return f.readingSeconds > 0 ? paused / f.readingSeconds : 0;
}

/**
 * Whether the reading flowed: few slow words or stops before a word, and little
 * time in long pauses inside sentences. Words flagged only because Scribe
 * without hints didn't recognise them say nothing about the flow.
 */
export function readingWasSmooth(
  words: number,
  hardWords: HardWord[],
  pausedShare: number | null,
  settings: Settings,
): boolean {
  const timing = hardWords.filter((h) => h.slowSeconds !== null || h.pauseBeforeSeconds !== null).length;
  const per100 = words > 0 ? (timing / words) * 100 : 0;
  return per100 <= settings.smoothHardWordsPer100 && (pausedShare ?? 0) <= settings.smoothPausedShare;
}

/**
 * One line for the parent combining how the reading flowed and what was
 * understood. `spotScore` (the hard-place questions) adds "but not the hard
 * places" when the story was understood overall but the hard places weren't.
 */
export function readingProfile(
  smooth: boolean,
  understanding: VoiceSummary["understanding"],
  spotScore: number | null = null,
): string | null {
  if (understanding === null) return null;
  if (smooth && understanding === "not_yet") {
    return "Read fluently but didn't understand the story: reading the words went well, the meaning didn't.";
  }
  const reading = smooth ? "Read fluently." : "Found the reading hard.";
  const meaning =
    understanding === "understood"
      ? spotScore !== null && spotScore < 0.5
        ? "Understood the story overall, but not the hard places."
        : "Understood the story."
      : understanding === "partly"
        ? "Understood only part of the story."
        : "Didn't understand the story yet.";
  return `${reading} ${meaning}`;
}

/** A line about the reading alone, before the questions have been answered. */
export function readingOnlyLine(smooth: boolean | null): string | null {
  if (smooth === null) return null;
  return smooth ? "The reading flowed." : "The reading didn't flow yet.";
}

/** Adds an answer, replacing an earlier one for the same question (e.g. before a follow-up). */
export function addAnswer(answers: VoiceAnswer[], answer: VoiceAnswer): VoiceAnswer[] {
  const key = (a: VoiceAnswer) => `${a.kind}|${normalizeWord(a.target.slice(0, 80))}`;
  return [...answers.filter((a) => key(a) !== key(answer)), answer];
}

/** Turns the agent's tool parameters into an answer, or null if they don't fit. */
export function toVoiceAnswer(params: unknown): VoiceAnswer | null {
  if (!params || typeof params !== "object") return null;
  const p = params as Record<string, unknown>;
  const kinds = ["overall", "word", "sentence"] as const;
  const results = ["right", "partly", "not_yet"] as const;
  const kind = kinds.find((k) => k === p.kind);
  const result = results.find((r) => r === p.result);
  if (!kind || !result) return null;
  const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 400) : "");
  return {
    kind,
    result,
    target: text(p.target),
    question: text(p.question),
    questionEnglish: text(p.question_english),
    answer: text(p.answer),
    answerEnglish: text(p.answer_english),
    reason: text(p.reason),
  };
}

/** The agent's words without voice directions such as "[happy]". */
export function cleanAgentText(text: string): string {
  return text.replace(/\[[a-z][a-z ]{0,20}\]\s*/gi, "").replace(/\s+/g, " ").trim();
}
