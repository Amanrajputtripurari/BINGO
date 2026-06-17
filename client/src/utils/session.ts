const PLAYER_ID_KEY = 'bingo_playerId';
const ROOM_CODE_KEY = 'bingo_roomCode';
const PLAYER_NAME_KEY = 'bingo_playerName';

export interface SessionData {
  playerId: string;
  roomCode: string;
  playerName: string;
}

export function saveSession(data: SessionData): void {
  localStorage.setItem(PLAYER_ID_KEY, data.playerId);
  localStorage.setItem(ROOM_CODE_KEY, data.roomCode);
  localStorage.setItem(PLAYER_NAME_KEY, data.playerName);
}

export function getSession(): SessionData | null {
  const playerId = localStorage.getItem(PLAYER_ID_KEY);
  const roomCode = localStorage.getItem(ROOM_CODE_KEY);
  const playerName = localStorage.getItem(PLAYER_NAME_KEY);
  if (!playerId || !roomCode || !playerName) return null;
  return { playerId, roomCode, playerName };
}

export function clearSession(): void {
  localStorage.removeItem(PLAYER_ID_KEY);
  localStorage.removeItem(ROOM_CODE_KEY);
  localStorage.removeItem(PLAYER_NAME_KEY);
}

export function getInviteLink(roomCode: string): string {
  const base = import.meta.env.VITE_APP_URL || window.location.origin;
  return `${base}/join/${roomCode}`;
}
