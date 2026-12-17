import { pool } from "../config/db.js";
import { extractTextFromImage } from "../services/ocrService.js";
import { analyzeOcrText, analyzeImage } from "../services/geminiService.js";

const MIN_OCR_CHARS = 25;

function isGeminiUnavailable(err) {
  const message = String(err?.message || err || "");
  const status = Number(err?.status || err?.statusCode || err?.code);
  return [408, 429, 500, 502, 503, 504].includes(status) ||
    /UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|\b(408|429|500|502|503|504)\b/i.test(message);
}

export async function createScan(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: "Please upload an image." });
  }

  const { buffer, mimetype, originalname } = req.file;

  try {
    let method = "ocr+gemini";
    let rawText = "";
    let result = { books: [], recommendations: [] };

    try {
      rawText = await extractTextFromImage(buffer);
      console.log(`OCR completed for "${originalname}" (${rawText.length} characters).`);
    } catch (err) {
      console.warn("OCR failed; using Gemini Vision:", err.message);
    }

    if (rawText.length >= MIN_OCR_CHARS) {
      try {
        result = await analyzeOcrText(rawText);
      } catch (err) {
        console.warn("Gemini OCR-text analysis failed; using Gemini Vision:", err.message);
      }
    }

    if (!result.books.length) {
      method = rawText.length >= MIN_OCR_CHARS
        ? "ocr+gemini+vision-fallback"
        : "gemini-vision";
      console.log(`No titles found from OCR for "${originalname}"; trying Gemini Vision.`);
      const visionResult = await analyzeImage(buffer, mimetype);
      result = {
        books: visionResult.books,
        recommendations: visionResult.recommendations,
      };
    }

    console.log(`Scan completed for "${originalname}": ${result.books.length} book(s) detected using ${method}.`);

    const saved = await saveScan({
      imageName: originalname,
      method,
      rawText,
      books: result.books,
      recommendations: result.recommendations,
    });

    res.status(201).json(saved);
  } catch (err) {
    console.error("Scan failed:", err);
    if (isGeminiUnavailable(err)) {
      return res.status(503).json({
        error: "The book-scanning AI is temporarily busy. Please wait a moment and try again.",
        code: "GEMINI_TEMPORARILY_UNAVAILABLE",
      });
    }
    res.status(500).json({
      error: err.message || "Scan failed. Please try again with a clearer image.",
    });
  }
}

export async function listScans(_req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT s.id, s.image_name, s.method, s.created_at,
              (SELECT COUNT(*) FROM books b WHERE b.scan_id = s.id)::int AS book_count
       FROM scans s
       ORDER BY s.created_at DESC
       LIMIT 50`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load history." });
  }
}

export async function getScan(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid scan id." });
  }
  try {
    const scan = await loadScan(id);
    if (!scan) return res.status(404).json({ error: "Scan not found." });
    res.json(scan);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load scan." });
  }
}

export async function deleteScan(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid scan id." });
  }
  try {
    await pool.query("DELETE FROM scans WHERE id = $1", [id]);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete scan." });
  }
}

async function loadScan(id) {
  const { rows } = await pool.query("SELECT * FROM scans WHERE id = $1", [id]);
  if (rows.length === 0) return null;
  const books = await pool.query(
    "SELECT title, author FROM books WHERE scan_id = $1 ORDER BY id",
    [id]
  );
  const recs = await pool.query(
    "SELECT title, author, reason FROM recommendations WHERE scan_id = $1 ORDER BY id",
    [id]
  );
  return {
    id: rows[0].id,
    imageName: rows[0].image_name,
    method: rows[0].method,
    createdAt: rows[0].created_at,
    books: books.rows,
    recommendations: recs.rows,
  };
}

async function saveScan({ imageName, method, rawText, books, recommendations }) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      "INSERT INTO scans (image_name, method, raw_text) VALUES ($1, $2, $3) RETURNING id",
      [imageName, method, rawText]
    );
    const scanId = rows[0].id;

    for (const b of books) {
      if (!b?.title) continue;
      await client.query(
        "INSERT INTO books (scan_id, title, author) VALUES ($1, $2, $3)",
        [scanId, String(b.title), b.author ? String(b.author) : null]
      );
    }
    for (const r of recommendations) {
      if (!r?.title) continue;
      await client.query(
        "INSERT INTO recommendations (scan_id, title, author, reason) VALUES ($1, $2, $3, $4)",
        [
          scanId,
          String(r.title),
          r.author ? String(r.author) : null,
          r.reason ? String(r.reason) : null,
        ]
      );
    }
    await client.query("COMMIT");
    return await loadScan(scanId);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
