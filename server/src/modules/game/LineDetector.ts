import { GAME_CONSTANTS } from '../../types/index.js';
import { boardContainsNumber } from '../../utils/boardGenerator.js';

function getLineIndices(size: number): number[][] {
  const lines: number[][] = [];

  for (let row = 0; row < size; row++) {
    lines.push(Array.from({ length: size }, (_, col) => row * size + col));
  }

  for (let col = 0; col < size; col++) {
    lines.push(Array.from({ length: size }, (_, row) => row * size + col));
  }

  lines.push(Array.from({ length: size }, (_, i) => i * (size + 1)));
  lines.push(Array.from({ length: size }, (_, i) => (i + 1) * (size - 1)));

  return lines;
}

const LINE_INDICES = getLineIndices(GAME_CONSTANTS.BOARD_SIZE);

export function countCompletedLines(board: number[][], selected: Set<number>): number {
  let count = 0;

  for (const indices of LINE_INDICES) {
    const values = indices.map((idx) => {
      const row = Math.floor(idx / GAME_CONSTANTS.BOARD_SIZE);
      const col = idx % GAME_CONSTANTS.BOARD_SIZE;
      return board[row][col];
    });

    if (values.every((value) => selected.has(value))) {
      count++;
    }
  }

  return count;
}

export function isNumberOnBoard(board: number[][], number: number): boolean {
  return boardContainsNumber(board, number);
}
