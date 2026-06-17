import type { InternalRoom, Player, RoomState } from '../types/index.js';

class RoomStore {
  private rooms = new Map<string, InternalRoom>();
  private playerToRoom = new Map<string, string>();
  private socketToPlayer = new Map<string, string>();

  createRoom(room: InternalRoom): void {
    this.rooms.set(room.roomCode, room);
    for (const player of room.players) {
      this.playerToRoom.set(player.playerId, room.roomCode);
      this.socketToPlayer.set(player.socketId, player.playerId);
    }
  }

  getRoom(roomCode: string): InternalRoom | undefined {
    return this.rooms.get(roomCode);
  }

  deleteRoom(roomCode: string): void {
    const room = this.rooms.get(roomCode);
    if (!room) return;

    for (const player of room.players) {
      this.playerToRoom.delete(player.playerId);
      this.socketToPlayer.delete(player.socketId);
    }

    if (room.turnTimer) clearInterval(room.turnTimer);
    for (const timer of room.disconnectTimers.values()) clearTimeout(timer);

    this.rooms.delete(roomCode);
  }

  getRoomByPlayerId(playerId: string): InternalRoom | undefined {
    const roomCode = this.playerToRoom.get(playerId);
    return roomCode ? this.rooms.get(roomCode) : undefined;
  }

  getPlayerIdBySocket(socketId: string): string | undefined {
    return this.socketToPlayer.get(socketId);
  }

  registerSocket(playerId: string, socketId: string): void {
    this.socketToPlayer.set(socketId, playerId);
  }

  unregisterSocket(socketId: string): void {
    this.socketToPlayer.delete(socketId);
  }

  addPlayerMapping(playerId: string, roomCode: string): void {
    this.playerToRoom.set(playerId, roomCode);
  }

  removePlayerMapping(playerId: string): void {
    this.playerToRoom.delete(playerId);
  }

  toPublicState(room: InternalRoom): RoomState {
    return {
      roomCode: room.roomCode,
      status: room.status,
      hostPlayerId: room.hostPlayerId,
      players: room.players.map((p) => ({ ...p, board: p.board.map((row) => [...row]) })),
      playerOrder: [...room.playerOrder],
      activeTurnOrder: [...room.activeTurnOrder],
      currentTurnPlayerId: room.currentTurnPlayerId,
      globalSelectedNumbers: [...room.globalSelectedNumbers],
      turnTimeRemaining: room.turnTimeRemaining,
      rankings: [...room.rankings],
      activityLog: [...room.activityLog],
    };
  }

  findPlayer(room: InternalRoom, playerId: string): Player | undefined {
    return room.players.find((p) => p.playerId === playerId);
  }
}

export const roomStore = new RoomStore();
