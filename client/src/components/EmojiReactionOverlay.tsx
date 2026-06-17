import type { EmojiReactionEvent } from '@/types';
import { AnimatedEmojiPlayer } from '@/components/AnimatedEmojiPlayer';
import { useEffect, useState } from 'react';

interface EmojiReactionOverlayProps {
  reactions: EmojiReactionEvent[];
  onDismiss: (id: string) => void;
}

export function EmojiReactionOverlay({ reactions, onDismiss }: EmojiReactionOverlayProps) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-live="polite"
      aria-label="Emoji reactions"
    >
      {reactions.map((reaction) => (
        <FloatingEmoji key={reaction.id} reaction={reaction} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function FloatingEmoji({
  reaction,
  onDismiss,
}: {
  reaction: EmojiReactionEvent;
  onDismiss: (id: string) => void;
}) {
  const [visible, setVisible] = useState(true);
  const horizontalOffset = useMemoOffset(reaction.id);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="absolute bottom-24 flex flex-col items-center gap-1 animate-emoji-float"
      style={{ left: `${horizontalOffset}%` }}
    >
      <AnimatedEmojiPlayer
        emoji={reaction.emoji}
        size={88}
        onEnded={() => onDismiss(reaction.id)}
      />
      <span className="rounded-full bg-black/55 px-2 py-0.5 text-xs font-bold text-white shadow">
        {reaction.playerName}
      </span>
    </div>
  );
}

function useMemoOffset(id: string): number {
  return useState(() => {
    let hash = 0;
    for (let i = 0; i < id.length; i += 1) {
      hash = (hash * 31 + id.charCodeAt(i)) % 1000;
    }
    return 12 + (hash % 76);
  })[0];
}
