const seconds = (name, fallback) => {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

module.exports = {
  PHASE: {
    LOBBY: 'lobby',
    CHOOSING: 'choosing',
    DRAWING: 'drawing',
    TURN_END: 'turnEnd',
    GAME_OVER: 'gameOver',
  },
  DEFAULT_SETTINGS: { maxPlayers: 8, rounds: 3, drawTime: 80, wordChoices: 3, hints: 2 },
  LIMITS: {
    minPlayers: 2,
    maxPlayers: 20,
    minRounds: 2,
    maxRounds: 10,
    minDrawTime: 15,
    maxDrawTime: 240,
    maxHints: 5,
    minWordChoices: 1,
    maxWordChoices: 5,
    chatLength: 100,
    nameLength: 16,
    avatars: 12,
    maxOps: 1500,
    maxPointsPerStroke: 6000,
    maxPointsPerBatch: 300,
  },
  TIMING: {
    chooseSeconds: seconds('CHOOSE_SECONDS', 15),
    turnEndSeconds: seconds('TURN_END_SECONDS', 6),
    disconnectGraceSeconds: seconds('DISCONNECT_GRACE_SECONDS', 15),
  },
  CANVAS: { width: 800, height: 600 },
};
