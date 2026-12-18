# AI-Powered Shelf Scanner

Take a photo of your bookshelf. The app reads the book spines, identifies books you own, and recommends what to read next based on your shelf.

## How it works

React + TypeScript client → Express API → Tesseract OCR → Google Gemini → PostgreSQL.

## Tech stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express.js, Multer
- Authentication: JWT sessions and bcrypt password hashing
- OCR: Tesseract.js
- AI: Google Gemini API (`@google/genai`)
- Database: PostgreSQL (`pg`)

## Features

- Upload or capture a photo of a shelf or single cover
- OCR text extraction with Gemini vision fallback
- Book identification and personalised recommendations
- Account registration and sign-in
- Private, account-specific scan history
- Scan history saved in PostgreSQL
- Responsive UI

## Local setup

Requirements: Node.js 20+, PostgreSQL 14+, and a Gemini API key.

1. Create a PostgreSQL database named `shelf_scanner`.
2. Copy `server/.env.example` to `server/.env`.
3. Set `GEMINI_API_KEY`, `DATABASE_URL`, and a strong random `JWT_SECRET` (at least 32 characters). Keep these values private and never add them to frontend environment variables.
4. From the repository root run:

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
  - `JWT_SECRET`: a randomly generated secret with at least 32 characters
  - `CLIENT_ORIGIN`: your exact Vercel deployment URL (no trailing slash). Add additional origins separated by commas if needed.
  - `NODE_ENV`: `production`
  - `NODE_VERSION`: `20` (if your service allows setting it)

### Frontend (Vercel)

- Import this repository.
- Set **Root Directory** to `client`.
- Framework preset: **Vite**.
- Build command: `npm run build`
- Output directory: `dist`
- Add environment variable `VITE_API_URL` with your Render service base URL (no trailing slash).
- Redeploy after setting or changing environment variables.

### Verify the deployment

1. Open `https://YOUR-RENDER-SERVICE.onrender.com/api/health`; it should return `{"status":"ok"}`.
2. Open the Vercel site and create an account or sign in.
3. Try a clear JPG, PNG, or WebP shelf photo.
4. Confirm that scan history is visible only after signing in.
5. If the API responds with an error, check the Render service logs. Never put the Gemini key or JWT secret in a `VITE_*` variable or frontend code.

## Authentication API

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in and receive a short-lived JWT |
| GET | `/api/auth/me` | Get the signed-in account |
| POST | `/api/auth/logout` | Client sign-out |

Authenticated API calls send the JWT in the `Authorization: Bearer` header. The frontend keeps the short-lived token in session storage, so it is cleared when the browser tab session ends. Passwords are stored as bcrypt hashes, never as plain text.

## Scan API

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/scans` | Upload an image using the `image` form field |
| GET | `/api/scans` | List the signed-in user's recent scans |
| GET | `/api/scans/:id` | Get one of the signed-in user's scans |
| DELETE | `/api/scans/:id` | Delete one of the signed-in user's scans |

Existing scans created before account support are retained in the database but remain unassigned to an account; they are not exposed to newly registered users.
