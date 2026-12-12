const mongoose = require('mongoose');

const gameResultSchema = new mongoose.Schema(
  {
    roomCode: { type: String, required: true },
    rounds: Number,
    drawTime: Number,
    winner: { type: String, default: null },
    players: [
      {
        _id: false,
        name: { type: String, required: true },
        avatar: Number,
        score: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

gameResultSchema.index({ createdAt: -1 });

module.exports = mongoose.models.GameResult || mongoose.model('GameResult', gameResultSchema);
