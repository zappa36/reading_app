// Small helpers for the server routes that call ElevenLabs.

/** A call to ElevenLabs gave up because its time limit ran out (AbortSignal.timeout). */
export function timedOut(e: unknown): boolean {
  return (e as { name?: unknown } | null)?.name === "TimeoutError";
}
