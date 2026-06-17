import { BingoLogo } from '@/components/BingoLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useRoom } from '@/hooks/useRoom';
import { toast } from '@/hooks/use-toast';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function HomePage() {
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { createRoom, joinRoom, connected } = useRoom();
  const navigate = useNavigate();

  const handleCreate = async () => {
    if (!playerName.trim()) {
      toast({ title: 'Enter your name', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const result = await createRoom(playerName.trim());
      navigate(`/room/${result.roomCode}`);
    } catch (err) {
      toast({ title: 'Could not create room', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!playerName.trim() || !roomCode.trim()) {
      toast({ title: 'Enter name and room code', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      await joinRoom(roomCode.trim().toUpperCase(), playerName.trim());
      navigate(`/room/${roomCode.trim().toUpperCase()}`);
    } catch (err) {
      toast({ title: 'Could not join room', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4">
      <div className="mb-8 text-center">
        <BingoLogo size="lg" className="mx-auto mb-12 animate-float" showWinLabel={false} />
        <p className="mt-2 font-medium text-slate-600 dark:text-slate-300">Real-time multiplayer · Turn-based · Tournament mode</p>
        <p className="mt-1 text-xs font-semibold text-green-600 dark:text-green-400">
          {connected ? '● Connected' : '○ Connecting...'}
        </p>
      </div>

      <Card className="w-full max-w-md border-pink-200 dark:border-pink-500/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" />
            Play Now
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={20}
          />
          <Button className="w-full" size="lg" onClick={handleCreate} disabled={loading}>
            Create Room
          </Button>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t-2 border-slate-100 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs font-bold uppercase">
              <span className="bg-white px-3 text-slate-400 dark:bg-slate-900 dark:text-slate-500">or join</span>
            </div>
          </div>
          <Input
            placeholder="Room code (e.g. X7P92K)"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            maxLength={6}
          />
          <Button className="w-full" variant="secondary" size="lg" onClick={handleJoin} disabled={loading}>
            Join Room
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
