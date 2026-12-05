// Run with: npm test. Calls the route directly with a fake ElevenLabs.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { POST } from "./route.ts";

type Captured = { url: string; init: RequestInit };
let captured: Captured | null = null;
let upstreamResponse: () => Response;

beforeEach(() => {
  process.env.ELEVENLABS_API_KEY = "test-key";
  captured = null;
  upstreamResponse = () =>
    Response.json({
      text: "Der Hund",
      words: [
        { text: "Der", start: 0.1, end: 0.3, type: "word", logprob: -0.1 },
        { text: " ", start: 0.3, end: 0.35, type: "spacing", logprob: 0 },
        { text: "Hund", start: 0.35, end: 0.7, type: "word", logprob: -0.2 },
      ],
    });
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    captured = { url: String(url), init: init ?? {} };
    return upstreamResponse();
  }) as typeof fetch;
});

function upload(
  opts: { keyterms?: string[]; size?: number; origin?: string | null; language?: string } = {},
) {
  const form = new FormData();
  form.append("audio", new Blob([new Uint8Array(opts.size ?? 1000)], { type: "audio/webm" }), "recording.webm");
  if (opts.language) form.append("language", opts.language);
  for (const k of opts.keyterms ?? []) form.append("keyterms", k);
  const headers: Record<string, string> = { host: "localhost:3000" };
  const origin = opts.origin === undefined ? "http://localhost:3000" : opts.origin;
  if (origin) headers.origin = origin;
  return new Request("http://localhost:3000/api/transcribe", { method: "POST", body: form, headers });
}

test("forwards audio to Scribe with German, Italian, key terms and word timestamps", async () => {
  const res = await POST(upload({ keyterms: ["Der", "Hund"] }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {
    text: "Der Hund",
    words: [
      { text: "Der", start: 0.1, end: 0.3 },
      { text: "Hund", start: 0.35, end: 0.7 },
    ],
  });

  assert.ok(captured);
  assert.equal(captured.url, "https://api.elevenlabs.io/v1/speech-to-text");
  assert.equal(captured.init.method, "POST");
  assert.deepEqual(captured.init.headers, { "xi-api-key": "test-key" });
  const sent = captured.init.body as FormData;
  assert.equal(sent.get("model_id"), "scribe_v3");
  assert.equal(sent.get("language_code"), "de");
  assert.deepEqual(sent.getAll("secondary_language_codes"), ["it"]);
  assert.equal(sent.get("timestamps_granularity"), "word");
  assert.deepEqual(sent.getAll("keyterms"), ["Der", "Hund"]);
  const file = sent.get("file");
  assert.ok(file instanceof Blob);
  assert.equal(file.size, 1000);
});

test("uses the language the page asks for", async () => {
  await POST(upload({ language: "en" }));
  const sent = captured?.init.body as FormData;
  assert.equal(sent.get("language_code"), "en");
  assert.deepEqual(sent.getAll("secondary_language_codes"), ["it"]);
});

test("rejects an unknown language", async () => {
  const res = await POST(upload({ language: "xx" }));
  assert.equal(res.status, 400);
  assert.equal(captured, null);
});

test("sends no key terms when none are given", async () => {
  await POST(upload());
  assert.deepEqual((captured?.init.body as FormData).getAll("keyterms"), []);
});

test("rejects calls from other websites or without an origin", async () => {
  assert.equal((await POST(upload({ origin: "https://evil.example" }))).status, 403);
  assert.equal((await POST(upload({ origin: null }))).status, 403);
  assert.equal((await POST(upload({ origin: "null" }))).status, 403); // e.g. a page inside a sandboxed frame
  assert.equal(captured, null);
});

test("rejects recordings over 4 MB", async () => {
  const res = await POST(upload({ size: 4 * 1024 * 1024 + 1 }));
  assert.equal(res.status, 413);
  assert.equal(captured, null);
});

test("explains a missing API key", async () => {
  delete process.env.ELEVENLABS_API_KEY;
  const res = await POST(upload());
  assert.equal(res.status, 500);
  assert.match((await res.json()).error, /ELEVENLABS_API_KEY/);
});

test("passes on ElevenLabs' error message", async () => {
  upstreamResponse = () => Response.json({ detail: { status: "invalid_api_key" } }, { status: 401 });
  const res = await POST(upload());
  assert.equal(res.status, 502);
  assert.match((await res.json()).error, /401.*invalid_api_key/);
});

test("gives ElevenLabs a time limit", async () => {
  await POST(upload());
  assert.ok(captured?.init.signal instanceof AbortSignal);
});

test("ElevenLabs too slow: a clear error instead of waiting forever", async () => {
  globalThis.fetch = (async () => {
    throw new DOMException("The operation was aborted due to timeout", "TimeoutError");
  }) as typeof fetch;
  const res = await POST(upload());
  assert.equal(res.status, 504);
  assert.match((await res.json()).error, /too long/);
});

test("ElevenLabs busy or out of reach: 503, so the page tries again", async () => {
  upstreamResponse = () => Response.json({ detail: "busy" }, { status: 429 });
  assert.equal((await POST(upload())).status, 503);
  upstreamResponse = () => new Response("oops", { status: 500 });
  assert.equal((await POST(upload())).status, 503);
  globalThis.fetch = (async () => {
    throw new TypeError("fetch failed");
  }) as typeof fetch;
  assert.equal((await POST(upload())).status, 503);
});

test("ElevenLabs answers with something that isn't a transcript: a clear error, not a crash", async () => {
  upstreamResponse = () => new Response("<html>Bad gateway</html>", { status: 200 });
  const res = await POST(upload());
  assert.equal(res.status, 502);
  assert.match((await res.json()).error, /ElevenLabs/);
});
