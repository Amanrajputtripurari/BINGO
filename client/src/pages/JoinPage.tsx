import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useRoom } from '@/hooks/useRoom';
import { toast } from '@/hooks/use-toast';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export function JoinPage() {
  const { roomCode = '' } = useParams();
  const [playerName, setPlayerName] = useState('');
  const [loading, setLoading] = useState(false);
  const { joinRoom } = useRoom();
  const navigate = useNavigate();

  const handleJoin = async () => {
    if (!playerName.trim()) {
      toast({ title: 'Enter your name', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      await joinRoom(roomCode.toUpperCase(), playerName.trim());
      navigate(`/room/${roomCode.toUpperCase()}`);
    } catch (err) {
      toast({ title: 'Could not join room', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <Card className="w-full max-w-md border-sky-200 dark:border-sky-500/40">
        <CardHeader>
          <CardTitle>
            Join Room{' '}
            <span className="font-mono text-pink-600 dark:text-pink-400">{roomCode.toUpperCase()}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={20}
            autoFocus
          />
          <Button className="w-full" size="lg" onClick={handleJoin} disabled={loading}>
            Join Game 🎉
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
