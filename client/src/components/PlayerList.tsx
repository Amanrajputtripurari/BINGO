import { Badge } from '@/components/ui/badge';
import type { Player } from '@/types';
import { Crown, Trophy } from 'lucide-react';
import { cn } from '@/utils/cn';

const AVATAR_COLORS = [
  'bg-rose-400 text-white',
  'bg-sky-400 text-white',
  'bg-lime-500 text-white',
  'bg-amber-400 text-amber-950',
  'bg-purple-400 text-white',
  'bg-pink-400 text-white',
  'bg-teal-400 text-white',
  'bg-orange-400 text-white',
];

interface PlayerListProps {
  players: Player[];
  currentPlayerId?: string | null;
  currentTurnPlayerId?: string | null;
}

export function PlayerList({ players, currentPlayerId, currentTurnPlayerId }: PlayerListProps) {
  return (
    <ul className="space-y-2">
      {players.map((player, index) => (
        <li
          key={player.playerId}
          className={cn(
            'flex items-center justify-between rounded-2xl border-2 px-4 py-3 transition-all',
            player.playerId === currentPlayerId
              ? 'border-pink-300 bg-pink-50 shadow-md shadow-pink-100 dark:border-pink-500/50 dark:bg-pink-950/40 dark:shadow-black/20'
              : 'border-slate-100 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80',
            'animate-in fade-in slide-in-from-left-2',
          )}
          style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'backwards' }}
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full text-sm font-black shadow-sm',
                AVATAR_COLORS[index % AVATAR_COLORS.length],
              )}
            >
              {player.playerName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-slate-800 dark:text-slate-100">{player.playerName}</p>
              <div className="flex items-center gap-2">
                {player.isHost && (
                  <Badge variant="warning" className="gap-1">
                    <Crown className="h-3 w-3" /> Host
                  </Badge>
                )}
                {player.playerId === currentTurnPlayerId && player.status === 'ACTIVE' && (
                  <Badge variant="purple">Current Turn</Badge>
                )}
              </div>
            </div>
          </div>
          <div className="text-right">
            {player.status === 'WON' ? (
              <Badge variant="success" className="gap-1">
                <Trophy className="h-3 w-3" /> #{player.rank}
              </Badge>
            ) : (
              <Badge variant="sky">{player.completedLines}/5 lines</Badge>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
