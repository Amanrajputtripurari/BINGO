import { useGameContext } from '@/contexts/GameProvider';
import { useMemo } from 'react';

export function useGame() {
  const { room, playerId, selectNumber, startGame, restartGame } = useGameContext();

  const myPlayer = useMemo(
    () => room?.players.find((p) => p.playerId === playerId) ?? null,
    [room, playerId],
  );

  const isMyTurn = room?.currentTurnPlayerId === playerId && myPlayer?.status === 'ACTIVE';
  const currentTurnPlayer = room?.players.find((p) => p.playerId === room.currentTurnPlayerId) ?? null;
  const isHost = myPlayer?.isHost ?? false;

  return {
    room,
    playerId,
    myPlayer,
    isMyTurn,
    isHost,
    currentTurnPlayer,
    selectNumber,
    startGame,
    restartGame,
  };
}
