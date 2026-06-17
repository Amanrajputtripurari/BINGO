# Ranking Service

> 12 nodes · cohesion 0.18

## Key Concepts

- **index.ts** (8 connections) — `server/src/index.ts`
- **socket.ts** (3 connections) — `client/src/services/socket.ts`
- **getSocket()** (3 connections) — `client/src/services/socket.ts`
- **registerSocketHandlers()** (2 connections) — `server/src/socket/handlers/index.ts`
- **connectSocket()** (2 connections) — `client/src/services/socket.ts`
- **io** (2 connections) — `server/src/index.ts`
- **disconnectSocket()** (1 connections) — `client/src/services/socket.ts`
- **app** (1 connections) — `server/src/index.ts`
- **CLIENT_DIST** (1 connections) — `server/src/index.ts`
- **__dirname** (1 connections) — `server/src/index.ts`
- **__filename** (1 connections) — `server/src/index.ts`
- **httpServer** (1 connections) — `server/src/index.ts`

## Relationships

- [[Socket Handlers]] (2 shared connections)

## Source Files

- `client/src/services/socket.ts`
- `server/src/index.ts`
- `server/src/socket/handlers/index.ts`

## Audit Trail

- EXTRACTED: 24 (92%)
- INFERRED: 2 (8%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*