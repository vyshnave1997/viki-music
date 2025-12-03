// ============================================
// 10. lib/cache.ts
// ============================================
const cache = new Map<string, { data: any; expires: number }>();

export const cacheGet = (key: string) => {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() > item.expires) {
    cache.delete(key);
    return null;
  }
  return item.data;
};

export const cacheSet = (key: string, data: any, ttl = 300000) => {
  cache.set(key, {
    data,
    expires: Date.now() + ttl,
  });
};