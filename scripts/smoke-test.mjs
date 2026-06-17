import { io } from 'socket.io-client';

const socketUrl = 'http://localhost:3001';

function connect() {
  return new Promise((resolve, reject) => {
    const socket = io(socketUrl, { transports: ['websocket'] });
    socket.on('connect', () => resolve(socket));
    socket.on('connect_error', reject);
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  const hostSocket = await connect();

  const host = await new Promise((resolve, reject) => {
    hostSocket.emit('room:create', { playerName: 'Host' }, (res) => {
      if ('error' in res) reject(new Error(res.error));
      else resolve(res);
    });
  });

  console.log('Room created:', host.roomCode);

  const player2Socket = await connect();
  await new Promise((resolve, reject) => {
    player2Socket.emit('room:join', { roomCode: host.roomCode, playerName: 'Player2' }, (res) => {
      if ('error' in res) reject(new Error(res.error));
      else resolve(res);
    });
  });

  console.log('Player2 joined');

  let latestRoom = null;
  hostSocket.on('room:update', (room) => {
    latestRoom = room;
  });

  await new Promise((resolve, reject) => {
    hostSocket.emit('game:start', (res) => {
      if ('error' in res) reject(new Error(res.error));
      else resolve(res);
    });
  });

  await delay(500);
  console.log('Game started, turn:', latestRoom?.currentTurnPlayerId);

  const activeSocket = latestRoom?.currentTurnPlayerId === host.playerId ? hostSocket : player2Socket;
  const activePlayer = latestRoom.players.find((p) => p.playerId === latestRoom.currentTurnPlayerId);
  const numberToSelect = activePlayer.board[0][0];

  const selected = [];
  hostSocket.on('number:selected', (payload) => selected.push(payload.number));
  player2Socket.on('number:selected', (payload) => selected.push(payload.number));

  await new Promise((resolve, reject) => {
    activeSocket.emit('number:select', { number: numberToSelect }, (res) => {
      if ('error' in res) reject(new Error(res.error));
      else resolve(res);
    });
  });

  await delay(300);

  if (!selected.includes(numberToSelect)) {
    throw new Error('number:selected event missing');
  }

  console.log('Selected number:', numberToSelect);
  console.log('Smoke test passed');

  hostSocket.disconnect();
  player2Socket.disconnect();
}

run().catch((err) => {
  console.error('Smoke test failed:', err.message);
  process.exit(1);
});
