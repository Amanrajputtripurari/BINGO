import type { Server, Socket } from 'socket.io';
import { GameService } from '../../modules/game/GameService.js';
import { roomService } from '../../modules/room/RoomService.js';
import { roomStore } from '../../services/RoomStore.js';
import { QUICK_EMOJIS, type ClientToServerEvents, type ErrorCode, type QuickEmojiName, type ServerToClientEvents } from '../../types/index.js';
import { normalizeRoomCode } from '../../utils/validators.js';

type IoServer = Server<ClientToServerEvents, ServerToClientEvents>;
type IoSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

let gameService: GameService;

function emitError(socket: IoSocket, code: ErrorCode, message: string): void {
  socket.emit('error', { code, message });
}

function getPlayerContext(socket: IoSocket): { roomCode: string; playerId: string } | null {
  const playerId = roomStore.getPlayerIdBySocket(socket.id);
  if (!playerId) return null;
  const room = roomStore.getRoomByPlayerId(playerId);
  if (!room) return null;
  return { roomCode: room.roomCode, playerId };
}

export function registerSocketHandlers(io: IoServer): void {
  gameService = new GameService(io);

  io.on('connection', (socket: IoSocket) => {
    socket.on('room:create', (payload, callback) => {
      const result = roomService.createRoom(socket.id, payload.playerName);
      if ('error' in result) {
        emitError(socket, 'INVALID_NAME', result.error);
        callback?.({ error: result.error });
        return;
      }

      const { room, player } = result;
      socket.join(room.roomCode);
      socket.emit('room:created', { roomCode: room.roomCode, playerId: player.playerId });
      gameService.broadcastRoom(room);
      callback?.({ roomCode: room.roomCode, playerId: player.playerId });
    });

    socket.on('room:join', (payload, callback) => {
      const roomCode = normalizeRoomCode(payload.roomCode);
      const result = roomService.joinRoom(socket.id, roomCode, payload.playerName, payload.playerId);

      if ('error' in result) {
        const code: ErrorCode = result.error.includes('not found')
          ? 'ROOM_NOT_FOUND'
          : result.error.includes('started')
            ? 'GAME_ALREADY_STARTED'
            : result.error.includes('full')
              ? 'ROOM_FULL'
              : 'INVALID_NAME';
        emitError(socket, code, result.error);
        callback?.({ error: result.error });
        return;
      }

      const { room, player } = result;
      socket.join(room.roomCode);
      gameService.broadcastRoom(room);
      callback?.({ success: true, playerId: player.playerId });
    });

    socket.on('game:start', (callback) => {
      const ctx = getPlayerContext(socket);
      if (!ctx) {
        emitError(socket, 'PLAYER_NOT_FOUND', 'You are not in a room.');
        callback?.({ error: 'Not in a room.' });
        return;
      }

      const room = roomStore.getRoom(ctx.roomCode);
      if (!room) {
        emitError(socket, 'ROOM_NOT_FOUND', 'Room not found.');
        callback?.({ error: 'Room not found.' });
        return;
      }

      const result = gameService.startGame(room, ctx.playerId);
      if ('error' in result) {
        emitError(socket, result.code as ErrorCode, result.error);
        callback?.({ error: result.error });
        return;
      }

      callback?.({ success: true });
    });

    socket.on('game:restart', (callback) => {
      const ctx = getPlayerContext(socket);
      if (!ctx) {
        emitError(socket, 'PLAYER_NOT_FOUND', 'You are not in a room.');
        callback?.({ error: 'Not in a room.' });
        return;
      }

      const room = roomStore.getRoom(ctx.roomCode);
      if (!room) {
        emitError(socket, 'ROOM_NOT_FOUND', 'Room not found.');
        callback?.({ error: 'Room not found.' });
        return;
      }

      const result = gameService.restartGame(room, ctx.playerId);
      if ('error' in result) {
        emitError(socket, result.code as ErrorCode, result.error);
        callback?.({ error: result.error });
        return;
      }

      callback?.({ success: true });
    });

    socket.on('number:select', (payload, callback) => {
      const ctx = getPlayerContext(socket);
      if (!ctx) {
        emitError(socket, 'PLAYER_NOT_FOUND', 'You are not in a room.');
        callback?.({ error: 'Not in a room.' });
        return;
      }

      const room = roomStore.getRoom(ctx.roomCode);
      if (!room) {
        emitError(socket, 'ROOM_NOT_FOUND', 'Room not found.');
        callback?.({ error: 'Room not found.' });
        return;
      }

      const result = gameService.selectNumber(room, ctx.playerId, payload.number);
      if ('error' in result) {
        emitError(socket, result.code as ErrorCode, result.error);
        callback?.({ error: result.error });
        return;
      }

      callback?.({ success: true });
    });

    socket.on('emoji:send', (payload, callback) => {
      const ctx = getPlayerContext(socket);
      if (!ctx) {
        emitError(socket, 'PLAYER_NOT_FOUND', 'You are not in a room.');
        callback?.({ error: 'Not in a room.' });
        return;
      }

      const room = roomStore.getRoom(ctx.roomCode);
      if (!room) {
        emitError(socket, 'ROOM_NOT_FOUND', 'Room not found.');
        callback?.({ error: 'Room not found.' });
        return;
      }

      if (!QUICK_EMOJIS.includes(payload.emoji)) {
        emitError(socket, 'INVALID_EMOJI', 'That emoji is not available.');
        callback?.({ error: 'Invalid emoji.' });
        return;
      }

      const player = roomStore.findPlayer(room, ctx.playerId);
      if (!player) {
        emitError(socket, 'PLAYER_NOT_FOUND', 'Player not found.');
        callback?.({ error: 'Player not found.' });
        return;
      }

      const reaction = {
        id: crypto.randomUUID(),
        emoji: payload.emoji as QuickEmojiName,
        playerId: player.playerId,
        playerName: player.playerName,
        timestamp: Date.now(),
      };

      io.to(room.roomCode).emit('emoji:broadcast', reaction);
      callback?.({ success: true });
    });

    socket.on('disconnect', () => {
      const playerId = roomStore.getPlayerIdBySocket(socket.id);
      if (!playerId) return;

      const room = roomStore.getRoomByPlayerId(playerId);
      if (!room) {
        roomStore.unregisterSocket(socket.id);
        return;
      }

      const player = roomStore.findPlayer(room, playerId);
      if (!player) return;

      roomStore.unregisterSocket(socket.id);

      // Ignore stale disconnect if player already reconnected on a newer socket
      if (player.socketId !== socket.id) {
        return;
      }

      roomService.scheduleDisconnectRemoval(room, playerId, () => {
        const currentRoom = roomStore.getRoom(room.roomCode);
        if (!currentRoom) return;

        const removed = roomService.removePlayer(currentRoom, playerId);
        if (!removed) return;

        io.to(currentRoom.roomCode).emit('player:left', {
          playerId: removed.playerId,
          playerName: removed.playerName,
        });

        currentRoom.activityLog.unshift({
          id: crypto.randomUUID(),
          message: `${removed.playerName} left the room`,
          timestamp: Date.now(),
          type: 'leave',
        });

        if (currentRoom.players.length === 0) {
          gameService.clearRoomTimer(currentRoom);
          roomStore.deleteRoom(currentRoom.roomCode);
          return;
        }

        if (currentRoom.status === 'playing' && currentRoom.currentTurnPlayerId === playerId) {
          gameService.clearRoomTimer(currentRoom);
          const active = currentRoom.playerOrder.filter((id) =>
            currentRoom.players.some((p) => p.playerId === id && p.status === 'ACTIVE'),
          );
          if (active.length > 0) {
            currentRoom.activeTurnOrder = active;
            currentRoom.currentTurnPlayerId = active[0];
            gameService.broadcastRoom(currentRoom);
          }
        } else {
          gameService.broadcastRoom(currentRoom);
        }
      });
    });
  });
}

export { gameService };
