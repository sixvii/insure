const cache = new Map<string, unknown>();

export const appCache = {
  set: (key: string, value: unknown) => cache.set(key, value),
  get: (key: string) => cache.get(key),
  clear: () => {
    const count = cache.size;
    cache.clear();
    return count;
  },
};
