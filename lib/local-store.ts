// A list kept in the browser's localStorage, for React's useSyncExternalStore.
// Text and numbers only — never audio.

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

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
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
