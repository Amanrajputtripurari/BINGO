import type { CalculateEmojiSrc } from '@remotion/animated-emoji';
import { getAvailableEmojis, type EmojiName } from '@remotion/animated-emoji';

export const EMOJI_FPS = 30;
export const EMOJI_SCALE = '0.5' as const;
export const EMOJI_SIZE = 96;

export const QUICK_EMOJIS = [
  'party-popper',
  'thumbs-up',
  'clap',
  'fire',
  'heart-eyes',
  'laughing',
  'cry',
  'confetti-ball',
  'star-struck',
  'rocket',
  '100',
  'red-heart',
] as const satisfies readonly EmojiName[];

export type QuickEmojiName = (typeof QUICK_EMOJIS)[number];

export const QUICK_EMOJI_LABELS: Record<QuickEmojiName, string> = {
  'party-popper': '🎉',
  'thumbs-up': '👍',
  clap: '👏',
  fire: '🔥',
  'heart-eyes': '😍',
  laughing: '😆',
  cry: '😢',
  'confetti-ball': '🎊',
  'star-struck': '🤩',
  rocket: '🚀',
  '100': '💯',
  'red-heart': '❤️',
};

export const calculateEmojiSrc: CalculateEmojiSrc = ({ emoji, scale, format }) => {
  const extension = format === 'hevc' ? 'mp4' : 'webm';
  return `/animated-emoji/${emoji}-${scale}x.${extension}`;
};

export function getEmojiDurationInFrames(emoji: EmojiName): number {
  const meta = getAvailableEmojis().find((entry) => entry.name === emoji);
  if (!meta) return EMOJI_FPS * 2;
  return Math.max(1, Math.ceil(meta.durationInSeconds * EMOJI_FPS));
}

export function isQuickEmoji(value: string): value is QuickEmojiName {
  return (QUICK_EMOJIS as readonly string[]).includes(value);
}
