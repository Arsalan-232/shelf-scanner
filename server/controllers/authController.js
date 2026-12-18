import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";

function publicUser(row) {
  return { id: row.id, name: row.name, email: row.email, role: row.role, createdAt: row.created_at };
}
function ensureAuthConfig() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("Server authentication is not configured. Set a strong JWT_SECRET environment variable.");
  }
}
function issueSession(user) {
  ensureAuthConfig();
  return jwt.sign({ role: user.role }, process.env.JWT_SECRET, {
    subject: String(user.id), expiresIn: "4h", issuer: "shelf-scanner",
  });
}

export async function register(req, res) {
  try { ensureAuthConfig(); } catch {
    return res.status(503).json({ error: "Account registration is temporarily unavailable because server authentication is not configured." });
  }
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const passwordBytes = Buffer.byteLength(password, "utf8");

  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Name must be between 2 and 80 characters." });
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ error: "Enter a valid email address." });
  // bcrypt only considers the first 72 UTF-8 bytes. Reject longer input to
  // prevent two different passwords from being treated as the same password.
  if (password.length < 8 || passwordBytes > 72) {
    return res.status(400).json({ error: "Password must be at least 8 characters and no more than 72 UTF-8 bytes." });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role, created_at",
      [name, email, passwordHash]
    );
    res.status(201).json({ user: publicUser(rows[0]), token: issueSession(rows[0]) });
  } catch (err) {
    if (err.code === "23505") return res.status(409).json({ error: "An account with this email already exists." });
    console.error("Registration failed:", err.message);
    res.status(500).json({ error: "Could not create your account. Check the server authentication configuration." });
  }
}

export async function login(req, res) {
  try { ensureAuthConfig(); } catch {
    return res.status(503).json({ error: "Sign-in is temporarily unavailable because server authentication is not configured." });
  }
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (!email || !password) return res.status(400).json({ error: "Enter your email and password." });
  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ error: "Password must be no more than 72 UTF-8 bytes." });
  }

  try {
    const { rows } = await pool.query(
      "SELECT id, name, email, role, password_hash, created_at FROM users WHERE LOWER(email) = LOWER($1)",
      [email]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }
    res.json({ user: publicUser(user), token: issueSession(user) });
  } catch (err) {
    console.error("Login failed:", err.message);
    res.status(500).json({ error: "Could not sign in right now." });
  }
}

export async function me(req, res) {
  try {
    const { rows } = await pool.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = $1",
      [req.user.id]
    );
    if (!rows[0]) return res.status(401).json({ error: "Account not found." });
    res.json({ user: publicUser(rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load your account." });
  }
}

export function logout(_req, res) {
  res.status(204).end();
}
