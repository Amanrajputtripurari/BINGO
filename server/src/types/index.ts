export type PlayerStatus = 'ACTIVE' | 'WON';
export type RoomStatus = 'waiting' | 'playing' | 'finished';

export interface Player {
  socketId: string;
  playerId: string;
  playerName: string;
  board: number[][];
  completedLines: number;
  rank: number | null;
  status: PlayerStatus;
  isHost: boolean;
}

export interface RankingEntry {
  playerId: string;
  playerName: string;
  rank: number;
}

export interface ActivityEntry {
  id: string;
  message: string;
  timestamp: number;
  type: 'join' | 'leave' | 'select' | 'line' | 'win' | 'timeout' | 'start' | 'end';
}

export interface RoomState {
  roomCode: string;
  status: RoomStatus;
  hostPlayerId: string;
  players: Player[];
  playerOrder: string[];
  activeTurnOrder: string[];
  currentTurnPlayerId: string | null;
  globalSelectedNumbers: number[];
  turnTimeRemaining: number;
  rankings: RankingEntry[];
  activityLog: ActivityEntry[];
}

export interface InternalRoom extends RoomState {
  nextRank: number;
  turnTimer: ReturnType<typeof setInterval> | null;
  disconnectTimers: Map<string, ReturnType<typeof setTimeout>>;
}

export type QuickEmojiName =
  | 'party-popper'
  | 'thumbs-up'
  | 'clap'
  | 'fire'
  | 'heart-eyes'
  | 'laughing'
  | 'cry'
  | 'confetti-ball'
  | 'star-struck'
  | 'rocket'
  | '100'
  | 'red-heart';

export interface EmojiReactionEvent {
  id: string;
  emoji: QuickEmojiName;
  playerId: string;
  playerName: string;
  timestamp: number;
}

export const QUICK_EMOJIS: readonly QuickEmojiName[] = [
  'party-popper',
  'thumbs-up',
  'clap',
  'fire',
  'heart-eyes',
  'laughing',
  'cry',
  'confetti-ball',
  'star-struck',
  'rocket',
  '100',
  'red-heart',
];

export type ErrorCode =
  | 'ROOM_NOT_FOUND'
  | 'ROOM_FULL'
  | 'GAME_ALREADY_STARTED'
  | 'NOT_HOST'
  | 'NOT_ENOUGH_PLAYERS'
  | 'NOT_YOUR_TURN'
  | 'NUMBER_ALREADY_SELECTED'
  | 'INVALID_NUMBER'
  | 'GAME_NOT_STARTED'
  | 'INVALID_NAME'
  | 'PLAYER_NOT_FOUND'
  | 'INVALID_EMOJI';

export interface ServerToClientEvents {
  'room:created': (payload: { roomCode: string; playerId: string }) => void;
  'room:update': (payload: RoomState) => void;
  'game:start': (payload: { roomCode: string; currentTurnPlayerId: string }) => void;
  'turn:update': (payload: { currentTurnPlayerId: string | null; activeTurnOrder: string[] }) => void;
  'timer:update': (payload: { turnTimeRemaining: number }) => void;
  'number:selected': (payload: { number: number; playerId: string; playerName: string }) => void;
  'board:update': (payload: { globalSelectedNumbers: number[] }) => void;
  'line:completed': (payload: { playerId: string; completedLines: number }) => void;
  'player:won': (payload: { playerId: string; playerName: string; rank: number }) => void;
  'rank:update': (payload: { rankings: RankingEntry[] }) => void;
  'game:end': (payload: { rankings: RankingEntry[] }) => void;
  'game:restart': (payload: { roomCode: string }) => void;
  'player:left': (payload: { playerId: string; playerName: string }) => void;
  'emoji:broadcast': (payload: EmojiReactionEvent) => void;
  error: (payload: { code: ErrorCode; message: string }) => void;
}

export interface ClientToServerEvents {
  'room:create': (payload: { playerName: string }, callback?: (response: { roomCode: string; playerId: string } | { error: string }) => void) => void;
  'room:join': (payload: { roomCode: string; playerName: string; playerId?: string }, callback?: (response: { success: boolean; playerId: string } | { error: string }) => void) => void;
  'game:start': (callback?: (response: { success: boolean } | { error: string }) => void) => void;
  'game:restart': (callback?: (response: { success: boolean } | { error: string }) => void) => void;
  'number:select': (payload: { number: number }, callback?: (response: { success: boolean } | { error: string }) => void) => void;
  'emoji:send': (payload: { emoji: QuickEmojiName }, callback?: (response: { success: boolean } | { error: string }) => void) => void;
}

export const GAME_CONSTANTS = {
  TURN_TIME_SECONDS: 15,
  MIN_PLAYERS: 2,
  MAX_PLAYERS: 10,
  BOARD_SIZE: 5,
  WIN_LINES: 5,
  RECONNECT_GRACE_MS: 60_000,
  ROOM_CODE_LENGTH: 6,
} as const;
