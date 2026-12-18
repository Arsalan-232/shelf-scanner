import jwt from "jsonwebtoken";

function readCookie(req, name) {
  const header = req.headers.cookie || "";
  const entry = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(name + "="));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
}

export function requireAuth(req, res, next) {
  const token = readCookie(req, "shelf_session");
  if (!token) return res.status(401).json({ error: "Please sign in to continue." });
  try {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: Number(payload.sub), role: payload.role };
    if (!Number.isSafeInteger(req.user.id) || req.user.id <= 0) throw new Error("Invalid session.");
    next();
  } catch {
    res.clearCookie("shelf_session", cookieOptions());
    return res.status(401).json({ error: "Your session has expired. Please sign in again." });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You do not have permission to perform this action." });
    }
    next();
  };
}

export function cookieOptions() {
  const production = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}
