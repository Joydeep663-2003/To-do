# Lobby — Real-Time Chat

Full-stack chat app: **Next.js** + **Strapi** + **Socket.io**.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![Strapi](https://img.shields.io/badge/Strapi-4-purple) ![Socket.io](https://img.shields.io/badge/Socket.io-4-green)

## Features

- Username register / login (JWT)
- Join named chat rooms (e.g. `general`)
- Real-time messaging and online presence
- Message history from database
- Strapi admin CMS to manage messages

## Tech stack

| Layer | Tech | Port |
|-------|------|------|
| Frontend | Next.js 14, TypeScript, Tailwind | 3000 |
| Backend | Strapi 4, SQLite | 1337 |
| Real-time | Express, Socket.io | 3001 |

## Prerequisites

- **Node.js 20 LTS** (Strapi 4 requires Node 18–20)
- npm 8+

## Quick start

### Option A — one script (Windows)

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

### Option B — three terminals

```powershell
# Terminal 1
cd socket-server
copy .env.example .env
npm install
npm run dev

# Terminal 2
cd backend
copy .env.example .env
node ..\scripts\generate-env.js --write
npm install
npm run develop

# Terminal 3
cd frontend
copy .env.local.example .env.local
npm install
npm run dev
```

Open **http://localhost:3000** (chat) and **http://localhost:1337/admin** (Strapi admin, first-time setup).

## Project structure

```
├── frontend/       # Next.js chat UI
├── backend/        # Strapi API + auth + messages
├── socket-server/  # WebSocket rooms & broadcast
├── scripts/        # Env helper
└── docs/           # Architecture notes
```

## Architecture

1. User sends message → Strapi REST API (persisted)
2. Strapi `afterCreate` lifecycle → webhook → Socket.io server
3. Socket.io broadcasts `message:new` to everyone in the room

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

## Environment files

Copy examples before first run (never commit real `.env`):

- `backend/.env.example` → `backend/.env`
- `socket-server/.env.example` → `socket-server/.env`
- `frontend/.env.local.example` → `frontend/.env.local`

## Author

Joydeep Gharami
