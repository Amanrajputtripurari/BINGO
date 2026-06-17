import { useGameContext } from '@/contexts/GameProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getSession } from '@/utils/session';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

interface ReconnectGuardProps {
  roomCode: string;
  children: React.ReactNode;
}

export function ReconnectGuard({ roomCode, children }: ReconnectGuardProps) {
  const { room, connected, reconnecting, reconnectError, rejoinRoom } = useGameContext();
  const normalizedCode = roomCode.trim().toUpperCase();

  useEffect(() => {
    if (!connected) return;
    const session = getSession();
    if (!session) return;

    if (!room || room.roomCode !== normalizedCode) {
      void rejoinRoom(normalizedCode);
    }
  }, [connected, room, normalizedCode, rejoinRoom]);

  if (!connected || reconnecting) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Reconnecting to room...</p>
      </div>
    );
  }

  if (reconnectError || !room) {
    const isNotFound = reconnectError?.toLowerCase().includes('not found');
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <Card className="w-full max-w-md border-rose-200 dark:border-rose-500/40">
          <CardHeader>
            <CardTitle>{isNotFound ? 'Room Expired' : 'Could Not Rejoin'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {isNotFound
                ? 'This room no longer exists. It may have ended or the server was restarted.'
                : reconnectError ?? 'Unable to restore your session.'}
            </p>
            <Button asChild className="w-full">
              <Link to="/">Back to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
