# Frontend

React + Vite + TypeScript weather app with login and Open-Meteo integration.

## Run

Start the backend first (`cd ../backend && npm run dev`), then:

```bash
npm install
npm run dev
```

Open http://localhost:5173

**Demo login:** `demo` / `demo123`

## Features

- **Login** — posts to `/api/login`, persists token + user in `localStorage`
- **Home** — city dropdown (Sydney, London, New York, Tokyo), live weather from [Open-Meteo](https://open-meteo.com/)
- Auth-gated views via `AuthContext` (no router dependency)
