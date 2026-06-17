import { GAME_CONSTANTS } from '@/types';
import { cn } from '@/utils/cn';

const RADIUS = 16;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface TurnTimerProps {
  timeRemaining: number;
  isMyTurn: boolean;
}

export function TurnTimer({ timeRemaining, isMyTurn }: TurnTimerProps) {
  const progress = timeRemaining / GAME_CONSTANTS.TURN_TIME_SECONDS;
  const strokeOffset = CIRCUMFERENCE * (1 - progress);
  const urgent = timeRemaining <= 5;

  return (
    <div
      role="timer"
      aria-live="polite"
      aria-label={`${timeRemaining} seconds remaining`}
      className={cn(
        'flex items-center gap-3 rounded-2xl border-2 px-4 py-2 shadow-md',
        isMyTurn
          ? 'border-pink-300 bg-gradient-to-r from-pink-100 to-orange-100 dark:border-pink-500/50 dark:from-pink-950/50 dark:to-orange-950/40'
          : 'border-sky-200 bg-white dark:border-slate-600 dark:bg-slate-800/90',
      )}
    >
      <div className="relative h-10 w-10">
        <svg className="h-10 w-10 -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r={RADIUS} fill="none" className="stroke-slate-200 dark:stroke-slate-600" strokeWidth="3" />
          <circle
            cx="18"
            cy="18"
            r={RADIUS}
            fill="none"
            className={cn(
              urgent ? 'stroke-red-500' : isMyTurn ? 'stroke-pink-500' : 'stroke-sky-400',
              'transition-all duration-1000 ease-linear',
            )}
            strokeWidth="3"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeOffset}
            strokeLinecap="round"
          />
        </svg>
        <span
          className={cn(
            'absolute inset-0 flex items-center justify-center text-sm font-black tabular-nums',
            urgent ? 'text-red-600' : isMyTurn ? 'text-pink-600' : 'text-sky-600',
          )}
        >
          {timeRemaining}
        </span>
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Timer</p>
        <p className={cn('text-sm font-bold', isMyTurn ? 'text-pink-600 dark:text-pink-300' : 'text-slate-700 dark:text-slate-200')}>
          {isMyTurn ? 'Your turn! 🎉' : 'Waiting...'}
        </p>
      </div>
    </div>
  );
}
