# HealthZone — Personal Health Assistant Dashboard

**Ao vivo:** [https://project-54dd8.vercel.app](https://project-54dd8.vercel.app)  
Portfólio: [danielpro.dev](https://danielpro.dev)

A modern, full-stack personal wellness dashboard built with React + Vite + TypeScript (frontend) and Express + SQLite (backend).

## Features

- **Dashboard** — Health score, hydration, heart rate, BMI, medications, streaks
- **Water Tracker** — Log intake, daily goals, weekly history, progress visualization
- **Heart Rate** — Manual BPM logging, trend charts, health zones
- **Medical Management** — Medications, allergies, conditions, emergency contacts
- **Analytics** — Weekly charts for hydration and heart rate
- **Health Tips** — Categorized wellness advice
- **Telemedicine** — Mock doctor cards, appointment booking
- **Emergency** — Medical ID card, emergency contacts, quick-call
- **Settings** — Profile, theme toggle, water goal
- **Dark Mode** — Premium dark theme with smooth transitions

## Quick Start

### Option 1: Click-to-Run (Windows)
Double-click `start.bat`

### Option 2: Manual
```bash
npm install
npm run dev
```

The app will be available at **http://localhost:5173**

## Demo Account

- **Email:** demo@healthzone.app
- **Password:** demo123
- Username `demo` also signs in with the same password. The live Express API only knows that username; the email is accepted in browser demo mode. The login field stays `demo` until demo mode is confirmed, so a running API still accepts the prefilled form.

## Browser demo mode

The public website at [https://project-54dd8.vercel.app](https://project-54dd8.vercel.app) currently has no API: `GET /api/health` returns 404, so sign-in cannot reach Express. **This repository change does not redeploy that website.** It stays on the previous build until the owner redeploys.

On startup the client calls `GET /api/health` with a 2.5s timeout.

- If the response is `{ "status": "ok" }`, pages keep using the Express API exactly as before. Server behaviour is unchanged.
- If the check fails (network error, 404, or timeout), the app enters demo mode. The same axios paths are answered from one `localStorage` key, `hz_demo_v1`.

Demo sign-in is `demo@healthzone.app` / `demo123`. Any other password is rejected with the login page's existing error. Register can add another user in this browser. Water, heart rate, medications, allergies, conditions, emergency contacts, appointments, settings, and tips are stored together. The seeded rows are sample demo data, not medical records. Logout clears the session and leaves that database in place.

While demo mode is on, the login screen and the app shell show: «Modo de demonstração neste browser — o servidor não está disponível. Os dados ficam neste dispositivo.»

```bash
node tests/demo-store.test.mjs
cd client && npx tsc --noEmit
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, TailwindCSS v3 |
| Animations | Framer Motion |
| Charts | Recharts |
| State | Zustand |
| Icons | Lucide React |
| Backend | Express.js, Node.js |
| Database | SQLite (better-sqlite3) |
| Auth | JWT + bcrypt |

## Project Structure

```
healthzone/
├── client/          # React frontend
│   └── src/
│       ├── components/  # UI + layout components
│       ├── pages/       # Route pages
│       ├── store/       # Zustand stores
│       ├── services/    # API client
│       ├── animations/  # Framer Motion variants
│       └── types/       # TypeScript types
├── server/          # Express backend
│   ├── routes/      # API routes
│   ├── database/    # SQLite init + seed
│   ├── middleware/   # Auth + error handling
│   └── utils/       # JWT helpers
├── database/        # SQLite DB file (auto-created)
├── start.bat        # Click-to-run
└── package.json     # Root orchestrator
```
