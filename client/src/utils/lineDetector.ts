const BOARD_SIZE = 5;

export type LineKind = 'row' | 'col' | 'diag-main' | 'diag-anti';

export interface BoardLine {
  kind: LineKind;
  index: number;
}

export function getCompletedBoardLines(board: number[][], selectedNumbers: number[]): BoardLine[] {
  const selected = new Set(selectedNumbers);
  const lines: BoardLine[] = [];

  for (let row = 0; row < BOARD_SIZE; row++) {
    if (board[row].every((n) => selected.has(n))) {
      lines.push({ kind: 'row', index: row });
    }
  }

  for (let col = 0; col < BOARD_SIZE; col++) {
    if (board.every((row) => selected.has(row[col]))) {
      lines.push({ kind: 'col', index: col });
    }
  }

  if ([0, 1, 2, 3, 4].every((i) => selected.has(board[i][i]))) {
    lines.push({ kind: 'diag-main', index: 0 });
  }

  if ([0, 1, 2, 3, 4].every((i) => selected.has(board[i][BOARD_SIZE - 1 - i]))) {
    lines.push({ kind: 'diag-anti', index: 0 });
  }

  return lines;
}

export const LINE_STROKE_COLORS = [
  '#ef4444',
  '#3b82f6',
  '#22c55e',
  '#eab308',
  '#a855f7',
  '#ec4899',
  '#06b6d4',
  '#f97316',
  '#8b5cf6',
  '#14b8a6',
  '#f43f5e',
  '#6366f1',
] as const;
