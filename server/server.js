import "dotenv/config";
import express from "express";
import cors from "cors";
import { initDb } from "./config/db.js";
import scanRoutes from "./routes/scanRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/scans", scanRoutes);

// Error handler (also catches multer upload errors)
app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || "Bad request." });
});

try {
  await initDb();
  console.log("Database ready");
} catch (err) {
  console.error("Could not connect to PostgreSQL. Check DATABASE_URL in .env.");
  console.error(err.message);
  process.exit(1);
}

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
