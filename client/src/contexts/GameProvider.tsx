import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { connectSocket, getSocket } from '@/services/socket';
import type { EmojiReactionEvent, RoomState, WinEvent, QuickEmojiName } from '@/types';
import { clearSession, getSession, saveSession } from '@/utils/session';
import { toast } from '@/hooks/use-toast';

interface GameContextValue {
  room: RoomState | null;
  playerId: string | null;
  connected: boolean;
  reconnecting: boolean;
  reconnectError: string | null;
  lastWin: WinEvent | null;
  emojiReactions: EmojiReactionEvent[];
  clearLastWin: () => void;
  dismissEmojiReaction: (id: string) => void;
  clearReconnectError: () => void;
  setPlayerId: (id: string) => void;
  createRoom: (playerName: string) => Promise<{ roomCode: string; playerId: string }>;
  joinRoom: (roomCode: string, playerName: string, existingPlayerId?: string) => Promise<void>;
  rejoinRoom: (roomCode?: string) => Promise<boolean>;
  startGame: () => Promise<void>;
  restartGame: () => Promise<void>;
  selectNumber: (number: number) => Promise<void>;
  sendEmoji: (emoji: QuickEmojiName) => Promise<void>;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [room, setRoom] = useState<RoomState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(() => getSession()?.playerId ?? null);
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [reconnectError, setReconnectError] = useState<string | null>(null);
  const [lastWin, setLastWin] = useState<WinEvent | null>(null);
  const [emojiReactions, setEmojiReactions] = useState<EmojiReactionEvent[]>([]);
  const playerIdRef = useRef(playerId);
  const rejoinInFlightRef = useRef(false);
  const reconnectingRef = useRef(false);

  useEffect(() => {
    playerIdRef.current = playerId;
  }, [playerId]);

  useEffect(() => {
    reconnectingRef.current = reconnecting;
  }, [reconnecting]);

  const rejoinRoom = useCallback(async (roomCode?: string): Promise<boolean> => {
    const session = getSession();
    if (!session) return false;

    const targetCode = (roomCode ?? session.roomCode).trim().toUpperCase();
    if (!targetCode) return false;

    const socket = getSocket();
    if (!socket.connected) {
      connectSocket();
      await new Promise<void>((resolve) => {
        if (socket.connected) {
          resolve();
          return;
        }
        socket.once('connect', () => resolve());
      });
    }

    if (rejoinInFlightRef.current) return false;
    rejoinInFlightRef.current = true;
    setReconnecting(true);
    setReconnectError(null);

    try {
      await new Promise<void>((resolve, reject) => {
        socket.emit(
          'room:join',
          {
            roomCode: targetCode,
            playerName: session.playerName,
            playerId: session.playerId,
          },
          (response) => {
            if ('error' in response) {
              reject(new Error(response.error));
              return;
            }
            saveSession({
              playerId: response.playerId,
              roomCode: targetCode,
              playerName: session.playerName,
            });
            setPlayerId(response.playerId);
            resolve();
          },
        );
      });
      return true;
    } catch (err) {
      const message = (err as Error).message;
      setReconnectError(message);
      if (message.toLowerCase().includes('not found')) {
        clearSession();
      }
      return false;
    } finally {
      rejoinInFlightRef.current = false;
      setReconnecting(false);
    }
  }, []);

  useEffect(() => {
    const socket = connectSocket();

    const onConnect = () => {
      setConnected(true);
      const session = getSession();
      if (session) {
        void rejoinRoom(session.roomCode);
      }
    };

    const onDisconnect = () => setConnected(false);

    const onRoomUpdate = (payload: RoomState) => {
      setRoom(payload);
      setReconnectError(null);
    };

    const onTimerUpdate = ({ turnTimeRemaining }: { turnTimeRemaining: number }) => {
      setRoom((prev) => (prev ? { ...prev, turnTimeRemaining } : prev));
    };

    const onTurnUpdate = ({
      currentTurnPlayerId,
      activeTurnOrder,
    }: {
      currentTurnPlayerId: string | null;
      activeTurnOrder: string[];
    }) => {
      setRoom((prev) =>
        prev ? { ...prev, currentTurnPlayerId, activeTurnOrder } : prev,
      );
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('room:update', onRoomUpdate);
    socket.on('timer:update', onTimerUpdate);
    socket.on('turn:update', onTurnUpdate);
    socket.on('room:created', ({ playerId: id, roomCode }) => {
      setPlayerId(id);
      const session = getSession();
      const name = session?.playerName ?? '';
      if (name) saveSession({ playerId: id, roomCode, playerName: name });
    });
    socket.on('error', ({ message }) => {
      if (reconnectingRef.current) return;
      toast({ title: 'Error', description: message, variant: 'destructive' });
    });
    socket.on('player:won', (payload) => {
      setLastWin(payload);
      if (payload.playerId === playerIdRef.current) {
        toast({ title: `Rank #${payload.rank}!`, description: `${payload.playerName} wins a round!` });
      }
    });
    socket.on('game:end', ({ rankings }) => {
      const winner = rankings.find((r) => r.rank === 1);
      toast({
        title: 'Game Over!',
        description: winner ? `${winner.playerName} wins!` : 'All players have been ranked!',
      });
    });
    socket.on('game:restart', () => {
      setLastWin(null);
      toast({ title: 'Game Restarted', description: 'New boards dealt — ready to play again!' });
    });
    socket.on('emoji:broadcast', (payload) => {
      setEmojiReactions((prev) => [...prev.slice(-7), payload]);
    });

    if (socket.connected) onConnect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('room:update', onRoomUpdate);
      socket.off('timer:update', onTimerUpdate);
      socket.off('turn:update', onTurnUpdate);
      socket.off('room:created');
      socket.off('error');
      socket.off('player:won');
      socket.off('game:end');
      socket.off('game:restart');
      socket.off('emoji:broadcast');
    };
  }, [rejoinRoom]);

  const createRoom = useCallback(async (playerName: string) => {
    const socket = getSocket();
    return new Promise<{ roomCode: string; playerId: string }>((resolve, reject) => {
      socket.emit('room:create', { playerName }, (response) => {
        if ('error' in response) {
          reject(new Error(response.error));
          return;
        }
        saveSession({ playerId: response.playerId, roomCode: response.roomCode, playerName });
        setPlayerId(response.playerId);
        resolve(response);
      });
    });
  }, []);

  const joinRoom = useCallback(async (roomCode: string, playerName: string, existingPlayerId?: string) => {
    const socket = getSocket();
    return new Promise<void>((resolve, reject) => {
      socket.emit('room:join', { roomCode, playerName, playerId: existingPlayerId }, (response) => {
        if ('error' in response) {
          reject(new Error(response.error));
          return;
        }
        saveSession({ playerId: response.playerId, roomCode, playerName });
        setPlayerId(response.playerId);
        resolve();
      });
    });
  }, []);

  const startGame = useCallback(async () => {
    const socket = getSocket();
    return new Promise<void>((resolve, reject) => {
      socket.emit('game:start', (response) => {
        if ('error' in response) {
          reject(new Error(response.error));
          return;
        }
        resolve();
      });
    });
  }, []);

  const restartGame = useCallback(async () => {
    const socket = getSocket();
    return new Promise<void>((resolve, reject) => {
      socket.emit('game:restart', (response) => {
        if ('error' in response) {
          reject(new Error(response.error));
          return;
        }
        resolve();
      });
    });
  }, []);

  const selectNumber = useCallback(async (number: number) => {
    const socket = getSocket();
    return new Promise<void>((resolve, reject) => {
      socket.emit('number:select', { number }, (response) => {
        if ('error' in response) {
          reject(new Error(response.error));
          return;
        }
        resolve();
      });
    });
  }, []);

  const sendEmoji = useCallback(async (emoji: QuickEmojiName) => {
    const socket = getSocket();
    return new Promise<void>((resolve, reject) => {
      socket.emit('emoji:send', { emoji }, (response) => {
        if ('error' in response) {
          reject(new Error(response.error));
          return;
        }
        resolve();
      });
    });
  }, []);

  const dismissEmojiReaction = useCallback((id: string) => {
    setEmojiReactions((prev) => prev.filter((reaction) => reaction.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      room,
      playerId,
      connected,
      reconnecting,
      reconnectError,
      lastWin,
      emojiReactions,
      clearLastWin: () => setLastWin(null),
      dismissEmojiReaction,
      clearReconnectError: () => setReconnectError(null),
      setPlayerId,
      createRoom,
      joinRoom,
      rejoinRoom,
      startGame,
      restartGame,
      selectNumber,
      sendEmoji,
    }),
    [room, playerId, connected, reconnecting, reconnectError, lastWin, emojiReactions, createRoom, joinRoom, rejoinRoom, startGame, restartGame, selectNumber, sendEmoji, dismissEmojiReaction],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGameContext() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameContext must be used within GameProvider');
  return ctx;
}
