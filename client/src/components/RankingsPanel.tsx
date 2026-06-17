import type { RankingEntry } from '@/types';
import { Medal } from 'lucide-react';

interface RankingsPanelProps {
  rankings: RankingEntry[];
}

const medalColors = ['text-amber-500', 'text-slate-400', 'text-orange-500'];

const rankBg = [
  'bg-amber-100 border-amber-200 dark:bg-amber-950/50 dark:border-amber-500/40',
  'bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-600',
  'bg-orange-100 border-orange-200 dark:bg-orange-950/50 dark:border-orange-500/40',
];

export function RankingsPanel({ rankings }: RankingsPanelProps) {
  return (
    <div className="rounded-3xl border-2 border-amber-100 bg-white p-4 shadow-md shadow-amber-100 dark:border-amber-500/30 dark:bg-slate-900/90 dark:shadow-black/30">
      <h3 className="mb-3 text-sm font-black uppercase tracking-wider text-amber-600 dark:text-amber-300">Rankings</h3>
      {rankings.length === 0 ? (
        <p className="text-sm text-slate-400 dark:text-slate-500">No winners yet</p>
      ) : (
        <ul className="space-y-2">
          {rankings.map((entry) => (
            <li
              key={entry.playerId}
              className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 ${rankBg[entry.rank - 1] ?? 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-600'}`}
            >
              <div className="flex items-center gap-2">
                <Medal className={`h-4 w-4 ${medalColors[entry.rank - 1] ?? 'text-slate-400'}`} />
                <span className="font-bold text-slate-800 dark:text-slate-100">{entry.playerName}</span>
              </div>
              <span className="text-sm font-black text-pink-600 dark:text-pink-300">#{entry.rank}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
