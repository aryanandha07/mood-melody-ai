# Mood Melody AI — Adaptive Music Curation & Audio Engine

> **An industry-ready full-stack AI music discovery platform combining Google Gemini structured curation, Spotify OAuth & catalog verification, bounded LRU/TTL caching, and a code-split React 19 + Tailwind v4 interface.**

![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?style=for-the-badge&logo=docker&logoColor=white)

---

## Interface Preview

![Mood Melody AI Landing Interface](docs/images/mood_melody_home.png)

---

## Architecture & Engineering Highlights

```mermaid
flowchart LR
    UI["React 19 + Vite SPA<br/>Lazy PlaylistView + Audio Hook"] -->|"POST /api/recommendations<br/>GET /api/auth/spotify/url"| API["Express 4 API<br/>Rate Limiter + Security Headers"]
    API -->|"LRU + TTL Cache<br/>15m Playlists / 6h Tracks"| CACHE["TtlCache&lt;T&gt;<br/>O(1) Map Eviction"]
    API -->|"Structured JSON Schema"| GEMINI["Google Gemini API<br/>(with Curated Fallback)"]
    API -->|"Cached Client Credentials<br/>+ CSRF-Verified OAuth"| SPOTIFY["Spotify Web API<br/>Track Verification &amp; Profile"]
```

### Key Production Upgrades
- **Bounded LRU + TTL Caching (`server/services/cache.ts`)**: Caches Spotify Client Credentials tokens (with in-flight request deduplication), verified Spotify track metadata (6-hour TTL), and preset playlist recommendations (15-minute TTL) for sub-5ms repeat responses.
- **Hardened OAuth & Security (`server/middleware/security.ts`, `server/services/spotify.ts`)**:
  - Cryptographic one-time OAuth `state` verification preventing CSRF and callback replay attacks.
  - Origin-scoped `postMessage` handshake (no wildcard `*` token broadcast).
  - Sliding-window per-IP rate limiting on `/api/recommendations`, `AbortSignal.timeout(6000)` on upstream calls, and standard security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
- **Lean Multi-Stage Production Build (`Dockerfile`)**: Dynamically imports Vite only in development (`NODE_ENV !== "production"`), bundles the server into a 30 KB CommonJS artifact (`dist/server.cjs`), code-splits `PlaylistView`, and runs as non-root `node` in Alpine Linux with a `/api/health` Docker health check.
- **Automated Test Suite & CI (`tests/server.test.ts`, `.github/workflows/ci.yml`)**: Covers LRU eviction, TTL expiration, `/api/health`, recommendation caching & validation, OAuth CSRF replay protection, and 429 rate limiting.

---

## Quickstart

### 1. Local Development
```bash
git clone https://github.com/aryanandha07/mood-melody-ai.git
cd mood-melody-ai
npm install
cp .env.example .env   # Optional: add GEMINI_API_KEY and SPOTIFY_CLIENT_ID/SECRET
npm run dev
```
Open **http://localhost:3000**. Without API keys, the app runs seamlessly in curated fallback + simulated Spotify OAuth mode.

### 2. Verify Typecheck, Tests & Production Build
```bash
npm run lint
npm test
npm run build
npm start
```

### 3. Run via Docker / Docker Compose
```bash
docker compose up --build -d
```
Or directly with Docker:
```bash
docker build -t mood-melody-ai .
docker run -d -p 3000:3000 --env-file .env --name mood-melody mood-melody-ai
```

### 4. One-Click Cloud Deploy (Render Blueprint)
This repository includes [render.yaml](render.yaml) configured for Docker runtime with `/api/health` checks:
1. Create a new **Blueprint** or **Web Service (Docker)** on [Render](https://render.com/) pointing to `aryanandha07/mood-melody-ai`.
2. Add `GEMINI_API_KEY` (and optional `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `APP_URL`) in Environment Variables.

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service status, uptime, integration flags, and LRU cache hit/miss metrics |
| `POST` | `/api/recommendations` | Synthesizes 5 mood-matched tracks via Gemini + Spotify verification (or curated fallback) |
| `GET` | `/api/auth/spotify/url` | Generates CSRF-protected Spotify OAuth URL (or simulated local handshake) |
| `GET` | `/auth/callback` | Validates one-time OAuth `state` and completes popup handshake |
