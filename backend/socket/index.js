const { PHASE } = require('../game/constants');

module.exports = function registerSocketHandlers(io, roomManager) {
  io.on('connection', (socket) => {
    const handle = (event, fn) => {
      socket.on(event, (payload, ack) => {
        const reply = typeof ack === 'function' ? ack : () => {};
        try {
          fn(payload && typeof payload === 'object' ? payload : {}, reply);
        } catch (err) {
          console.error(`[socket] ${event} failed`, err);
          reply({ ok: false, error: 'Something went wrong on the server' });
        }
      });
    };

    const current = () => {
      const { code, playerId } = socket.data || {};
      const room = code && roomManager.get(code);
      if (!room || !room.players.has(playerId)) return null;
      return { room, playerId, player: room.players.get(playerId) };
    };

    const leaveCurrent = () => {
      const ctx = current();
      if (ctx) {
        socket.leave(ctx.room.code);
        ctx.room.removePlayer(ctx.playerId, 'left');
      }
      socket.data = {};
    };

    const enter = (room, player) => {
      socket.join(room.code);
      socket.data = { code: room.code, playerId: player.id };
      room.sendSync(player);
    };

    handle('room:create', (p, reply) => {
      leaveCurrent();
      const room = roomManager.create();
      const player = room.addPlayer({ name: p.name, avatar: p.avatar, socketId: socket.id });
      enter(room, player);
      reply({ ok: true, code: room.code, playerId: player.id });
    });

    handle('room:join', (p, reply) => {
      const room = roomManager.get(p.code);
      if (!room) return reply({ ok: false, error: 'Room not found. Check the code and try again.' });
      if (room.isFull()) return reply({ ok: false, error: 'This room is full' });
      leaveCurrent();
      const player = room.addPlayer({ name: p.name, avatar: p.avatar, socketId: socket.id });
      enter(room, player);
      reply({ ok: true, code: room.code, playerId: player.id });
    });

    handle('room:rejoin', (p, reply) => {
      const room = roomManager.get(p.code);
      const existing = room && room.players.get(p.playerId);
      if (!existing) return reply({ ok: false, error: 'Session expired' });
      if (existing.socketId && existing.socketId !== socket.id) {
        // same player opened a second tab: the newest connection wins
        const old = io.sockets.sockets.get(existing.socketId);
        if (old) {
          old.data = {};
          old.leave(room.code);
          old.emit('room:replaced');
        }
      }
      const player = room.reconnect(p.playerId, socket.id);
      enter(room, player);
      reply({ ok: true, code: room.code, playerId: player.id });
    });

    handle('room:leave', (_p, reply) => {
      leaveCurrent();
      reply({ ok: true });
    });

    handle('room:settings', (p, reply) => {
      const ctx = current();
      if (!ctx) return reply({ ok: false, error: 'Not in a room' });
      reply(ctx.room.updateSettings(ctx.playerId, p));
    });

    handle('game:start', (_p, reply) => {
      const ctx = current();
      if (!ctx) return reply({ ok: false, error: 'Not in a room' });
      reply(ctx.room.startGame(ctx.playerId));
    });

    handle('game:chooseWord', (p, reply) => {
      const ctx = current();
      if (!ctx) return reply({ ok: false, error: 'Not in a room' });
      reply(ctx.room.chooseWord(ctx.playerId, p.word));
    });

    handle('chat:send', (p) => {
      const ctx = current();
      if (ctx) ctx.room.handleChat(ctx.playerId, p.text);
    });

    handle('draw:start', (p) => current()?.room.drawStart(current().playerId, p));
    handle('draw:points', (p) => current()?.room.drawPoints(current().playerId, p));
    handle('draw:fill', (p) => current()?.room.drawFill(current().playerId, p));
    handle('draw:clear', () => current()?.room.drawClear(current().playerId));
    handle('draw:undo', () => current()?.room.drawUndo(current().playerId));

    socket.on('disconnect', () => {
      const ctx = current();
      if (ctx) ctx.room.markDisconnected(ctx.playerId, socket.id);
    });
  });
};

module.exports.PHASE = PHASE;
