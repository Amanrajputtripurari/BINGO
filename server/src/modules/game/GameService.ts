import { v4 as uuidv4 } from 'uuid';
import type { Server } from 'socket.io';
import { roomStore } from '../../services/RoomStore.js';
import type { ClientToServerEvents, InternalRoom, ServerToClientEvents } from '../../types/index.js';
import { GAME_CONSTANTS } from '../../types/index.js';
import { generateBoard } from '../../utils/boardGenerator.js';
import { countCompletedLines, isNumberOnBoard } from './LineDetector.js';
import { assignRank, finalizeHeadToHead, getActivePlayerIds, isGameFinished } from './RankingService.js';
import { TurnManager } from './TurnManager.js';

type IoServer = Server<ClientToServerEvents, ServerToClientEvents>;

export class GameService {
  private io: IoServer;
  private turnManager: TurnManager;

  constructor(io: IoServer) {
    this.io = io;
    this.turnManager = new TurnManager(io);
  }

  startGame(room: InternalRoom, hostPlayerId: string): { success: true } | { error: string; code: string } {
    if (room.hostPlayerId !== hostPlayerId) {
      return { error: 'Only the host can start the game.', code: 'NOT_HOST' };
    }

    if (room.status !== 'waiting') {
      return { error: 'Game has already started.', code: 'GAME_ALREADY_STARTED' };
    }

    if (room.players.length < GAME_CONSTANTS.MIN_PLAYERS) {
      return { error: `Need at least ${GAME_CONSTANTS.MIN_PLAYERS} players to start.`, code: 'NOT_ENOUGH_PLAYERS' };
    }

    room.status = 'playing';
    room.globalSelectedNumbers = [];
    room.activeTurnOrder = getActivePlayerIds(room);
    room.currentTurnPlayerId = room.activeTurnOrder[0] ?? null;

    room.activityLog.unshift({
      id: uuidv4(),
      message: 'Game started!',
      timestamp: Date.now(),
      type: 'start',
    });

    this.io.to(room.roomCode).emit('game:start', {
      roomCode: room.roomCode,
      currentTurnPlayerId: room.currentTurnPlayerId!,
    });

    this.broadcastRoom(room);
    this.turnManager.startTurn(room);
    return { success: true };
  }

  selectNumber(
    room: InternalRoom,
    playerId: string,
    number: number,
  ): { success: true } | { error: string; code: string } {
    if (room.status !== 'playing') {
      return { error: 'Game has not started.', code: 'GAME_NOT_STARTED' };
    }

    if (room.currentTurnPlayerId !== playerId) {
      return { error: 'It is not your turn.', code: 'NOT_YOUR_TURN' };
    }

    const player = roomStore.findPlayer(room, playerId);
    if (!player || player.status !== 'ACTIVE') {
      return { error: 'Player not found.', code: 'PLAYER_NOT_FOUND' };
    }

    if (!isNumberOnBoard(player.board, number)) {
      return { error: 'Number is not on your board.', code: 'INVALID_NUMBER' };
    }

    if (room.globalSelectedNumbers.includes(number)) {
      return { error: 'Number already selected.', code: 'NUMBER_ALREADY_SELECTED' };
    }

    room.globalSelectedNumbers.push(number);

    this.io.to(room.roomCode).emit('number:selected', {
      number,
      playerId: player.playerId,
      playerName: player.playerName,
    });

    this.io.to(room.roomCode).emit('board:update', {
      globalSelectedNumbers: [...room.globalSelectedNumbers],
    });

    room.activityLog.unshift({
      id: uuidv4(),
      message: `${player.playerName} selected ${number}`,
      timestamp: Date.now(),
      type: 'select',
    });
    room.activityLog = room.activityLog.slice(0, 50);

    const selectedSet = new Set(room.globalSelectedNumbers);
    let gameEnded = false;

    for (const p of room.players) {
      if (p.status !== 'ACTIVE') continue;

      const previousLines = p.completedLines;
      p.completedLines = countCompletedLines(p.board, selectedSet);

      if (p.completedLines > previousLines) {
        this.io.to(room.roomCode).emit('line:completed', {
          playerId: p.playerId,
          completedLines: p.completedLines,
        });

        room.activityLog.unshift({
          id: uuidv4(),
          message: `${p.playerName} completed a line (${p.completedLines}/5)`,
          timestamp: Date.now(),
          type: 'line',
        });
      }

      if (p.completedLines >= GAME_CONSTANTS.WIN_LINES && p.status === 'ACTIVE') {
        const entry = assignRank(room, p);
        this.io.to(room.roomCode).emit('player:won', {
          playerId: p.playerId,
          playerName: p.playerName,
          rank: entry.rank,
        });
        this.io.to(room.roomCode).emit('rank:update', { rankings: [...room.rankings] });

        room.activityLog.unshift({
          id: uuidv4(),
          message: `${p.playerName} finished in rank #${entry.rank}!`,
          timestamp: Date.now(),
          type: 'win',
        });
      }
    }

    room.activityLog = room.activityLog.slice(0, 50);

    if (finalizeHeadToHead(room)) {
      gameEnded = true;
    } else if (isGameFinished(room)) {
      gameEnded = true;
    }

    if (gameEnded) {
      room.status = 'finished';
      room.currentTurnPlayerId = null;
      room.activeTurnOrder = [];
      room.turnTimeRemaining = 0;
      this.turnManager.clearTimer(room);
      this.io.to(room.roomCode).emit('game:end', { rankings: [...room.rankings] });
      room.activityLog.unshift({
        id: uuidv4(),
        message:
          room.players.length === 2
            ? `${room.rankings[0]?.playerName ?? 'Winner'} wins the game!`
            : 'Game over! All players ranked.',
        timestamp: Date.now(),
        type: 'end',
      });
    }

    this.broadcastRoom(room);

    if (!gameEnded) {
      this.turnManager.advanceTurn(room, 'select');
      this.broadcastRoom(room);
    }

    return { success: true };
  }

  restartGame(
    room: InternalRoom,
    hostPlayerId: string,
  ): { success: true } | { error: string; code: string } {
    if (room.hostPlayerId !== hostPlayerId) {
      return { error: 'Only the host can restart the game.', code: 'NOT_HOST' };
    }

    if (room.status === 'waiting') {
      return { error: 'Game has not started yet.', code: 'GAME_NOT_STARTED' };
    }

    this.turnManager.clearTimer(room);

    room.status = 'waiting';
    room.globalSelectedNumbers = [];
    room.rankings = [];
    room.currentTurnPlayerId = null;
    room.activeTurnOrder = [];
    room.turnTimeRemaining = GAME_CONSTANTS.TURN_TIME_SECONDS;
    room.nextRank = 1;

    for (const player of room.players) {
      player.board = generateBoard();
      player.completedLines = 0;
      player.rank = null;
      player.status = 'ACTIVE';
    }

    room.activityLog.unshift({
      id: uuidv4(),
      message: 'Game restarted — new boards dealt!',
      timestamp: Date.now(),
      type: 'start',
    });
    room.activityLog = room.activityLog.slice(0, 50);

    this.io.to(room.roomCode).emit('game:restart', { roomCode: room.roomCode });
    this.broadcastRoom(room);

    return { success: true };
  }

  broadcastRoom(room: InternalRoom): void {
    this.io.to(room.roomCode).emit('room:update', roomStore.toPublicState(room));
  }

  clearRoomTimer(room: InternalRoom): void {
    this.turnManager.clearTimer(room);
  }
}
