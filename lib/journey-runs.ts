// Story-journey progress, kept in the browser's localStorage. Text and numbers only — never audio.

import type { JourneyRun } from "./journey-progress";
import { createLocalStore } from "./local-store";

const store = createLocalStore<JourneyRun>("journey-runs-v1");

export const subscribeJourneyRuns = store.subscribe;
export const getJourneyRuns = store.get;
export const getServerJourneyRuns = store.getServer;

export function saveJourneyRun(run: JourneyRun) {
  const runs = store.get();
  store.set(runs.some((r) => r.id === run.id) ? runs.map((r) => (r.id === run.id ? run : r)) : [...runs, run]);
}
