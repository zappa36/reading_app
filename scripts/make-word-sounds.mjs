// Makes the sound of every word card: one short mp3 per card and language, in
// the voice buddy's voice, a little slower, saved in public/word-sounds/<de|en>/<id>.mp3.
// Run it again when words are added or changed; files that exist are kept.
//
//   ELEVENLABS_API_KEY=... node scripts/make-word-sounds.mjs           (only the missing ones)
//   ELEVENLABS_API_KEY=... node scripts/make-word-sounds.mjs --force   (all again)
//   ELEVENLABS_API_KEY=... node scripts/make-word-sounds.mjs --force berg sturm   (just these cards)
//
// Optional: ELEVENLABS_VOICE_ID and ELEVENLABS_TTS_MODEL (default: the voice and
// model of the agent), ELEVENLABS_AGENT_ID (defaults to the "Reading-app" agent).

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { FLOCKE_CARDS } from "../lib/word-cards.ts";

const KEY = process.env.ELEVENLABS_API_KEY;
const AGENT_ID = process.env.ELEVENLABS_AGENT_ID || "agent_3801m8ep0vmnf13ry09tgevgkf8p";
const SPEED = 0.85; // the buddy speaks at 0.9; single words a little slower
if (!KEY) {
  console.error("Set ELEVENLABS_API_KEY first.");
  process.exit(1);
}

const args = process.argv.slice(2);
const force = args.includes("--force");
const only = new Set(args.filter((a) => !a.startsWith("--")));

async function api(path, init = {}) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.elevenlabs.io${path}`, {
      ...init,
      headers: { "xi-api-key": KEY, "Content-Type": "application/json", ...init.headers },
    });
    if (res.ok) return res;
    const text = await res.text();
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      continue;
    }
    throw new Error(`${init.method ?? "GET"} ${path} → ${res.status}: ${text.slice(0, 500)}`);
  }
}

const agent = await (await api(`/v1/convai/agents/${AGENT_ID}`)).json();
const tts = agent.conversation_config?.tts ?? {};
const voice = process.env.ELEVENLABS_VOICE_ID || tts.voice_id;
const model = process.env.ELEVENLABS_TTS_MODEL || tts.model_id || "eleven_multilingual_v2";
if (!voice) throw new Error("No voice: set ELEVENLABS_VOICE_ID.");
console.log(`Voice ${voice}, model ${model}, speed ${SPEED}`);

const jobs = [];
for (const e of FLOCKE_CARDS.entries) {
  if (only.size > 0 && !only.has(e.id)) continue;
  for (const lang of ["de", "en"]) {
    if (e.forms[lang].length === 0) continue;
    const file = `public/word-sounds/${lang}/${e.id}.mp3`;
    if (!force && existsSync(file)) continue;
    jobs.push({ lang, text: e.display[lang], file });
  }
}
for (const lang of ["de", "en"]) mkdirSync(`public/word-sounds/${lang}`, { recursive: true });

let made = 0;
let characters = 0;
async function worker() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const res = await api(`/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
      method: "POST",
      body: JSON.stringify({
        text: job.text,
        model_id: model,
        language_code: job.lang,
        voice_settings: { speed: SPEED, stability: tts.stability ?? 0.5, similarity_boost: tts.similarity_boost ?? 0.75 },
      }),
    });
    writeFileSync(job.file, Buffer.from(await res.arrayBuffer()));
    made++;
    characters += job.text.length;
    console.log(`${job.file}  "${job.text}"`);
  }
}
await Promise.all([worker(), worker(), worker()]);
console.log(`Made ${made} sounds (${characters} characters).`);
