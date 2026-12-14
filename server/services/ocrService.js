import Tesseract from "tesseract.js";

/**
 * Runs OCR on an image buffer and returns the raw text found on book spines/covers.
 * Spine text is often rotated, so results can be noisy; the Gemini service
 * cleans the text up into real book titles afterwards.
 */
export async function extractTextFromImage(buffer) {
  const result = await Tesseract.recognize(buffer, "eng");
  return (result.data.text || "").trim();
}
