import { EmojiPicker } from '@/components/EmojiPicker';
import { ActivityFeed } from '@/components/ActivityFeed';
import { BingoBoard } from '@/components/BingoBoard';
import { BingoProgress } from '@/components/BingoProgress';
import { RankingsPanel } from '@/components/RankingsPanel';
import { ReconnectGuard } from '@/components/ReconnectGuard';
import { RoomHeader } from '@/components/RoomHeader';
import { SelectedNumbersPanel } from '@/components/SelectedNumbersPanel';
import { TurnTimer } from '@/components/TurnTimer';
import { WinCelebration } from '@/components/WinCelebration';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useGameContext } from '@/contexts/GameProvider';
import { useGame } from '@/hooks/useGame';
import { toast } from '@/hooks/use-toast';
import { Loader2, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export function GamePage() {
  const navigate = useNavigate();
  const { roomCode = '' } = useParams();
  const { room, lastWin, clearLastWin, playerId, sendEmoji, connected } = useGameContext();
  const { myPlayer, isMyTurn, currentTurnPlayer, selectNumber, isHost, restartGame } = useGame();
  const [restarting, setRestarting] = useState(false);

  useEffect(() => {
    if (room?.status === 'waiting') {
      navigate(`/room/${room.roomCode}`, { replace: true });
    }
  }, [room?.status, room?.roomCode, navigate]);

  const handleSelect = async (number: number) => {
    try {
      await selectNumber(number);
    } catch (err) {
      toast({ title: 'Invalid move', description: (err as Error).message, variant: 'destructive' });
    }
  };

  const handleRestart = async () => {
    setRestarting(true);
    try {
      clearLastWin();
      await restartGame();
      navigate(`/room/${roomCode}`, { replace: true });
    } catch (err) {
      toast({ title: 'Could not restart', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setRestarting(false);
    }
  };

  return (
    <ReconnectGuard roomCode={roomCode}>
      {room && myPlayer && (
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-4 sm:py-6">
          {lastWin && (
            <WinCelebration win={lastWin} isMe={lastWin.playerId === playerId} onClose={clearLastWin} />
          )}

          <RoomHeader
            roomCode={room.roomCode}
            currentTurnName={currentTurnPlayer?.playerName}
            playerCount={room.players.length}
            timeRemaining={room.turnTimeRemaining}
            actions={
              <EmojiPicker
                disabled={!connected}
                onSend={async (emoji) => {
                  try {
                    await sendEmoji(emoji);
                  } catch (err) {
                    toast({
                      title: 'Emoji failed',
                      description: (err as Error).message,
                      variant: 'destructive',
                    });
                  }
                }}
              />
            }
          />

          {room.status === 'finished' && room.rankings.length > 0 && (
            <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-100 px-4 py-6 text-center shadow-lg dark:border-amber-500/50 dark:from-amber-950/50 dark:via-yellow-950/30 dark:to-amber-950/50">
              <Badge variant="success" className="text-base">
                Winner 🏆
              </Badge>
              <p className="mt-2 text-2xl font-black text-amber-800 dark:text-amber-200">
                {room.rankings.find((r) => r.rank === 1)?.playerName}
              </p>
              <p className="mt-1 text-sm font-semibold text-amber-700 dark:text-amber-300">
                {room.players.length === 2
                  ? 'Head-to-head match complete!'
                  : 'All players have been ranked!'}
              </p>
              {room.players.length === 2 && room.rankings[1] && (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  2nd place: {room.rankings[1].playerName}
                </p>
              )}
              {isHost ? (
                <Button
                  className="mt-4"
                  size="lg"
                  onClick={handleRestart}
                  disabled={restarting}
                >
                  {restarting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RotateCcw className="h-4 w-4" />
                  )}
                  Restart Game
                </Button>
              ) : (
                <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                  Waiting for host to restart...
                </p>
              )}
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              <div className="flex flex-col items-center gap-4 rounded-3xl border-2 border-pink-200 bg-white/90 p-4 shadow-lg shadow-pink-100 sm:p-6 dark:border-pink-500/40 dark:bg-slate-900/90 dark:shadow-black/30">
                {room.status === 'playing' && (
                  <TurnTimer timeRemaining={room.turnTimeRemaining} isMyTurn={isMyTurn} />
                )}
                <BingoBoard
                  board={myPlayer.board}
                  selectedNumbers={room.globalSelectedNumbers}
                  isMyTurn={isMyTurn}
                  onSelect={handleSelect}
                  disabled={room.status !== 'playing' || myPlayer.status === 'WON'}
                />
              </div>

              <div className="rounded-3xl border-2 border-amber-200 bg-white/90 p-4 shadow-lg shadow-amber-100 sm:p-6 dark:border-amber-500/40 dark:bg-slate-900/90 dark:shadow-black/30">
                <p className="mb-3 text-center text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  Your Progress
                </p>
                <BingoProgress completedLines={myPlayer.completedLines} />
              </div>
            </div>

            <aside className="space-y-4">
              <SelectedNumbersPanel numbers={room.globalSelectedNumbers} />
              <ActivityFeed activities={room.activityLog} />
              <RankingsPanel rankings={room.rankings} />
            </aside>
          </div>
        </div>
      )}
    </ReconnectGuard>
  );
}
