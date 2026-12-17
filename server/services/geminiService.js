import { GoogleGenAI } from "@google/genai";

// Keep the model configurable so it can be changed in Render without a code deployment.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_ATTEMPTS = 3;

let client;
function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

function isTemporaryGeminiError(err) {
  const message = String(err?.message || err || "");
  const status = Number(err?.status || err?.statusCode || err?.code);
  return [408, 429, 500, 502, 503, 504].includes(status) ||
    /UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|\b(408|429|500|502|503|504)\b/i.test(message);
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateContent(contents) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await getClient().models.generateContent({
        model: MODEL,
        contents,
        config: { responseMimeType: "application/json" },
      });
    } catch (err) {
      if (!isTemporaryGeminiError(err) || attempt >= MAX_ATTEMPTS) throw err;
      const delay = 1000 * (2 ** (attempt - 1));
      console.warn(`Gemini temporarily unavailable (attempt ${attempt}/${MAX_ATTEMPTS}); retrying in ${delay}ms.`);
      await wait(delay);
    }
  }
}

const OUTPUT_FORMAT = `Respond with JSON only, in exactly this shape:
{
  "books": [{ "title": string, "author": string | null }],
  "recommendations": [{ "title": string, "author": string, "reason": string }]
}`;

const RULES = `Rules:
- "books" are books visibly identified in the supplied shelf photo or OCR text. Correct obvious OCR mistakes, but do not guess when a title is uncertain.
- Include only readable book titles; ignore labels, decorations, and unrelated text.
- "recommendations" are up to 5 real books the user does NOT already own, matched to the titles that were identified. Each reason should be one short sentence.
- Never invent owned books. If no book title can be identified confidently, return an empty books array. Recommendations may also be empty if there is not enough information.`;

function parseJson(text) {
  const cleaned = (text || "")
    .trim()
    .replace(/^\`\`\`(?:json)?\s*/i, "")
    .replace(/\s*\`\`\`$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end < start) {
    throw new Error("Gemini returned an unreadable response. Please try a clearer, well-lit photo.");
  }
  const data = JSON.parse(cleaned.slice(start, end + 1));
  return {
    books: Array.isArray(data.books)
      ? data.books.filter((book) => book && typeof book.title === "string" && book.title.trim())
      : [],
    recommendations: Array.isArray(data.recommendations)
      ? data.recommendations.filter((book) => book && typeof book.title === "string" && book.title.trim())
      : [],
  };
}

/** Takes noisy OCR text and returns clean book titles plus recommendations. */
export async function analyzeOcrText(rawText) {
  const response = await generateContent(`Below is raw OCR text read from a photo of a bookshelf. Identify only book titles supported by the text.

<ocr_text>
${rawText}
</ocr_text>

${RULES}
${OUTPUT_FORMAT}`);
  return parseJson(response.text);
}

/** Fallback: let Gemini read the image directly when OCR finds too little text. */
export async function analyzeImage(buffer, mimeType) {
  const response = await generateContent([
    { inlineData: { mimeType, data: buffer.toString("base64") } },
    {
      text: `Carefully inspect this bookshelf or book-cover photo. Read only titles that are actually visible and legible. Do not guess obscured titles.

${RULES}
${OUTPUT_FORMAT}`,
    },
  ]);
  return parseJson(response.text);
}
