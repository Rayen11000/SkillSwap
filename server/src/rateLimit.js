// Simple in-memory limits: at most `max` uses per key in `windowMs`. They restart with the server.
export function createLimiter(max, windowMs) {
  const uses = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [key, times] of uses) if (now - times[times.length - 1] > windowMs) uses.delete(key);
  }, windowMs).unref();

  // Counts one use. Returns false (and counts nothing) when the limit is reached.
  return function allow(key) {
    const now = Date.now();
    const times = (uses.get(key) || []).filter((time) => now - time < windowMs);
    if (times.length >= max) return false;
    uses.set(key, [...times, now]);
    return true;
  };
}
