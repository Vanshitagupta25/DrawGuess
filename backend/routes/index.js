const express = require('express');
const mongoose = require('mongoose');
const GameResult = require('../models/GameResult');
const Word = require('../models/Word');
const requireDb = require('../middleware/requireDb');

module.exports = function buildRoutes(roomManager) {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      uptime: Math.round(process.uptime()),
      rooms: roomManager.rooms.size,
      mongo: mongoose.STATES[mongoose.connection.readyState],
    });
  });

  router.get('/rooms/:code', (req, res) => {
    const room = roomManager.get(req.params.code);
    if (!room) return res.status(404).json({ exists: false, error: 'Room not found' });
    res.json({
      exists: true,
      code: room.code,
      phase: room.phase,
      players: room.players.size,
      maxPlayers: room.settings.maxPlayers,
      full: room.isFull(),
    });
  });

  router.get('/leaderboard', requireDb, async (_req, res) => {
    try {
      const leaderboard = await GameResult.aggregate([
        { $unwind: '$players' },
        {
          $group: {
            _id: { $toLower: '$players.name' },
            name: { $last: '$players.name' },
            games: { $sum: 1 },
            wins: { $sum: { $cond: [{ $eq: ['$players.name', '$winner'] }, 1, 0] } },
            totalScore: { $sum: '$players.score' },
            bestScore: { $max: '$players.score' },
          },
        },
        { $sort: { wins: -1, totalScore: -1 } },
        { $limit: 10 },
        { $project: { _id: 0 } },
      ]);
      res.json({ leaderboard });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/results/recent', requireDb, async (_req, res) => {
    try {
      const results = await GameResult.find().sort({ createdAt: -1 }).limit(10).lean();
      res.json({ results });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/words/stats', requireDb, async (_req, res) => {
    try {
      res.json({ count: await Word.estimatedDocumentCount() });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
