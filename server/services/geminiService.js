import { GoogleGenAI } from "@google/genai";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

let client;
function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set. Add it to server/.env");
  }
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

const OUTPUT_FORMAT = `Respond with JSON only, in exactly this shape:
{
  "books": [{ "title": string, "author": string | null }],
  "recommendations": [{ "title": string, "author": string, "reason": string }]
}`;

const RULES = `Rules:
- "books" are the books the user already owns, as identified from the input. Fix OCR mistakes and use the real, full title when you are confident. Skip text that is clearly not a book title.
- "recommendations" are 5 books the user does NOT already own, matched to the taste shown by the books they own. Each "reason" is one short sentence that refers to their shelf.
- Do not invent books. If nothing readable was found, return empty arrays.`;

function parseJson(text) {
  const cleaned = (text || "").replace(/```json|```/g, "").trim();
  const data = JSON.parse(cleaned);
  return {
    books: Array.isArray(data.books) ? data.books : [],
    recommendations: Array.isArray(data.recommendations)
      ? data.recommendations
      : [],
  };
}

/** Takes noisy OCR text and returns clean book titles plus recommendations. */
export async function analyzeOcrText(rawText) {
  const response = await getClient().models.generateContent({
    model: MODEL,
    contents: `Below is raw OCR text read from a photo of a bookshelf.\n\n"""\n${rawText}\n"""\n\n${RULES}\n${OUTPUT_FORMAT}`,
    config: { responseMimeType: "application/json" },
  });
  return parseJson(response.text);
}

/** Fallback: let Gemini read the image directly when OCR finds too little text. */
export async function analyzeImage(buffer, mimeType) {
  const response = await getClient().models.generateContent({
    model: MODEL,
    contents: [
      { inlineData: { mimeType, data: buffer.toString("base64") } },
      {
        text: `This is a photo of a bookshelf or book cover. Read the book titles visible in it.\n\n${RULES}\n${OUTPUT_FORMAT}`,
      },
    ],
    config: { responseMimeType: "application/json" },
  });
  return parseJson(response.text);
}
