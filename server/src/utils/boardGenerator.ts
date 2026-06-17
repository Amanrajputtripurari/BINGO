import { GAME_CONSTANTS } from '../types/index.js';

export function generateBoard(): number[][] {
  const numbers = Array.from({ length: GAME_CONSTANTS.BOARD_SIZE ** 2 }, (_, i) => i + 1);

  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }

  const board: number[][] = [];
  for (let row = 0; row < GAME_CONSTANTS.BOARD_SIZE; row++) {
    board.push(numbers.slice(row * GAME_CONSTANTS.BOARD_SIZE, (row + 1) * GAME_CONSTANTS.BOARD_SIZE));
  }

  return board;
}

export function boardContainsNumber(board: number[][], number: number): boolean {
  return board.some((row) => row.includes(number));
}
