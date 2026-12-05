// A list kept in the browser's localStorage, for React's useSyncExternalStore.
// Text and numbers only — never audio.
//
// The list is read once and kept in memory. A save in another tab of the same site (the browser
// tells this tab with a "storage" event) drops that copy, so this tab shows the other tab's save
// and its own next save keeps it instead of writing over it with an old copy.

export function createLocalStore<T>(key: string, migrate: (items: T[]) => T[] = (items) => items) {
  const EMPTY: T[] = [];
  let cache: T[] | null = null;
  const listeners = new Set<() => void>();

  function read(): T[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      return Array.isArray(parsed) ? migrate(parsed as T[]) : [];
    } catch {
      return [];
    }
  }

  /** Another tab saved this list, or cleared the site's storage (key null). Never sent to the tab that saved. */
  function onStorage(e: StorageEvent) {
    if (e.key !== key && e.key !== null) return;
    cache = null;
    listeners.forEach((l) => l());
  }

  return {
    subscribe(listener: () => void) {
      if (listeners.size === 0) window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          window.removeEventListener("storage", onStorage);
          cache = null; // no longer hearing other tabs: read afresh when a screen shows the list again
        }
      };
    },
    get(): T[] {
      if (cache === null) cache = read();
      return cache;
    },
    getServer(): T[] {
      return EMPTY;
    },
    set(next: T[]) {
      cache = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* storage unavailable: keep in memory only */
      }
      listeners.forEach((l) => l());
    },
  };
}
