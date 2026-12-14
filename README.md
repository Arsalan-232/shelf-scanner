# AI-Powered Shelf Scanner

Take a photo of your bookshelf. The app reads the book spines, works out which books you own, and recommends what to read next based on your taste.

## How it works

```
React + TypeScript client
        │  POST /api/scans (image upload)
        ▼
Express server ──► Tesseract.js OCR ──► raw spine text
        │                                   │
        │                                   ▼
        │                        Gemini cleans titles +
        │                        generates recommendations
        │         (if OCR finds too little text, Gemini reads the image directly)
        ▼
PostgreSQL (scans, books, recommendations)
```

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js, Multer
- **OCR:** Tesseract.js
- **AI:** Google Gemini API (`@google/genai`)
- **Database:** PostgreSQL (`pg`)

## Features

- Upload (or capture on mobile) a photo of a shelf or a single cover
- OCR text extraction with automatic Gemini-vision fallback
- Personalised recommendations with a reason for each pick
- Scans, books and recommendations saved to PostgreSQL
- History of past scans, reopen or delete them
- Responsive UI

## Getting started

### Prerequisites

- Node.js 20 or newer
- PostgreSQL 14 or newer
- A free Gemini API key from https://aistudio.google.com/apikey

### 1. Create the database

```bash
psql -U postgres -c "CREATE DATABASE shelf_scanner;"
```

Tables are created automatically when the server starts.

### 2. Configure the server

```bash
cd server
cp .env.example .env      # on Windows: copy .env.example .env
```

Edit `server/.env` and set `GEMINI_API_KEY` and `DATABASE_URL`.

### 3. Install and run

From the project root:

```bash
npm install
npm run install:all
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:5000 (health check at `/api/health`)

## API

| Method | Endpoint          | Description                                  |
| ------ | ----------------- | -------------------------------------------- |
| POST   | `/api/scans`      | Upload an image (`image` field), run a scan  |
| GET    | `/api/scans`      | List recent scans                            |
| GET    | `/api/scans/:id`  | Get one scan with books and recommendations  |
| DELETE | `/api/scans/:id`  | Delete a scan                                |

## Project structure

```
shelf-scanner/
├── client/                 React + TypeScript app
│   └── src/
│       ├── components/     UploadZone, ScanResult, History
│       ├── services/       API calls
│       ├── App.tsx
│       └── types.ts
└── server/
    ├── config/             db connection + schema.sql
    ├── controllers/        request handlers
    ├── routes/             Express routes
    ├── services/           ocrService, geminiService
    └── server.js
```

## Limitations and ideas

- OCR struggles with rotated or stylised spine text, which is why the Gemini-vision fallback exists.
- Ideas: user accounts, cover images via Google Books API, "add to reading list", Docker setup, tests.

## Screenshots

Add screenshots of the app here after you run it (`docs/screenshot.png`).
