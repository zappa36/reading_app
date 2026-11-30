// Tries the spoken-questions agent with a simulated child (ElevenLabs agent
// testing, text only) and prints the conversation, the answers it records and
// ElevenLabs' verdict. Useful after changing the instructions in
// lib/voice-questions.ts or the agent's settings.
//
//   ELEVENLABS_API_KEY=... node scripts/try-agent.mjs
//
// Optional: ELEVENLABS_AGENT_ID.

import { LANGUAGES } from "../lib/sentences.ts";
import { agentFirstMessage, buildAgentPrompt, pickHardSpots } from "../lib/voice-questions.ts";

const KEY = process.env.ELEVENLABS_API_KEY;
const AGENT_ID = process.env.ELEVENLABS_AGENT_ID || "agent_3801m8ep0vmnf13ry09tgevgkf8p";
if (!KEY) {
  console.error("Set ELEVENLABS_API_KEY first.");
  process.exit(1);
}

async function api(path, init = {}) {
  const res = await fetch(`https://api.elevenlabs.io${path}`, {
    ...init,
    headers: { "xi-api-key": KEY, "Content-Type": "application/json", ...init.headers },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${init.method ?? "GET"} ${path} → ${res.status}: ${text.slice(0, 800)}`);
  return text ? JSON.parse(text) : {};
}

const story = LANGUAGES.de.text;
const questions = LANGUAGES.de.questions;
// Pretend the reading showed pauses before "Mähne" and "Freund", and trouble in the "traurig … Bach" sentence.
const hardSpots = pickHardSpots(story, [
  { index: 9, word: "Mähne", slowSeconds: null, pauseBeforeSeconds: 1.6, notRecognised: false },
  { index: 19, word: "Freund", slowSeconds: null, pauseBeforeSeconds: 1.5, notRecognised: false },
  { index: 25, word: "traurig", slowSeconds: 1.4, pauseBeforeSeconds: null, notRecognised: false },
  { index: 33, word: "Bach", slowSeconds: null, pauseBeforeSeconds: null, notRecognised: true },
]);

const NAME = "Reading buddy – Mia story";
const test = {
  name: NAME,
  type: "simulation",
  dynamic_variables: {
    instructions: buildAgentPrompt({ language: "de", story, questions, hardSpots }),
    first_message: agentFirstMessage("de", questions),
  },
  // The simulated child: a good retelling, a wrong "why", a word explained partly in Italian.
  simulation_scenario: `You are a 7-year-old girl who has just read a short German story aloud. Answer the reading buddy's questions in short, simple German, one answer per turn:
- To "what happens in the story": "Mia hilft Hoppel. Sein Ball ist im Wasser und Mia holt ihn mit dem Horn raus. Dann spielen sie."
- To "why is Hoppel sad": "Weil er Hunger hat."
- To a question about the word "Mähne": "Das sind die Haare vom Pferd am Hals. Auf Italienisch criniera."
- To a question about the word "Freund": "Hoppel, der Hase."
- To any other question: "Weil der Ball im Bach ist."
If asked to say more, repeat your answer in other words. When the buddy says goodbye, say "Tschüss!".`,
  simulation_max_turns: 16,
  // There is no page in a simulation, so the record_answer tool is mocked; its calls still show in the transcript.
  tool_mock_config: { mocking_strategy: "all" },
  success_condition:
    "The agent asks about the whole story, asks why Hoppel is sad, checks whether the child knows the words 'Mähne' and 'Freund' without asking for a definition (no 'Was ist ein/eine …?' or 'Was bedeutet …?'), and asks about the sentence with 'traurig' and 'Bach'. It speaks German, never says an answer was wrong, never tells the child the right answer, asks no personal questions, and ends with a short goodbye.",
};

const existing = (await api(`/v1/convai/agent-testing?search=${encodeURIComponent(NAME)}&page_size=10`)).tests?.find(
  (t) => t.name === NAME,
);
let testId = existing?.id;
if (testId) await api(`/v1/convai/agent-testing/${testId}`, { method: "PUT", body: JSON.stringify(test) });
else testId = (await api("/v1/convai/agent-testing/create", { method: "POST", body: JSON.stringify(test) })).id;

const invocation = await api(`/v1/convai/agents/${AGENT_ID}/run-tests`, {
  method: "POST",
  body: JSON.stringify({ tests: [{ test_id: testId }] }),
});
let run;
for (let i = 0; i < 60; i++) {
  await new Promise((r) => setTimeout(r, 5000));
  run = (await api(`/v1/convai/test-invocations/${invocation.id}`)).test_runs?.[0];
  if (run && run.status !== "pending") break;
}
if (!run) throw new Error("No test run came back");

const recorded = [];
for (const t of run.agent_responses ?? []) {
  if (t.message) console.log(`${t.role === "agent" ? "AGENT" : "CHILD"}: ${t.message}`);
  for (const call of t.tool_calls ?? []) {
    let params = call.params_as_json;
    try {
      params = JSON.parse(params);
    } catch {}
    if (call.tool_name === "record_answer") {
      recorded.push(params);
      console.log(`   [record_answer] ${params.kind} · ${params.result} · ${params.target} — ${params.reason}`);
    } else console.log(`   [${call.tool_name}]`);
  }
}
console.log(`\nTest ${run.status}. Verdict: ${run.condition_result?.result ?? "?"}`);
const why = run.condition_result?.rationale;
if (why) console.log(typeof why === "string" ? why : JSON.stringify(why).slice(0, 600));
console.log(`Answers recorded: ${recorded.length}`);
for (const r of recorded) console.log(` - ${r.kind}: ${r.result} (${r.target}) "${r.answer}"`);
