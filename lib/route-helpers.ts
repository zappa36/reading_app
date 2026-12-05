// Small helpers for the server routes that call ElevenLabs.

/**
 * The call came from this app's own page, not from another website. A call with no origin, or with
 * one that isn't a web address (browsers send "null" from a sandboxed frame), is refused too.
 */
export function fromThisSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/** A call to ElevenLabs gave up because its time limit ran out (AbortSignal.timeout). */
export function timedOut(e: unknown): boolean {
  return (e as { name?: unknown } | null)?.name === "TimeoutError";
}

/** ElevenLabs' answer read as JSON, or null when it isn't JSON (or couldn't be read to the end). */
export async function jsonOrNull<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** The start of an error answer's text, for the logs and the grown-ups' error message. */
export async function errorDetail(res: Response): Promise<string> {
  return (await res.text().catch(() => "")).slice(0, 500);
}
