// Powered by Mr Frank
const cache = new Map();
function cacheGet(arg) {
  const cached = cache.get(arg);
  if (!cached) {
    return undefined;
  }
  if (Date.now() > cached.expires) {
    cache.delete(arg);
    return undefined;
  }
  return cached.value;
}
function cacheSet(arg, arg2, arg3 = 8000) {
  cache.set(arg, {
    value: arg2,
    expires: Date.now() + arg3,
  });
  return arg2;
}
function cacheDelete(arg) {
  cache.delete(arg);
}
function cacheClear() {
  cache.clear();
}
async function cachedCall(arg, arg2, cb) {
  const cacheGetResult = cacheGet(arg);
  if (cacheGetResult !== undefined) {
    return cacheGetResult;
  }
  const value = await cb();
  return cacheSet(arg, value, arg2);
}
module.exports.cacheGet = cacheGet;
module.exports.cacheSet = cacheSet;
module.exports.cacheDelete = cacheDelete;
module.exports.cacheClear = cacheClear;
module.exports.cachedCall = cachedCall;
