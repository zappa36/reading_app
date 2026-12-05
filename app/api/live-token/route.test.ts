// Run with: npm test. Calls the route directly with a fake ElevenLabs.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { POST } from "./route.ts";

let requested: { url: string; method?: string; key: string | null } | null = null;
let upstream: () => Response;

beforeEach(() => {
  process.env.ELEVENLABS_API_KEY = "test-key";
  requested = null;
  upstream = () => Response.json({ token: "sutkn_test" });
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    requested = {
      url: String(url),
      method: init?.method,
      key: (init?.headers as Record<string, string>)?.["xi-api-key"] ?? null,
    };
    return upstream();
  }) as typeof fetch;
});

function call(origin: string | null = "http://localhost:3000") {
  const headers: Record<string, string> = { host: "localhost:3000" };
  if (origin) headers.origin = origin;
  return POST(new Request("http://localhost:3000/api/live-token", { method: "POST", headers }));
}

test("returns a single-use live recognition token, keeping the key on the server", async () => {
  const res = await call();
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { token: "sutkn_test" });
  assert.deepEqual(requested, {
    url: "https://api.elevenlabs.io/v1/single-use-token/realtime_scribe",
    method: "POST",
    key: "test-key",
  });
});

test("rejects calls from other websites", async () => {
  assert.equal((await call("https://evil.example")).status, 403);
  assert.equal((await call(null)).status, 403);
  assert.equal((await call("null")).status, 403); // e.g. a page inside a sandboxed frame
  assert.equal(requested, null);
});

test("explains a missing key and passes on ElevenLabs errors", async () => {
  delete process.env.ELEVENLABS_API_KEY;
  assert.equal((await call()).status, 500);
  process.env.ELEVENLABS_API_KEY = "test-key";
  upstream = () => Response.json({ detail: "quota" }, { status: 429 });
  const res = await call();
  assert.equal(res.status, 502);
  assert.match((await res.json()).error, /429.*quota/);
});

test("gives ElevenLabs a time limit and says so when it runs out", async () => {
  let signal = null as AbortSignal | null | undefined; // set inside the fake fetch below
  globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    signal = init?.signal;
    throw new DOMException("The operation was aborted due to timeout", "TimeoutError");
  }) as typeof fetch;
  const res = await call();
  assert.ok(signal instanceof AbortSignal);
  assert.equal(res.status, 504);
});

test("ElevenLabs answers with something that isn't JSON: a clear error, not a crash", async () => {
  upstream = () => new Response("<html>Bad gateway</html>", { status: 200 });
  const res = await call();
  assert.equal(res.status, 502);
  assert.match((await res.json()).error, /ElevenLabs/);
});
