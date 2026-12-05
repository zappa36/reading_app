// Run with: npm test. The browser's localStorage and its "storage" events, faked.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createLocalStore } from "./local-store.ts";

const saved = new Map<string, string>();
const fakeStorage = {
  getItem: (k: string) => saved.get(k) ?? null,
  setItem: (k: string, v: string) => void saved.set(k, String(v)),
  removeItem: (k: string) => void saved.delete(k),
  clear: () => saved.clear(),
};
(globalThis as { localStorage?: unknown }).localStorage = fakeStorage;
(globalThis as { window?: unknown }).window = new EventTarget();

/** Another tab saves: the browser writes the value, then tells this tab with a "storage" event. */
function otherTab(key: string | null, items?: unknown[]) {
  if (key !== null && items) saved.set(key, JSON.stringify(items));
  (globalThis as unknown as { window: EventTarget }).window.dispatchEvent(Object.assign(new Event("storage"), { key }));
}

beforeEach(() => saved.clear());

test("a save in another tab shows here, and saving here keeps it", () => {
  const store = createLocalStore<{ id: string }>("runs");
  let changes = 0;
  store.subscribe(() => changes++);
  assert.deepEqual(store.get(), []); // this tab has read the list once
  otherTab("runs", [{ id: "stop 3, read in the other tab" }]);
  assert.equal(changes, 1);
  assert.deepEqual(store.get(), [{ id: "stop 3, read in the other tab" }]);
  store.set([...store.get(), { id: "a tap here" }]);
  assert.deepEqual(JSON.parse(saved.get("runs")!), [{ id: "stop 3, read in the other tab" }, { id: "a tap here" }]);
});

test("another key changing elsewhere changes nothing here", () => {
  const store = createLocalStore<number>("mine");
  let changes = 0;
  store.subscribe(() => changes++);
  const before = store.get();
  otherTab("someone-elses", [1, 2]);
  assert.equal(changes, 0);
  assert.equal(store.get(), before); // the same list, not read again
});

test("storage cleared in another tab shows here", () => {
  saved.set("runs", JSON.stringify([1]));
  const store = createLocalStore<number>("runs");
  store.subscribe(() => {});
  assert.deepEqual(store.get(), [1]);
  saved.clear();
  otherTab(null);
  assert.deepEqual(store.get(), []);
});

test("no updates after the last listener has gone", () => {
  const store = createLocalStore<number>("runs");
  let changes = 0;
  const unsubscribe = store.subscribe(() => changes++);
  unsubscribe();
  otherTab("runs", [5]);
  assert.equal(changes, 0);
});

test("a save in another tab while no screen here showed the list is there when one shows it again", () => {
  const store = createLocalStore<number>("runs");
  const leave = store.subscribe(() => {});
  assert.deepEqual(store.get(), []);
  leave(); // e.g. the grown-ups went from the map to the results
  otherTab("runs", [7]);
  store.subscribe(() => {});
  assert.deepEqual(store.get(), [7]);
});
