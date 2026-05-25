# Weather & Live Messaging — Full-Stack Code Challenge

A full-stack demo app that combines **city-based weather**, **authentication**, and **real-time messaging**. Users sign in, pick a city to view live weather (Open-Meteo), subscribe to WebSocket updates for that city, and receive toast notifications when new messages are broadcast to their active city.

---

## Tech Stack

| Layer | Technologies |
|-------|----------------|
| **Frontend** | React 18, Vite, TypeScript, `react-hot-toast`, CSS |
| **Backend** | Node.js, Express, TypeScript, `ws` (WebSockets) |
| **Data** | In-memory store (users, cities, messages) |
| **External API** | [Open-Meteo](https://open-meteo.com/) (no API key required) |

---

## Project Structure

The repo is split into two apps that run independently and communicate over HTTP and WebSockets (proxied in development).

```
weather app/
├── README.md                 # This file
├── backend/                  # REST API + WebSocket server (port 3001)
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts          # HTTP server entry point
│       ├── store.ts          # In-memory users, cities, messages
│       ├── websocket.ts      # WebSocket server + city-scoped broadcast
│       └── routes/
│           ├── auth.ts       # POST /api/login
│           └── messages.ts   # POST /api/messages, GET history
│
└── frontend/                 # React SPA (port 5173)
    ├── package.json
    ├── vite.config.ts        # Proxies /api and /ws → backend
    ├── index.html
    └── src/
        ├── App.tsx           # Auth-gated Login vs Home views
        ├── api/              # auth, weather, messages clients
        ├── components/
        │   ├── LoginView.tsx
        │   ├── HomeView.tsx
        │   └── MessageTrigger.tsx   # Built-in reviewer test panel
        ├── context/
        │   └── AuthContext.tsx
        ├── hooks/
        │   └── useCityWebSocket.tsx
        └── constants/
            └── cities.ts
```

### How frontend and backend connect

```text
Browser (http://localhost:5173)
    │
    ├─ POST /api/login          ──proxy──►  Express :3001
    ├─ POST /api/messages       ──proxy──►  Express :3001
    │
    └─ WebSocket /ws            ──proxy──►  ws :3001/ws
              │
              └─ subscribe { city }  →  receive { type: "message" }
```

During `npm run dev`, Vite forwards `/api` and `/ws` to the backend so the frontend can use relative URLs.

---

## Quick Start

You need **two terminal windows** — one for the backend, one for the frontend. There is no root-level `npm run dev`; run commands inside each folder.

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ (20+ recommended)
- npm (included with Node)

### 1. Install dependencies

**Backend:**

```bash
cd backend
npm install
```

**Frontend:**

```bash
cd frontend
npm install
```

### 2. Start the backend

```bash
cd backend
npm run dev
```

Expected output:

```text
API listening on http://localhost:3001
WebSocket endpoint: ws://localhost:3001/ws
Demo login: username=demo, password=demo123
```

Other scripts:

| Script | Command | Description |
|--------|---------|-------------|
| Development | `npm run dev` | Hot reload via `tsx watch` |
| Production build | `npm run build` | Compile TypeScript to `dist/` |
| Production run | `npm start` | Run compiled `dist/index.js` |

### 3. Start the frontend

In a **second** terminal:

```bash
cd frontend
npm run dev
```

Open the URL Vite prints (usually **http://localhost:5173/**).

Other scripts:

| Script | Command | Description |
|--------|---------|-------------|
| Development | `npm run dev` | Vite dev server |
| Production build | `npm run build` | Type-check + build to `dist/` |
| Preview build | `npm run preview` | Serve production build locally |

### 4. Sign in

| Field | Value |
|-------|-------|
| Username | `demo` |
| Password | `demo123` |

---

## Features Implemented

All requirements from the code challenge prompt are implemented end-to-end.

- **Authentication**
  - Login form with username and password
  - `POST /api/login` with hardcoded demo user
  - Token and user persisted in React state + `localStorage`
  - Conditional rendering: Login view when logged out, Home when logged in

- **Weather (Home page)**
  - City dropdown: Sydney, London, New York, Tokyo
  - Live weather from Open-Meteo (temperature + condition)
  - Fetches when the selected city changes

- **WebSocket live messaging**
  - WebSocket connection while on the Home page
  - Client sends `{ "type": "subscribe", "city": "<name>" }` so the server tracks the active city
  - Re-subscribes when the user changes city (room registration updates on the same connection)
  - Incoming `{ "type": "message", "data": { ... } }` events trigger animated toast notifications (`react-hot-toast`)

- **Message push mechanism**
  - `POST /api/messages` with `{ message, targetCity }`
  - Server validates city, stores message in memory, broadcasts via WebSockets to clients subscribed to that city
  - Built-in **Message Trigger Panel** on the Home page for easy testing (no `curl` required)

### Supported cities (backend + frontend)

Sydney, London, New York, Tokyo

### API reference

| Method | Path | Body / notes |
|--------|------|----------------|
| `POST` | `/api/login` | `{ "username", "password" }` |
| `GET` | `/api/cities` | List of supported cities |
| `POST` | `/api/messages` | `{ "message", "targetCity" }` → broadcasts via WS |
| `GET` | `/api/messages/:city` | Message history for a city |
| `GET` | `/health` | Health check |
| `WS` | `/ws` | Subscribe + receive live messages |

**WebSocket subscribe:**

```json
{ "type": "subscribe", "city": "London" }
```

**WebSocket broadcast payload:**

```json
{
  "type": "message",
  "data": {
    "id": "msg-...",
    "message": "Your text here",
    "targetCity": "London",
    "createdAt": "2026-05-25T12:00:00.000Z"
  }
}
```

---

## Testing Live Messages (Message Trigger Panel)

The fastest way to verify real-time toasts without external tools:

1. Start **both** servers (backend on `3001`, frontend on `5173`).
2. Open **http://localhost:5173** and sign in with `demo` / `demo123`.
3. In the **Choose a city** section, select **London** (or any city).
4. Wait for the green status: *“Listening for live messages in London”*.
5. Scroll to the **Message trigger panel** at the bottom of the page.
6. Set **Target city** to **London** (must match your active city to see a toast).
7. Enter a message and click **Send message**.

You should see a toast in the top-right with the message text.

### Verify city filtering

1. Keep your **active city** as **London**.
2. In the trigger panel, set **Target city** to **Tokyo** and send.
3. The request succeeds, but **no toast** appears (you are not subscribed to Tokyo).
4. Change your active city to **Tokyo** and send again — the toast should appear.

### Optional: test with curl

```bash
curl -X POST http://localhost:3001/api/messages \
  -H "Content-Type: application/json" \
  -d '{"message":"Rain expected this afternoon","targetCity":"London"}'
```

Use this when the browser is subscribed to London; the toast should show immediately.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `Unknown city: Sydney` | An old backend process may still be running. Stop port `3001` and restart: `lsof -ti :3001 \| xargs kill -9` then `cd backend && npm run dev` |
| `EADDRINUSE` on port 3001 | Only one backend instance should run. Kill the process on `3001` and start again. |
| Login or send fails | Ensure the backend is running before using the frontend. |
| No toast after send | **Target city** must match the city selected in the main dropdown (your WebSocket subscription). |

---

## License

Private code challenge project — use and modify as needed for review or interview purposes.
