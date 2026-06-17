import type { Server } from 'socket.io';
import type { ClientToServerEvents, InternalRoom, ServerToClientEvents } from '../../types/index.js';
import { GAME_CONSTANTS } from '../../types/index.js';
import { getActivePlayerIds } from './RankingService.js';

type IoServer = Server<ClientToServerEvents, ServerToClientEvents>;

export class TurnManager {
  private io: IoServer;
  private onTurnChange?: (room: InternalRoom) => void;

  constructor(io: IoServer, onTurnChange?: (room: InternalRoom) => void) {
    this.io = io;
    this.onTurnChange = onTurnChange;
  }

  startTurn(room: InternalRoom): void {
    this.clearTimer(room);
    room.activeTurnOrder = getActivePlayerIds(room);

    if (room.activeTurnOrder.length === 0) {
      room.currentTurnPlayerId = null;
      return;
    }

    if (!room.currentTurnPlayerId || !room.activeTurnOrder.includes(room.currentTurnPlayerId)) {
      room.currentTurnPlayerId = room.activeTurnOrder[0];
    }

    room.turnTimeRemaining = GAME_CONSTANTS.TURN_TIME_SECONDS;
    this.broadcastTurn(room);
    this.startTimer(room);
  }

  advanceTurn(room: InternalRoom, reason: 'select' | 'timeout' = 'select'): void {
    room.activeTurnOrder = getActivePlayerIds(room);
    if (room.activeTurnOrder.length === 0) {
      room.currentTurnPlayerId = null;
      this.clearTimer(room);
      return;
    }

    const timedOutPlayerId = reason === 'timeout' ? room.currentTurnPlayerId : null;
    const currentIndex = room.currentTurnPlayerId
      ? room.activeTurnOrder.indexOf(room.currentTurnPlayerId)
      : -1;

    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % room.activeTurnOrder.length : 0;
    room.currentTurnPlayerId = room.activeTurnOrder[nextIndex];

    if (reason === 'timeout' && timedOutPlayerId) {
      const player = room.players.find((p) => p.playerId === timedOutPlayerId);
      if (player) {
        room.activityLog.unshift({
          id: crypto.randomUUID(),
          message: `${player.playerName} ran out of time`,
          timestamp: Date.now(),
          type: 'timeout',
        });
        room.activityLog = room.activityLog.slice(0, 50);
      }
    }

    this.startTurn(room);
    this.onTurnChange?.(room);
  }

  private startTimer(room: InternalRoom): void {
    this.clearTimer(room);

    room.turnTimer = setInterval(() => {
      if (room.status !== 'playing') {
        this.clearTimer(room);
        return;
      }

      room.turnTimeRemaining -= 1;
      this.io.to(room.roomCode).emit('timer:update', { turnTimeRemaining: room.turnTimeRemaining });

      if (room.turnTimeRemaining <= 0) {
        this.clearTimer(room);
        this.advanceTurn(room, 'timeout');
      }
    }, 1000);
  }

  private broadcastTurn(room: InternalRoom): void {
    this.io.to(room.roomCode).emit('turn:update', {
      currentTurnPlayerId: room.currentTurnPlayerId,
      activeTurnOrder: [...room.activeTurnOrder],
    });
    this.io.to(room.roomCode).emit('timer:update', { turnTimeRemaining: room.turnTimeRemaining });
  }

  clearTimer(room: InternalRoom): void {
    if (room.turnTimer) {
      clearInterval(room.turnTimer);
      room.turnTimer = null;
    }
  }
}
