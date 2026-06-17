import type { InternalRoom, Player, RankingEntry } from '../../types/index.js';
import { GAME_CONSTANTS } from '../../types/index.js';

export function assignRank(room: InternalRoom, player: Player): RankingEntry {
  const rank = room.nextRank;
  room.nextRank += 1;
  player.rank = rank;
  player.status = 'WON';
  player.completedLines = GAME_CONSTANTS.WIN_LINES;

  const entry: RankingEntry = {
    playerId: player.playerId,
    playerName: player.playerName,
    rank,
  };

  room.rankings.push(entry);
  room.rankings.sort((a, b) => a.rank - b.rank);

  return entry;
}

/** When 2 players and one wins, auto-assign rank 2 to the remaining player and end the game. */
export function finalizeHeadToHead(room: InternalRoom): boolean {
  if (room.players.length !== 2) return false;

  const activePlayers = room.players.filter((p) => p.status === 'ACTIVE');
  if (activePlayers.length !== 1) return false;

  const loser = activePlayers[0];
  const rank = room.nextRank;
  room.nextRank += 1;
  loser.rank = rank;
  loser.status = 'WON';

  room.rankings.push({
    playerId: loser.playerId,
    playerName: loser.playerName,
    rank,
  });
  room.rankings.sort((a, b) => a.rank - b.rank);

  return true;
}

export function isGameFinished(room: InternalRoom): boolean {
  return room.players.every((p) => p.status === 'WON');
}

export function getActivePlayerIds(room: InternalRoom): string[] {
  return room.playerOrder.filter((id) => {
    const player = room.players.find((p) => p.playerId === id);
    return player?.status === 'ACTIVE';
  });
}
