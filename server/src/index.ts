import cors from 'cors';
import express from 'express';
import { createServer } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { registerSocketHandlers } from './socket/handlers/index.js';
import type { ClientToServerEvents, ServerToClientEvents } from './types/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3001;
const isProduction = process.env.NODE_ENV === 'production';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || (isProduction ? undefined : 'https://q02xm03t-5173.inc1.devtunnels.ms');
const CLIENT_DIST = path.resolve(__dirname, '../../client/dist');

const app = express();

if (CLIENT_ORIGIN) {
  app.use(cors({ origin: CLIENT_ORIGIN }));
} else {
  app.use(cors());
}

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', mode: isProduction ? 'production' : 'development' });
});

const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: CLIENT_ORIGIN
    ? { origin: CLIENT_ORIGIN, methods: ['GET', 'POST'] }
    : { origin: true, methods: ['GET', 'POST'] },
});

registerSocketHandlers(io);

if (isProduction) {
  app.use(express.static(CLIENT_DIST, { index: false }));

  app.get('*', (_req, res) => {
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

httpServer.listen(PORT, () => {
  if (isProduction) {
    console.log(`BINGO production server running on http://localhost:${PORT}`);
    console.log(`Serving frontend from ${CLIENT_DIST}`);
  } else {
    console.log(`BINGO API server running on http://localhost:${PORT}`);
    console.log('Run client dev server separately: npm run dev -w client');
  }
});
