// Sets up the ElevenLabs agent that asks the spoken questions after reading.
// Safe to run again: it updates the same agent and tool.
//
//   ELEVENLABS_API_KEY=... node scripts/setup-agent.mjs
//
// Optional: ELEVENLABS_AGENT_ID (defaults to the "Reading-app" agent below).
// The instructions (story, questions, rules) and the first sentence are sent
// by the app for every conversation as the dynamic variables {{instructions}}
// and {{first_message}} (see lib/voice-questions.ts); this script sets
// everything else.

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

// The page receives each answer through this tool (see app/voice-questions.tsx).
const RECORD_ANSWER = {
  type: "client",
  name: "record_answer",
  description:
    "Record the result of one question once you have decided it (after the follow-up, if you asked one). Call it once per question, silently.",
  expects_response: false,
  parameters: {
    type: "object",
    required: ["kind", "target", "question", "question_english", "answer", "answer_english", "result", "reason"],
    properties: {
      kind: {
        type: "string",
        enum: ["overall", "word", "sentence"],
        description: "overall = a question about the whole story; word = the meaning of a hard word; sentence = a question about a hard sentence.",
      },
      target: {
        type: "string",
        description: "For overall: the question as written. For word: the word. For sentence: the sentence.",
      },
      question: { type: "string", description: "What you asked, exactly." },
      question_english: { type: "string", description: "What you asked, translated into English for the parent." },
      answer: { type: "string", description: "What the child said, in a few words, in the child's language." },
      answer_english: { type: "string", description: "What the child said, translated into English for the parent." },
      result: {
        type: "string",
        enum: ["right", "partly", "not_yet"],
        description: "right = understood; partly = some of it; not_yet = not understood or no answer.",
      },
      reason: { type: "string", description: "One short sentence in English for the parent: why you chose this result." },
    },
  },
};

// Used only if the app sends no instructions (it always does).
const FALLBACK_INSTRUCTIONS =
  "You are a kind reading buddy for young children. If you have not been given a story and questions, say in one short sentence that the questions can't start right now, then call end_call. Never ask personal questions.";

const tools = await api("/v1/convai/tools");
const existing = (tools.tools ?? []).find((t) => t.tool_config?.name === RECORD_ANSWER.name);
let toolId;
if (existing) {
  toolId = existing.id;
  await api(`/v1/convai/tools/${toolId}`, { method: "PATCH", body: JSON.stringify({ tool_config: RECORD_ANSWER }) });
  console.log(`Updated tool record_answer (${toolId})`);
} else {
  toolId = (await api("/v1/convai/tools", { method: "POST", body: JSON.stringify({ tool_config: RECORD_ANSWER }) })).id;
  console.log(`Created tool record_answer (${toolId})`);
}

await api(`/v1/convai/agents/${AGENT_ID}`, {
  method: "PATCH",
  body: JSON.stringify({
    name: "Reading-app",
    conversation_config: {
      agent: {
        language: "de",
        first_message: "{{first_message}}",
        dynamic_variables: {
          dynamic_variable_placeholders: { instructions: FALLBACK_INSTRUCTIONS, first_message: "Hallo!" },
        },
        prompt: {
          prompt: "{{instructions}}",
          llm: "gemini-3.5-flash",
          temperature: 0.2,
          tool_ids: [toolId],
          built_in_tools: {
            end_call: {
              type: "system",
              name: "end_call",
              description: "End the call after saying goodbye.",
              params: { system_tool_type: "end_call" },
            },
          },
        },
      },
      // A child needs time to think and answer.
      turn: { turn_timeout: 12, turn_eagerness: "patient", silence_end_call_timeout: 45 },
      tts: { speed: 0.9 },
      conversation: { max_duration_seconds: 300 },
    },
    platform_settings: {
      // Only the app can start a conversation, with a short-lived signed URL from its server.
      auth: { enable_auth: true },
      // The app chooses the language (German or English) for each conversation.
      overrides: {
        conversation_config_override: {
          agent: { first_message: false, language: true, prompt: { prompt: false } },
          conversation: { text_only: true },
        },
      },
      // Children's voices: don't keep audio; delete transcripts after 30 days.
      privacy: { record_voice: false, retention_days: 30, delete_audio: true },
    },
  }),
});
console.log(`Updated agent ${AGENT_ID}`);

const agent = await api(`/v1/convai/agents/${AGENT_ID}`);
const cc = agent.conversation_config ?? {};
console.log(
  JSON.stringify(
    {
      language: cc.agent?.language,
      prompt: cc.agent?.prompt?.prompt,
      first_message: cc.agent?.first_message,
      placeholders: Object.keys(cc.agent?.dynamic_variables?.dynamic_variable_placeholders ?? {}),
      llm: cc.agent?.prompt?.llm,
      tool_ids: cc.agent?.prompt?.tool_ids,
      end_call: Boolean(cc.agent?.prompt?.built_in_tools?.end_call),
      turn: cc.turn && { timeout: cc.turn.turn_timeout, eagerness: cc.turn.turn_eagerness },
      auth: agent.platform_settings?.auth?.enable_auth,
      overrides: agent.platform_settings?.overrides?.conversation_config_override,
      privacy: agent.platform_settings?.privacy && {
        record_voice: agent.platform_settings.privacy.record_voice,
        retention_days: agent.platform_settings.privacy.retention_days,
      },
    },
    null,
    2,
  ),
);
