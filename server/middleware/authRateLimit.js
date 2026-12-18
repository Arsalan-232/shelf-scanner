const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

export function authRateLimit(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const record = attempts.get(key);
  if (!record || now - record.startedAt >= WINDOW_MS) {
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
