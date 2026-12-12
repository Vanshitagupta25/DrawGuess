require('dotenv').config();

const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');

const { connectDB } = require('./config/db');
const { seedWords } = require('./services/wordService');
const RoomManager = require('./game/RoomManager');
const registerSocketHandlers = require('./socket');
const buildRoutes = require('./routes');

const PORT = Number(process.env.PORT) || 5000;
const ORIGINS = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim());

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: ORIGINS, methods: ['GET', 'POST'] },
  pingInterval: 10000,
  pingTimeout: 15000,
});

app.use(cors({ origin: ORIGINS }));
app.use(express.json());

const roomManager = new RoomManager(io);
app.use('/api', buildRoutes(roomManager));
registerSocketHandlers(io, roomManager);

app.get('/', (_req, res) => res.json({ name: 'DrawGuess API', status: 'running' }));
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

server.listen(PORT, () => {
  console.log(`[server] DrawGuess API listening on http://localhost:${PORT}`);
  connectDB(seedWords);
});

const shutdown = () => {
  io.close();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
