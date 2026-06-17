import { AnimatedEmoji, type EmojiName } from '@remotion/animated-emoji';
import { Player, type PlayerRef } from '@remotion/player';
import { useEffect, useMemo, useRef } from 'react';
import {
  calculateEmojiSrc,
  EMOJI_FPS,
  EMOJI_SCALE,
  EMOJI_SIZE,
  getEmojiDurationInFrames,
} from '@/utils/emoji';

type EmojiCompositionProps = {
  emoji: EmojiName;
};

function EmojiComposition({ emoji }: EmojiCompositionProps) {
  return (
    <AnimatedEmoji
      emoji={emoji}
      scale={EMOJI_SCALE}
      calculateSrc={calculateEmojiSrc}
      style={{ width: '100%', height: '100%' }}
    />
  );
}

interface AnimatedEmojiPlayerProps {
  emoji: EmojiName;
  size?: number;
  className?: string;
  onEnded?: () => void;
}

export function AnimatedEmojiPlayer({
  emoji,
  size = EMOJI_SIZE,
  className,
  onEnded,
}: AnimatedEmojiPlayerProps) {
  const durationInFrames = useMemo(() => getEmojiDurationInFrames(emoji), [emoji]);
  const playerRef = useRef<PlayerRef>(null);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !onEnded) return undefined;

    const handleEnded = () => onEnded();
    player.addEventListener('ended', handleEnded);
    return () => player.removeEventListener('ended', handleEnded);
  }, [onEnded]);

  return (
    <Player
      ref={playerRef}
      component={EmojiComposition}
      inputProps={{ emoji }}
      durationInFrames={durationInFrames}
      compositionWidth={size}
      compositionHeight={size}
      fps={EMOJI_FPS}
      style={{ width: size, height: size }}
      className={className}
      autoPlay
      controls={false}
      loop={false}
      clickToPlay={false}
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
    />
  );
}
