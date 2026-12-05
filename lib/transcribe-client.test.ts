// Run with: npm test. The browser side of /api/transcribe, with a fake server.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { transcribe } from "./transcribe-client.ts";

const audio = new Blob([new Uint8Array(1234)], { type: "audio/webm" });
const ok = () => Response.json({ text: "Der Hund", words: [{ text: "Der", start: 0.1, end: 0.3 }] });
const busy = () => Response.json({ error: "ElevenLabs is busy" }, { status: 503 });
const fast = { retryDelaysMs: [0, 0] };

let calls: FormData[] = [];
let answers: (() => Promise<Response>)[] = [];

beforeEach(() => {
  calls = [];
  answers = [];
  globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    calls.push(init?.body as FormData);
    const next = answers.shift();
    if (!next) throw new Error("no more answers");
    return next();
  }) as typeof fetch;
});

test("a dropped connection is tried again with the same recording", async () => {
  answers = [() => Promise.reject(new TypeError("Failed to fetch")), async () => ok()];
  const result = await transcribe(audio, ["Hund"], "de", fast);
  assert.deepEqual(result, { ok: true, text: "Der Hund", words: [{ text: "Der", start: 0.1, end: 0.3 }] });
  assert.equal(calls.length, 2);
  for (const body of calls) assert.equal((body.get("audio") as Blob).size, 1234);
});

test("a busy server is tried 3 times in all, then its error is returned", async () => {
  answers = [async () => busy(), async () => busy(), async () => busy()];
  assert.deepEqual(await transcribe(audio, [], "de", fast), { ok: false, error: "ElevenLabs is busy" });
  assert.equal(calls.length, 3);
});

test("a recording the server refuses is not sent again", async () => {
  answers = [async () => Response.json({ error: "Recording is too large" }, { status: 413 })];
  assert.deepEqual(await transcribe(audio, [], "de", fast), { ok: false, error: "Recording is too large" });
  assert.equal(calls.length, 1);
});

test("a check that takes too long gives up instead of waiting forever", async () => {
  globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    calls.push(init?.body as FormData);
    // Never answers; only the time limit ends it.
    return new Promise<Response>((_, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal?.reason)));
  }) as typeof fetch;
  const result = await transcribe(audio, [], "de", { ...fast, timeoutMs: 30 });
  assert.equal(result.ok, false);
  assert.match(!result.ok ? result.error : "", /too long/);
  assert.equal(calls.length, 1); // a slow check isn't started again: she would wait twice as long
});
