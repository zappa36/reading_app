// Gives the page a short-lived signed URL (valid 15 minutes) to start a
// conversation with the ElevenLabs agent that asks the spoken questions.
// The API key stays on the server; the agent only accepts signed URLs.

const DEFAULT_AGENT_ID = "agent_3801m8ep0vmnf13ry09tgevgkf8p"; // "Reading-app", set up by scripts/setup-agent.mjs

import { timedOut } from "../../../lib/route-helpers.ts";

const TIMEOUT_MS = 10_000; // a token comes back in well under a second

function fail(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  // Only accept calls from this app's own page, not from other websites.
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) {
    return fail(403, "Forbidden");
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) return fail(500, "ELEVENLABS_API_KEY is not set");
  const agentId = process.env.ELEVENLABS_AGENT_ID || DEFAULT_AGENT_ID;

  let res: Response;
  try {
    res = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`,
      { headers: { "xi-api-key": apiKey }, signal: AbortSignal.timeout(TIMEOUT_MS) },
    );
  } catch (e) {
    if (timedOut(e)) {
      console.error("agent-session: ElevenLabs took too long");
      return fail(504, "ElevenLabs took too long to answer");
    }
    console.error("agent-session: could not reach ElevenLabs");
    return fail(502, "Could not reach ElevenLabs");
  }
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 500);
    console.error(`agent-session: ElevenLabs returned ${res.status}`);
    return fail(502, `ElevenLabs error ${res.status}: ${detail}`);
  }
  const data = (await res.json()) as { signed_url?: string };
  if (!data.signed_url) return fail(502, "ElevenLabs sent no signed URL");
  return Response.json({ signedUrl: data.signed_url });
}
