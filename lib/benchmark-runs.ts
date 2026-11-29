// Reading-check runs, kept in the browser's localStorage. Text and numbers only — never audio.

import type { BenchmarkRun } from "./benchmarks";
import { createLocalStore } from "./local-store";

// v2: one recording for the whole passage (v1 recorded the text page by page).
const store = createLocalStore<BenchmarkRun>("benchmark-runs-v2");

export const subscribeRuns = store.subscribe;
export const getRuns = store.get;
export const getServerRuns = store.getServer;

export function saveRun(run: BenchmarkRun) {
  const runs = store.get();
  store.set(runs.some((r) => r.id === run.id) ? runs.map((r) => (r.id === run.id ? run : r)) : [...runs, run]);
}
export function deleteRun(id: string) {
  store.set(store.get().filter((r) => r.id !== id));
}
