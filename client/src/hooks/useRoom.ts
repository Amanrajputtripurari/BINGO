import { useGameContext } from '@/contexts/GameProvider';

export function useRoom() {
  const { createRoom, joinRoom, connected } = useGameContext();
  return { createRoom, joinRoom, connected };
}
