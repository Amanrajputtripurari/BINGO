import { v4 as uuidv4 } from 'uuid';
import { roomStore } from '../../services/RoomStore.js';
import type { InternalRoom, Player } from '../../types/index.js';
import { GAME_CONSTANTS } from '../../types/index.js';
import { generateBoard } from '../../utils/boardGenerator.js';
import { generateRoomCode } from '../../utils/roomCodeGenerator.js';
import { validatePlayerName } from '../../utils/validators.js';

function createPlayer(socketId: string, playerName: string, isHost: boolean): Player {
  return {
    socketId,
    playerId: uuidv4(),
    playerName: playerName.trim(),
    board: generateBoard(),
    completedLines: 0,
    rank: null,
    status: 'ACTIVE',
    isHost,
  };
}

function createEmptyRoom(roomCode: string, host: Player): InternalRoom {
  return {
    roomCode,
    status: 'waiting',
    hostPlayerId: host.playerId,
    players: [host],
    playerOrder: [host.playerId],
    activeTurnOrder: [],
    currentTurnPlayerId: null,
    globalSelectedNumbers: [],
    turnTimeRemaining: GAME_CONSTANTS.TURN_TIME_SECONDS,
    rankings: [],
    activityLog: [],
    nextRank: 1,
    turnTimer: null,
    disconnectTimers: new Map(),
  };
}

export class RoomService {
  createRoom(socketId: string, playerName: string): { room: InternalRoom; player: Player } | { error: string } {
    const validation = validatePlayerName(playerName);
    if (!validation.valid) return { error: validation.message };

    let roomCode = generateRoomCode();
    while (roomStore.getRoom(roomCode)) {
      roomCode = generateRoomCode();
    }

    const host = createPlayer(socketId, playerName, true);
    const room = createEmptyRoom(roomCode, host);

    room.activityLog.push({
      id: uuidv4(),
      message: `${host.playerName} created the room`,
      timestamp: Date.now(),
      type: 'join',
    });

    roomStore.createRoom(room);
    return { room, player: host };
  }

  joinRoom(
    socketId: string,
    roomCode: string,
    playerName: string,
    existingPlayerId?: string,
  ): { room: InternalRoom; player: Player; reconnected: boolean } | { error: string } {
    const room = roomStore.getRoom(roomCode);
    if (!room) return { error: 'Room not found.' };

    if (existingPlayerId) {
      const existing = roomStore.findPlayer(room, existingPlayerId);
      if (existing) {
        const oldSocketId = existing.socketId;
        existing.socketId = socketId;
        if (oldSocketId !== socketId) {
          roomStore.unregisterSocket(oldSocketId);
        }
        roomStore.registerSocket(existingPlayerId, socketId);
        const timer = room.disconnectTimers.get(existingPlayerId);
        if (timer) {
          clearTimeout(timer);
          room.disconnectTimers.delete(existingPlayerId);
        }

        room.activityLog.unshift({
          id: uuidv4(),
          message: `${existing.playerName} reconnected`,
          timestamp: Date.now(),
          type: 'join',
        });
        room.activityLog = room.activityLog.slice(0, 50);

        return { room, player: existing, reconnected: true };
      }

      // Room code may be stale after refresh — try locating player by id
      const roomByPlayer = roomStore.getRoomByPlayerId(existingPlayerId);
      if (roomByPlayer) {
        const player = roomStore.findPlayer(roomByPlayer, existingPlayerId);
        if (player) {
          const oldSocketId = player.socketId;
          player.socketId = socketId;
          if (oldSocketId !== socketId) {
            roomStore.unregisterSocket(oldSocketId);
          }
          roomStore.registerSocket(existingPlayerId, socketId);
          const timer = roomByPlayer.disconnectTimers.get(existingPlayerId);
          if (timer) {
            clearTimeout(timer);
            roomByPlayer.disconnectTimers.delete(existingPlayerId);
          }
          return { room: roomByPlayer, player, reconnected: true };
        }
      }
    }

    if (room.status !== 'waiting') {
      return { error: 'Game has already started.' };
    }

    if (room.players.length >= GAME_CONSTANTS.MAX_PLAYERS) {
      return { error: 'Room is full.' };
    }

    const validation = validatePlayerName(playerName);
    if (!validation.valid) return { error: validation.message };

    const player = createPlayer(socketId, playerName, false);
    room.players.push(player);
    room.playerOrder.push(player.playerId);
    roomStore.addPlayerMapping(player.playerId, room.roomCode);
    roomStore.registerSocket(player.playerId, socketId);

    room.activityLog.unshift({
      id: uuidv4(),
      message: `${player.playerName} joined the room`,
      timestamp: Date.now(),
      type: 'join',
    });
    room.activityLog = room.activityLog.slice(0, 50);

    return { room, player, reconnected: false };
  }

  promoteHost(room: InternalRoom): void {
    const host = room.players.find((p) => p.playerId === room.hostPlayerId);
    if (host) host.isHost = false;

    const nextHost = room.players.find((p) => p.status === 'ACTIVE');
    if (nextHost) {
      nextHost.isHost = true;
      room.hostPlayerId = nextHost.playerId;
    }
  }

  removePlayer(room: InternalRoom, playerId: string): Player | undefined {
    const index = room.players.findIndex((p) => p.playerId === playerId);
    if (index === -1) return undefined;

    const [removed] = room.players.splice(index, 1);
    room.playerOrder = room.playerOrder.filter((id) => id !== playerId);
    room.activeTurnOrder = room.activeTurnOrder.filter((id) => id !== playerId);
    room.rankings = room.rankings.filter((r) => r.playerId !== playerId);
    roomStore.removePlayerMapping(playerId);

    if (removed.playerId === room.hostPlayerId && room.players.length > 0) {
      this.promoteHost(room);
    }

    if (room.currentTurnPlayerId === playerId) {
      room.currentTurnPlayerId = null;
    }

    return removed;
  }

  scheduleDisconnectRemoval(room: InternalRoom, playerId: string, onExpire: () => void): void {
    const existing = room.disconnectTimers.get(playerId);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(() => {
      room.disconnectTimers.delete(playerId);
      onExpire();
    }, GAME_CONSTANTS.RECONNECT_GRACE_MS);

    room.disconnectTimers.set(playerId, timer);
  }

  cancelDisconnectRemoval(room: InternalRoom, playerId: string): void {
    const timer = room.disconnectTimers.get(playerId);
    if (timer) {
      clearTimeout(timer);
      room.disconnectTimers.delete(playerId);
    }
  }
}

export const roomService = new RoomService();
