# Game Engine

> 44 nodes · cohesion 0.10

## Key Concepts

- **InternalRoom** (30 connections) — `server/src/types/index.ts`
- **GameService.ts** (18 connections) — `server/src/modules/game/GameService.ts`
- **RoomStore** (15 connections) — `server/src/services/RoomStore.ts`
- **TurnManager** (10 connections) — `server/src/modules/game/TurnManager.ts`
- **GameService** (9 connections) — `server/src/modules/game/GameService.ts`
- **.selectNumber()** (8 connections) — `server/src/modules/game/GameService.ts`
- **LineDetector.ts** (7 connections) — `server/src/modules/game/LineDetector.ts`
- **RankingService.ts** (7 connections) — `server/src/modules/game/RankingService.ts`
- **.startTurn()** (7 connections) — `server/src/modules/game/TurnManager.ts`
- **getActivePlayerIds()** (6 connections) — `server/src/modules/game/RankingService.ts`
- **TurnManager.ts** (6 connections) — `server/src/modules/game/TurnManager.ts`
- **.broadcastRoom()** (5 connections) — `server/src/modules/game/GameService.ts`
- **.advanceTurn()** (5 connections) — `server/src/modules/game/TurnManager.ts`
- **.clearTimer()** (5 connections) — `server/src/modules/game/TurnManager.ts`
- **boardGenerator.ts** (5 connections) — `server/src/utils/boardGenerator.ts`
- **generateBoard()** (5 connections) — `server/src/utils/boardGenerator.ts`
- **.restartGame()** (4 connections) — `server/src/modules/game/GameService.ts`
- **.startGame()** (4 connections) — `server/src/modules/game/GameService.ts`
- **isNumberOnBoard()** (4 connections) — `server/src/modules/game/LineDetector.ts`
- **.startTimer()** (4 connections) — `server/src/modules/game/TurnManager.ts`
- **countCompletedLines()** (3 connections) — `server/src/modules/game/LineDetector.ts`
- **assignRank()** (3 connections) — `server/src/modules/game/RankingService.ts`
- **finalizeHeadToHead()** (3 connections) — `server/src/modules/game/RankingService.ts`
- **isGameFinished()** (3 connections) — `server/src/modules/game/RankingService.ts`
- **.broadcastTurn()** (3 connections) — `server/src/modules/game/TurnManager.ts`
- *... and 19 more nodes in this community*

## Relationships

- [[Socket Handlers]] (17 shared connections)
- [[Board Generator]] (2 shared connections)

## Source Files

- `server/src/modules/game/GameService.ts`
- `server/src/modules/game/LineDetector.ts`
- `server/src/modules/game/RankingService.ts`
- `server/src/modules/game/TurnManager.ts`
- `server/src/services/RoomStore.ts`
- `server/src/types/index.ts`
- `server/src/utils/boardGenerator.ts`

## Audit Trail

- EXTRACTED: 207 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*