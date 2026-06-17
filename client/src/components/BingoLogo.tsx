import { BINGO_LETTER_COLORS } from '@/utils/colors';
import { cn } from '@/utils/cn';
import { useEffect, useRef, useState } from 'react';

const LETTERS = ['B', 'I', 'N', 'G', 'O'] as const;

interface BingoLetterProps {
  letter: string;
  index: number;
  struck: boolean;
  justStruck: boolean;
  colors: (typeof BINGO_LETTER_COLORS)[number];
  size?: 'md' | 'lg';
}

function BingoLetter({ letter, index, struck, justStruck, colors, size = 'md' }: BingoLetterProps) {
  const sizeClass =
    size === 'lg'
      ? 'h-14 w-14 text-2xl sm:h-16 sm:w-16 sm:text-3xl'
      : 'h-12 w-12 text-xl sm:h-14 sm:w-14 sm:text-2xl';

  return (
    <div
      className={cn(
        'bingo-letter relative flex items-center justify-center rounded-2xl border-2 font-black shadow-md',
        sizeClass,
        struck
          ? 'bingo-letter-struck border-emerald-400 bg-emerald-50 text-emerald-600 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
          : cn(colors.bg, colors.border, colors.text, 'bingo-letter-idle'),
      )}
      style={{ animationDelay: `${index * 0.08}s` }}
    >
      <span
        className={cn(
          'relative z-10 transition-all duration-500',
          struck && 'scale-90 opacity-40',
          justStruck && 'bingo-letter-pop',
        )}
      >
        {letter}
      </span>

      {struck && (
        <>
          <span
            className={cn('bingo-strike-line', justStruck && 'bingo-strike-animate')}
            aria-hidden
          />
          <span
            className={cn(
              'absolute z-20 text-lg font-black text-emerald-500 sm:text-xl',
              justStruck ? 'bingo-check-pop' : 'scale-100 opacity-100',
            )}
            aria-label={`${letter} completed`}
          >
            ✓
          </span>
        </>
      )}
    </div>
  );
}

interface BingoLogoProps {
  completedLines?: number;
  size?: 'md' | 'lg';
  className?: string;
  showWinLabel?: boolean;
}

export function BingoLogo({
  completedLines = 0,
  size = 'md',
  className,
  showWinLabel = true,
}: BingoLogoProps) {
  const [justStruckIndex, setJustStruckIndex] = useState<number | null>(null);
  const [isWinning, setIsWinning] = useState(false);
  const prevLinesRef = useRef(completedLines);

  useEffect(() => {
    const prev = prevLinesRef.current;
    if (completedLines > prev && completedLines <= 5) {
      setJustStruckIndex(completedLines - 1);
      const timer = setTimeout(() => setJustStruckIndex(null), 700);
      prevLinesRef.current = completedLines;
      return () => clearTimeout(timer);
    }
    prevLinesRef.current = completedLines;
  }, [completedLines]);

  useEffect(() => {
    if (completedLines >= 5) {
      setIsWinning(true);
      const timer = setTimeout(() => setIsWinning(false), 3200);
      return () => clearTimeout(timer);
    }
    setIsWinning(false);
  }, [completedLines]);

  return (
    <div className={cn('relative flex flex-col items-center gap-3', className)}>
      <div
        className={cn(
          'flex items-center justify-center gap-2 sm:gap-3',
          isWinning && 'bingo-logo-win',
        )}
      >
        {LETTERS.map((letter, index) => (
          <BingoLetter
            key={letter}
            letter={letter}
            index={index}
            struck={index < completedLines}
            justStruck={justStruckIndex === index}
            colors={BINGO_LETTER_COLORS[index]}
            size={size}
          />
        ))}
      </div>

      {showWinLabel && isWinning && (
        <p className="bingo-win-label text-lg font-black tracking-widest text-transparent sm:text-xl">
          BINGO!
        </p>
      )}

      {isWinning && (
        <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="bingo-sparkle absolute h-2 w-2 rounded-full"
              style={{
                left: `${10 + (i % 5) * 18}%`,
                top: `${(i % 3) * 30}%`,
                animationDelay: `${i * 0.12}s`,
                background: ['#f472b6', '#fbbf24', '#4ade80', '#38bdf8', '#a78bfa'][i % 5],
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
