const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const MAX_TRACKED_IPS = 10_000;

// Expired entries are removed periodically so a long-running service does not
// retain every IP address it has ever seen.
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, record] of attempts) {
    if (now - record.startedAt >= WINDOW_MS) attempts.delete(key);
  }
}, 60_000);
cleanupTimer.unref?.();

export function authRateLimit(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  let record = attempts.get(key);

  if (!record || now - record.startedAt >= WINDOW_MS) {
    if (attempts.size >= MAX_TRACKED_IPS) {
      for (const [trackedKey, trackedRecord] of attempts) {
        if (now - trackedRecord.startedAt >= WINDOW_MS) attempts.delete(trackedKey);
      }
    }
    if (attempts.size >= MAX_TRACKED_IPS) {
      res.set("Retry-After", "60");
      return res.status(429).json({
        error: "Account sign-in is temporarily busy. Please try again shortly.",
      });
    }
    attempts.set(key, { startedAt: now, count: 1 });
    return next();
  }

  if (record.count >= MAX_ATTEMPTS) {
    res.set("Retry-After", String(Math.ceil((WINDOW_MS - (now - record.startedAt)) / 1000)));
    return res.status(429).json({ error: "Too many account attempts. Please wait before trying again." });
  }

  record.count += 1;
  next();
}
