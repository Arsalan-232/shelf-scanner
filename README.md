# AI-Powered Shelf Scanner

Take a photo of your bookshelf. The app reads the book spines, identifies books you own, and recommends what to read next based on your shelf.

## How it works

React + TypeScript client → Express API → Tesseract OCR → Google Gemini → PostgreSQL.

## Tech stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express.js, Multer
- OCR: Tesseract.js
- AI: Google Gemini API (`@google/genai`)
- Database: PostgreSQL (`pg`)

## Features

- Upload or capture a photo of a shelf or single cover
- OCR text extraction with Gemini vision fallback
- Book identification and personalised recommendations
- Scan history saved in PostgreSQL
- Responsive UI

## Local setup

Requirements: Node.js 20+, PostgreSQL 14+, and a Gemini API key.

1. Create a PostgreSQL database named `shelf_scanner`.
2. Copy `server/.env.example` to `server/.env` and set `GEMINI_API_KEY` and `DATABASE_URL`.
3. From the repository root run:

```bash
npm install
npm run install:all
npm run dev
```

Client: http://localhost:5173  
API health: http://localhost:5000/api/health

## Production deployment

Deploy the frontend and backend separately.

### Backend (Render)

- Create a **Web Service** from this repository.
- Set **Root Directory** to `server`.
- Build command: `npm install`
- Start command: `npm start`
- Add environment variables:
  - `DATABASE_URL`: your hosted PostgreSQL connection string
  - `GEMINI_API_KEY`: your private Google AI Studio API key
  - `GEMINI_MODEL`: `gemini-3.5-flash-lite`
  - `CLIENT_ORIGIN`: your exact Vercel deployment URL (no trailing slash). Add additional origins separated by commas if needed.
  - `NODE_VERSION`: `20` (if your service allows setting it)

### Frontend (Vercel)

- Import this repository.
- Set **Root Directory** to `client`.
- Framework preset: **Vite**.
- Build command: `npm run build`
- Output directory: `dist`
- Add environment variable `VITE_API_URL` with your Render service base URL, for example `https://your-service.onrender.com` (no trailing slash).
- Redeploy after setting or changing environment variables.

### Verify the deployment

1. Open `https://YOUR-RENDER-SERVICE.onrender.com/api/health`; it should return `{"status":"ok"}`.
2. Open the Vercel site and try a clear JPG, PNG, or WebP shelf photo.
3. If the API responds with an error, check the Render service logs. Never put the Gemini key in a `VITE_*` variable or in frontend code.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/scans` | Upload an image using the `image` form field |
| GET | `/api/scans` | List recent scans |
| GET | `/api/scans/:id` | Get one scan with books and recommendations |
| DELETE | `/api/scans/:id` | Delete a scan |
