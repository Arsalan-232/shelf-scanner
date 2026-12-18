import "dotenv/config";
import express from "express";
import cors from "cors";
import { initDb } from "./config/db.js";
import scanRoutes from "./routes/scanRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;
app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS."));
  },
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/scans", scanRoutes);

// Consistent JSON errors for upload and server failures.
app.use((err, _req, res, _next) => {
  console.error("Request error:", err.message);
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "Image is too large. Please upload an image smaller than 10 MB." });
  }
  if (err.message?.startsWith("Only JPG")) {
    return res.status(415).json({ error: err.message });
  }
  if (err.message?.includes("CORS")) {
    return res.status(403).json({ error: "This website is not allowed to access the API." });
  }
  return res.status(400).json({ error: err.message || "Bad request." });
});

try {
  await initDb();
  console.log("Database ready");
} catch (err) {
  console.error("Could not connect to PostgreSQL. Check DATABASE_URL in Render environment variables.");
  console.error(err.message);
  process.exit(1);
}

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
