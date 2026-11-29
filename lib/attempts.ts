// Speech test attempts, kept in the browser's localStorage so a page refresh
// doesn't lose a test session. Text and numbers only — never audio.

import type { Attempt } from "./compare";
import { createLocalStore } from "./local-store";

// Attempts saved before the language switch existed were all German.
const store = createLocalStore<Attempt>("speech-test-attempts-v1", (items) =>
  items.map((a) => ({ ...a, language: a.language ?? "de" })),
);

export const subscribe = store.subscribe;
export const getAttempts = store.get;
export const getServerAttempts = store.getServer;

export function addAttempt(a: Attempt) {
  store.set([...store.get(), a]);
}
export function updateNote(id: string, note: string) {
  updateAttempt(id, { note });
}
export function updateAttempt(id: string, patch: Partial<Attempt>) {
  store.set(store.get().map((a) => (a.id === id ? { ...a, ...patch } : a)));
}
export function clearAttempts() {
  store.set([]);
}
