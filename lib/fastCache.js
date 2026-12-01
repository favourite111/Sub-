// Powered by Mr Frank
const map = new Map();
export function cacheGet(arg) {
  const cached = map.get(arg);
  if (!cached) {
    return undefined;
  }
  if (Date.now() > cached.expires) {
    map.delete(arg);
    return undefined;
  }
  return cached.value;
}
export function cacheSet(arg, arg2, arg3 = 8000) {
  map.set(arg, {
    value: arg2,
    expires: Date.now() + arg3,
  });
  return arg2;
}
export function cacheDelete(arg) {
  map.delete(arg);
}
export function cacheClear() {
  map.clear();
}
export async function cachedCall(arg, arg2, cb) {
  const cacheGetResult = cacheGet(arg);
  if (cacheGetResult !== undefined) {
    return cacheGetResult;
  }
  const value = await cb();
  return cacheSet(arg, value, arg2);
}
