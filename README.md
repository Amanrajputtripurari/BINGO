# BINGO - Real-Time Multiplayer

A production-quality real-time multiplayer Bingo game built with React, Socket.IO, and in-memory server state.

## Features

- Create/join rooms via 6-character code or invite link
- Turn-based gameplay with 15-second timer per turn
- Global number selection (each number pickable once)
- Automatic line detection and B-I-N-G-O progress
- Tournament mode: game continues until all players are ranked
- Real-time sync via Socket.IO
- Reconnection support (60s grace period)
- Responsive UI for desktop, tablet, and mobile

## Tech Stack

**Frontend:** React, Vite, TypeScript, TailwindCSS, ShadCN-style UI, Socket.IO Client

**Backend:** Node.js, Express, Socket.IO (in-memory state only)

## Getting Started

### Prerequisites

- Node.js 18+

### Install

```bash
npm install
```

### Development

Start both client and server:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

### How to Play

1. Open http://localhost:5173
2. Enter your name and **Create Room** (host)
3. Share the room code or invite link with friends
4. Players join with their names (minimum 2 players)
5. Host clicks **Start Game**
6. On your turn, click a number on your board (15s timer)
7. Complete 5 lines to earn a rank — game continues for others
8. Last player standing gets the final rank

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Server port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS origin |
| `VITE_SOCKET_URL` | `http://localhost:3001` | Socket.IO server URL |
| `VITE_APP_URL` | `http://localhost:5173` | Base URL for invite links |

## Project Structure

```
BINGO/
├── client/          # React frontend
└── server/          # Express + Socket.IO backend
```

## Socket Events

**Client → Server:** `room:create`, `room:join`, `game:start`, `number:select`

**Server → Client:** `room:update`, `game:start`, `turn:update`, `timer:update`, `number:selected`, `board:update`, `line:completed`, `player:won`, `rank:update`, `game:end`, `player:left`, `error`

## Build

### Development
```bash
npm run dev
```

### Production (single process — API + frontend + Socket.IO)

```bash
# 1. Install dependencies
npm install

# 2. Build for production (uses client/.env.production — same-origin socket)
npm run build:prod

# 3. Option A: run directly
npm start

# 3. Option B: run with PM2 (recommended)
npm install -g pm2
# Edit ecosystem.config.cjs → set CLIENT_ORIGIN to your domain
npm run start:pm2

# Useful PM2 commands
npm run logs:pm2      # view logs
npm run restart:pm2   # restart app
npm run stop:pm2      # stop app
```

Open **http://localhost:3001** — frontend and backend run on the **same port**.

### Environment variables (production)

| Variable | Where | Description |
|----------|-------|-------------|
| `NODE_ENV` | server | Set to `production` |
| `PORT` | server | Default `3001` |
| `CLIENT_ORIGIN` | server / PM2 | Your public URL, e.g. `https://bingo.example.com` |
| `VITE_APP_URL` | client build | Public URL for invite links (empty = same origin) |
| `VITE_SOCKET_URL` | client build | Leave empty in production for same-origin Socket.IO |

Copy `.env.example` and edit `ecosystem.config.cjs` before deploying.

## Knowledge Graph (graphify)

This repo includes a [graphify](https://github.com/safishamsi/graphify) knowledge graph for architecture navigation.

**First-time setup:**

```bash
npm run graphify:setup   # creates .venv-graphify and installs graphifyy
npm run graphify         # AST-only rebuild (no LLM cost)
```

**Outputs** in `graphify-out/`:

| File | Purpose |
|------|---------|
| `graph.html` | Interactive graph — open in browser |
| `GRAPH_REPORT.md` | Architecture audit (god nodes, communities) |
| `graph.json` | Raw graph data |
| `wiki/index.md` | Agent-friendly wiki entry point |

**Keep graph current after code changes:**

```bash
npm run graphify         # fast AST update
npm run graphify:watch   # auto-update on file changes
```

Git hooks (post-commit) also run AST updates automatically. Cursor rule at `.cursor/rules/graphify.mdc` tells agents to use the graph before exploring code.

### PM2 notes

- Use **1 instance** (`instances: 1`) — game state is in-memory on a single process
- For scaling later you will need Redis + Socket.IO adapter
