# Socket Handlers

> 22 nodes · cohesion 0.15

## Key Concepts

- **index.ts** (15 connections) — `server/src/socket/handlers/index.ts`
- **RoomService.ts** (13 connections) — `server/src/modules/room/RoomService.ts`
- **RoomService** (8 connections) — `server/src/modules/room/RoomService.ts`
- **.createRoom()** (6 connections) — `server/src/modules/room/RoomService.ts`
- **RoomStore.ts** (5 connections) — `server/src/services/RoomStore.ts`
- **createPlayer()** (4 connections) — `server/src/modules/room/RoomService.ts`
- **.joinRoom()** (4 connections) — `server/src/modules/room/RoomService.ts`
- **validators.ts** (4 connections) — `server/src/utils/validators.ts`
- **validatePlayerName()** (4 connections) — `server/src/utils/validators.ts`
- **.promoteHost()** (3 connections) — `server/src/modules/room/RoomService.ts`
- **.removePlayer()** (3 connections) — `server/src/modules/room/RoomService.ts`
- **generateRoomCode()** (3 connections) — `server/src/utils/roomCodeGenerator.ts`
- **createEmptyRoom()** (2 connections) — `server/src/modules/room/RoomService.ts`
- **.cancelDisconnectRemoval()** (2 connections) — `server/src/modules/room/RoomService.ts`
- **.scheduleDisconnectRemoval()** (2 connections) — `server/src/modules/room/RoomService.ts`
- **QUICK_EMOJIS** (2 connections) — `server/src/types/index.ts`
- **roomCodeGenerator.ts** (2 connections) — `server/src/utils/roomCodeGenerator.ts`
- **normalizeRoomCode()** (2 connections) — `server/src/utils/validators.ts`
- **emitError()** (1 connections) — `server/src/socket/handlers/index.ts`
- **getPlayerContext()** (1 connections) — `server/src/socket/handlers/index.ts`
- **IoServer** (1 connections) — `server/src/socket/handlers/index.ts`
- **IoSocket** (1 connections) — `server/src/socket/handlers/index.ts`

## Relationships

- [[Game Engine]] (17 shared connections)
- [[Ranking Service]] (2 shared connections)
- [[Board Generator]] (1 shared connections)

## Source Files

- `server/src/modules/room/RoomService.ts`
- `server/src/services/RoomStore.ts`
- `server/src/socket/handlers/index.ts`
- `server/src/types/index.ts`
- `server/src/utils/roomCodeGenerator.ts`
- `server/src/utils/validators.ts`

## Audit Trail

- EXTRACTED: 88 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*