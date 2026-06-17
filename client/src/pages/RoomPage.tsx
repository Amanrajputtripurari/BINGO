import { CopyInviteButton } from '@/components/CopyInviteButton';
import { EmojiPicker } from '@/components/EmojiPicker';
import { PlayerList } from '@/components/PlayerList';
import { ReconnectGuard } from '@/components/ReconnectGuard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useGameContext } from '@/contexts/GameProvider';
import { useGame } from '@/hooks/useGame';
import { toast } from '@/hooks/use-toast';
import { GAME_CONSTANTS } from '@/types';
import { getInviteLink } from '@/utils/session';
import { Loader2, Play, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export function RoomPage() {
  const { roomCode = '' } = useParams();
  const navigate = useNavigate();
  const { room, sendEmoji, connected } = useGameContext();
  const { isHost, startGame, playerId } = useGame();
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (room?.status === 'playing') {
      navigate(`/game/${room.roomCode}`, { replace: true });
    }
    if (room?.status === 'finished') {
      navigate(`/game/${room.roomCode}`, { replace: true });
    }
  }, [room?.status, room?.roomCode, navigate]);

  const handleStart = async () => {
    setStarting(true);
    try {
      await startGame();
      navigate(`/game/${roomCode}`);
    } catch (err) {
      toast({ title: 'Cannot start game', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setStarting(false);
    }
  };

  const canStart = isHost && (room?.players.length ?? 0) >= GAME_CONSTANTS.MIN_PLAYERS;

  return (
    <ReconnectGuard roomCode={roomCode}>
      {room && (
        <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
          <div className="text-center">
            <Badge variant="purple" className="mb-3 animate-pulse">
              Waiting Room
            </Badge>
            <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100">Get Ready to Play! 🎊</h1>
            <p className="mt-2 font-medium text-slate-600 dark:text-slate-300">Share the code or invite link with friends</p>
          </div>

          <Card className="overflow-hidden border-pink-200 dark:border-pink-500/40">
            <div className="bg-gradient-to-r from-pink-400 via-purple-400 to-sky-400 px-6 py-8 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-white/80">Room Code</p>
              <p className="mt-2 font-mono text-4xl font-black tracking-[0.3em] text-white drop-shadow-md">
                {room.roomCode}
              </p>
              <p className="mt-3 break-all text-xs font-medium text-white/70">{getInviteLink(room.roomCode)}</p>
            </div>
            <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:justify-center">
              <CopyInviteButton roomCode={room.roomCode} />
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
            </CardContent>
          </Card>

          <Card className="border-sky-200 dark:border-sky-500/40">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-sky-500" />
                Players
              </CardTitle>
              <Badge variant="sky">
                {room.players.length}/{GAME_CONSTANTS.MAX_PLAYERS}
              </Badge>
            </CardHeader>
            <CardContent>
              <PlayerList players={room.players} currentPlayerId={playerId} />
            </CardContent>
          </Card>

          <div className="text-center">
            {isHost ? (
              <Button size="lg" className="w-full max-w-sm" disabled={!canStart || starting} onClick={handleStart}>
                {starting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                Start Game
              </Button>
            ) : (
              <p className="animate-pulse font-medium text-purple-600 dark:text-purple-300">Waiting for host to start the game...</p>
            )}
            {isHost && room.players.length < GAME_CONSTANTS.MIN_PLAYERS && (
              <p className="mt-2 text-sm font-semibold text-amber-600 dark:text-amber-300">
                Need at least {GAME_CONSTANTS.MIN_PLAYERS} players to start
              </p>
            )}
          </div>
        </div>
      )}
    </ReconnectGuard>
  );
}
