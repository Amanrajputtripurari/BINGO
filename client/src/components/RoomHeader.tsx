import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';
import type { ReactNode } from 'react';

interface RoomHeaderProps {
  roomCode: string;
  currentTurnName?: string;
  playerCount: number;
  timeRemaining: number;
  actions?: ReactNode;
}

export function RoomHeader({
  roomCode,
  currentTurnName,
  playerCount,
  timeRemaining,
  actions,
}: RoomHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-white bg-white/90 px-4 py-3 shadow-lg shadow-rose-100 sm:px-6 dark:border-slate-700 dark:bg-slate-900/90 dark:shadow-black/40">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Room Code</p>
        <p className="font-mono text-xl font-black tracking-widest text-pink-600 sm:text-2xl dark:text-pink-400">{roomCode}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {actions}
        {currentTurnName && (
          <Badge variant="purple" className="text-sm">
            Turn: {currentTurnName}
          </Badge>
        )}
        <Badge variant="sky" className="gap-1">
          <Users className="h-3 w-3" />
          {playerCount}
        </Badge>
        <Badge variant={timeRemaining <= 5 && timeRemaining > 0 ? 'warning' : 'muted'}>
          {timeRemaining > 0 ? `${timeRemaining}s` : '—'}
        </Badge>
      </div>
    </header>
  );
}
