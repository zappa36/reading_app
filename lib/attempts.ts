// The list of attempts, kept in the browser's localStorage so a page refresh
// doesn't lose a test session. Text and numbers only — never audio.

import type { Attempt } from "./compare";

const KEY = "speech-test-attempts-v1";
const EMPTY: Attempt[] = [];

let cache: Attempt[] | null = null;
const listeners = new Set<() => void>();

function read(): Attempt[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    // Attempts saved before the language switch existed were all German.
    return (parsed as Attempt[]).map((a) => ({ ...a, language: a.language ?? "de" }));
  } catch {
    return [];
  }
}

function write(next: Attempt[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep in memory only */
  }
  listeners.forEach((l) => l());
}

// For React's useSyncExternalStore.
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function getAttempts(): Attempt[] {
  if (cache === null) cache = read();
  return cache;
}
export function getServerAttempts(): Attempt[] {
  return EMPTY;
}

export function addAttempt(a: Attempt) {
  write([...getAttempts(), a]);
}
export function updateNote(id: string, note: string) {
  write(getAttempts().map((a) => (a.id === id ? { ...a, note } : a)));
}
export function clearAttempts() {
  write([]);
}
