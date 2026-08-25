# Interview AI

A lightweight interview-report generator that combines a Node.js + Express backend with AI-assisted report generation. It helps create structured interview summaries and exportable PDFs from candidate responses using a generative AI backend service.

## Stack
- Language(s): JavaScript (backend) — frontend assets present in `Frontend` (JS/SCSS/HTML)
- Framework / runtime: Node.js + Express
- Notable libraries observed:
  - Express (HTTP server)
  - jsonwebtoken / cookies (JWT-based auth via cookies)
  - bcryptjs (password hashing)
  - zod + zod-to-json-schema (request validation / schema tooling)
  - Puppeteer + pdf tools (HTML → PDF generation)
  - Google Generative AI client (AI-based report generation)

## What this does
Interview AI accepts user-submitted interview data (self-descriptions, job descriptions, answers, etc.), uses a generative AI model to produce a structured interview report and can render that report to a PDF. The backend exposes authentication (register/login/logout) and interview-related API endpoints. AI model configuration and behavior are handled in a dedicated AI service module.

---

## Quick start

Prerequisites
- Node.js (>= 14 recommended)
- A MongoDB instance (the backend uses Mongoose-style models for persistence)
- Generative AI API key (e.g., Google GenAI or whichever model the service is configured for)

Backend (core)
1. cd into the backend:
   - cd Backend
2. Install dependencies:
   - npm install
3. Copy the example environment file and populate required variables:
   - cp .env.example .env
   - Edit `.env` to add your secrets (DB URI, JWT secret, AI API key, client URL, etc.)
4. Start the server:
   - npm start
   - or: node server.js

Frontend (notes)
- This repository contains a `Frontend/` directory. Typical steps are:
  - cd Frontend
  - npm install
  - npm run dev / npm start
- The frontend expects the backend API to be available at the configured client/backend URLs (see environment configuration).

---

## Environment (common / observed)
Copy from `.env.example` (Backend/.env.example) into `.env` and set:
- NODE_ENV — development/production
- PORT — backend port (e.g., 5173 in some defaults)
- CLIENT_URL — frontend origin(s) allowed by CORS
- JWT_SECRET / JWT settings — used for auth signing
- GOOGLE_GENAI_API_KEY or equivalent — key used by the AI service
- GEMINI_MODEL / GEMINI (or configured model name) — model identifier used by the AI service
- MONGODB_URI (or similar) — MongoDB connection string

(The repository includes `.env.example` in Backend — use that to populate exact variable names.)

---

## API (high-level)
The backend mounts its API routes under `/api`. The following areas are present (controller names and routes observed):

- Authentication (`/api/auth`)
  - Register a new user
  - Login (returns JWT in a secure cookie)
  - Logout (clears token and may add to token blacklist)
  - Endpoints use bcryptjs for password hashing and jsonwebtoken for token creation

- Interview (`/api/interview`)
  - Endpoints to submit data to generate an AI-powered interview report
  - Endpoints to generate a PDF/Resume-style PDF from HTML (the service uses Puppeteer + PDF tooling)
  - Endpoints to fetch stored interview reports

Health check
- The backend exposes a health endpoint (`/api/health` or similar) that reports API status, DB connectivity and some runtime details.

Note: For exact route paths and request/response schemas, consult the `Backend/src/routes/` and `Backend/src/controllers/` files.

---

## Key modules & where to look

- Backend/
  - server.js — tiny bootstrap/startup
  - src/app.js — express app configuration, CORS, route mounting, health check
  - src/controllers/
    - auth.controller.js — register, login, logout, current-user
    - interview.controller.js — generate reports, PDF generation and report retrieval
  - src/services/
    - ai.service.js — integration with the generative AI model, PDF helper generation (Puppeteer + html → PDF utilities), schema validation (zod)
  - src/models/ — Mongoose models (users, token blacklists, interview reports)
  - src/routes/ — route definitions wired into controllers
  - .env.example — example env vars

- Frontend/
  - Frontend/ (UI project — JS/SCSS/HTML): contains the client; run and configure separately.

---

## Development notes & implementation details
- Authentication is cookie-based with JWTs; the server sets a `token` cookie on login and verifies it on protected endpoints. There is a token blacklist model to revoke tokens on logout.
- The AI service leverages a cloud generative model client; model name and API key are taken from environment configuration.
- Reports can be generated as HTML and rendered to PDF via Puppeteer and converted/validated using a PDF parsing helper.
- Input validation uses zod schemas (and zod-to-json-schema in places).

---

## Recommended commands
Backend
- Install: npm install
- Start (development): npm run dev or node server.js
- Production: set NODE_ENV=production and run via a process manager

Frontend (typical)
- Install: cd Frontend && npm install
- Start: npm run dev

---

## Contributing
- Feel free to open issues or PRs.
- Suggested improvements:
  - Add API documentation (Swagger or OpenAPI)
  - Add integration tests for AI service and PDF generation
  - Harden auth (refresh tokens, better blacklist expiration handling)
  - Add CI to run lint/test on PRs

---

## License
- No license file was found in the repository snapshot. Add a LICENSE file (MIT / Apache-2.0 / etc.) to make usage terms explicit.
