import { Button } from '@/components/ui/button';
import type { WinEvent } from '@/types';
import confetti from 'canvas-confetti';
import { Trophy, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface WinCelebrationProps {
  win: WinEvent;
  isMe: boolean;
  onClose: () => void;
}

const CONFETTI_COLORS = ['#f472b6', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a78bfa'];

export function WinCelebration({ win, isMe, onClose }: WinCelebrationProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const duration = 2500;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 6,
        angle: 60,
        spread: 70,
        origin: { x: 0, y: 0.7 },
        colors: CONFETTI_COLORS,
      });
      confetti({
        particleCount: 6,
        angle: 120,
        spread: 70,
        origin: { x: 1, y: 0.7 },
        colors: CONFETTI_COLORS,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };

    frame();

    if (isMe) {
      audioRef.current = new Audio(
        'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjH2Onp6WjA==',
      );
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(() => undefined);
    }

    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [isMe, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-pink-500/30 backdrop-blur-sm">
      <div className="relative mx-4 w-full max-w-md animate-in zoom-in-95 rounded-3xl border-4 border-amber-300 bg-gradient-to-br from-pink-400 via-purple-400 to-sky-400 p-8 text-center shadow-2xl">
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-3 top-3 bg-white/30 text-white hover:bg-white/50"
          onClick={onClose}
          aria-label="Close celebration"
        >
          <X className="h-4 w-4" />
        </Button>
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-amber-300 shadow-lg">
          <Trophy className="h-10 w-10 text-amber-700" />
        </div>
        <p className="text-sm font-black uppercase tracking-widest text-white/90">Congratulations!</p>
        <h2 className="mt-2 text-4xl font-black text-white drop-shadow-md">Rank #{win.rank}</h2>
        <p className="mt-2 text-xl font-bold text-white">{win.playerName}</p>
        <p className="mt-4 text-sm font-medium text-white/80">Game continues for remaining players...</p>
      </div>
    </div>
  );
}
