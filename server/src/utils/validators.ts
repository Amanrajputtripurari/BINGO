import type { ErrorCode } from '../types/index.js';

export function validatePlayerName(name: string): { valid: true } | { valid: false; code: ErrorCode; message: string } {
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 20) {
    return { valid: false, code: 'INVALID_NAME', message: 'Name must be 2-20 characters.' };
  }
  return { valid: true };
}

export function normalizeRoomCode(code: string): string {
  return code.trim().toUpperCase();
}
