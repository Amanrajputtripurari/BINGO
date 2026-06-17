import { BingoLogo } from '@/components/BingoLogo';

interface BingoProgressProps {
  completedLines: number;
}

export function BingoProgress({ completedLines }: BingoProgressProps) {
  return (
    <BingoLogo completedLines={completedLines} size="md" showWinLabel />
  );
}
