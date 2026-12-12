'use strict';

const crypto = require('crypto');
const mongoose = require('mongoose');
const { PHASE, DEFAULT_SETTINGS, LIMITS, TIMING, CANVAS } = require('./constants');
const { normalize, levenshtein, clamp } = require('../utils/text');
const wordService = require('../services/wordService');
const GameResult = require('../models/GameResult');

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const ok = (extra = {}) => ({ ok: true, ...extra });
const fail = (error) => ({ ok: false, error });

class Room {
  constructor({ code, io, onEmpty }) {
    this.code = code;
    this.io = io;
    this.onEmpty = onEmpty;

    this.players = new Map();
    this.hostId = null;
    this.settings = { ...DEFAULT_SETTINGS };

    this.phase = PHASE.LOBBY;
    this.round = 0;
    this.order = [];
    this.orderIdx = 0;
    this.drawerId = null;

    this.word = null;
    this.choices = [];
    this.revealed = new Set();
    this.usedWords = new Set();
    this.endsAt = null;
    this.timerDuration = 0;

    this.ops = [];
    this.chatLog = [];
    this.lastTurnSummary = null;
    this.finalRanking = null;

    this.timers = { choose: null, turn: null, next: null, hints: [] };
    this.turnToken = 0;
    this.msgSeq = 0;
    this.destroyed = false;
    this.tick = setInterval(() => this.broadcastTick(), 1000);
  }

  connectedPlayers() {
    return [...this.players.values()].filter((p) => p.connected);
  }

  seatedPlayers() {
    // Players still holding a seat: connected OR within grace period (removeTimer set)
    return [...this.players.values()].filter((p) => p.connected || p.removeTimer);
  }

  isFull() {
    return this.players.size >= this.settings.maxPlayers;
  }

  uniqueName(raw) {
    const base = String(raw ?? '').replace(/\s+/g, ' ').trim().slice(0, LIMITS.nameLength) || 'Player';
    const taken = new Set([...this.players.values()].map((p) => p.name.toLowerCase()));
    if (!taken.has(base.toLowerCase())) return base;
    for (let i = 2; i < 100; i++) {
      const candidate = `${base.slice(0, LIMITS.nameLength - 3)} ${i}`;
      if (!taken.has(candidate.toLowerCase())) return candidate;
    }
    return `${base}-${crypto.randomInt(1000)}`;
  }

  addPlayer({ name, avatar, socketId }) {
    const player = {
      id: crypto.randomUUID(),
      name: this.uniqueName(name),
      avatar: clamp(avatar, 0, LIMITS.avatars - 1, 0),
      socketId,
      score: 0,
      turnScore: 0,
      hasGuessed: false,
      connected: true,
      removeTimer: null,
    };
    this.players.set(player.id, player);
    if (!this.hostId) this.hostId = player.id;
    this.systemMessage(`${player.name} joined the room`, 'join');
    this.emitState();
    return player;
  }

  reconnect(playerId, socketId) {
    const player = this.players.get(playerId);
    if (!player) return null;
    clearTimeout(player.removeTimer);
    player.removeTimer = null;
    const wasAway = !player.connected;
    player.connected = true;
    player.socketId = socketId;
    if (wasAway) this.systemMessage(`${player.name} reconnected`, 'join');
    this.emitState();
    return player;
  }

  markDisconnected(playerId, socketId) {
    const player = this.players.get(playerId);
    if (!player || player.socketId !== socketId) return;
    player.connected = false;
    player.socketId = null;

    clearTimeout(player.removeTimer);
    player.removeTimer = setTimeout(
      () => this.removePlayer(player.id, 'left (connection lost)'),
      TIMING.disconnectGraceSeconds * 1000
    );

    this.systemMessage(`${player.name} lost connection`, 'leave');
    this.emitState();
  }

  removePlayer(playerId, verb = 'left') {
    const player = this.players.get(playerId);
    if (!player) return;
    clearTimeout(player.removeTimer);
    this.players.delete(playerId);
    this.afterPlayerGone(player, verb);
  }

  afterPlayerGone(player, verb) {
    this.systemMessage(`${player.name} ${verb}`, 'leave');
    if (this.players.size === 0) return this.destroy();

    if (this.hostId === player.id) {
      const next = this.connectedPlayers()[0] || [...this.players.values()][0];
      if (next) {
        this.hostId = next.id;
        this.systemMessage(`${next.name} is now the host`);
      }
    }

    const inGame = [PHASE.CHOOSING, PHASE.DRAWING, PHASE.TURN_END].includes(this.phase);
    if (inGame && this.connectedPlayers().length < LIMITS.minPlayers) {
      this.systemMessage('Not enough players to continue the game');
      return this.endGame(false);
    }

    if (player.id === this.drawerId) {
      if (this.phase === PHASE.DRAWING) {
        this.systemMessage('The drawer left, ending the turn');
        return this.endTurn('drawerLeft');
      }
      if (this.phase === PHASE.CHOOSING) {
        this.clearTimers();
        this.turnToken++;
        this.runAdvance();
        return;
      }
    } else if (this.phase === PHASE.DRAWING && this.checkAllGuessed()) {
      return;
    }
    this.emitState();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    clearInterval(this.tick);
    this.clearTimers();
    this.players.forEach((p) => clearTimeout(p.removeTimer));
    if (this.onEmpty) this.onEmpty(this.code);
  }

  setDeadline(ms) {
    this.timerDuration = ms;
    this.endsAt = Date.now() + ms;
  }

  clearDeadline() {
    this.timerDuration = 0;
    this.endsAt = null;
  }

  timerPayload() {
    if (!this.endsAt) return null;
    return {
      remainingMs: Math.max(0, this.endsAt - Date.now()),
      durationMs: this.timerDuration,
      phase: this.phase,
    };
  }

  broadcastTick() {
    if (this.destroyed || !this.endsAt) return;
    if (![PHASE.CHOOSING, PHASE.DRAWING, PHASE.TURN_END].includes(this.phase)) return;
    this.io.to(this.code).emit('timer:tick', this.timerPayload());
  }

  updateSettings(playerId, input = {}) {
    if (playerId !== this.hostId) return fail('Only the host can change settings');
    if (![PHASE.LOBBY, PHASE.GAME_OVER].includes(this.phase)) return fail('Settings are locked during a game');
    const s = this.settings;
    this.settings = {
      maxPlayers: clamp(input.maxPlayers ?? s.maxPlayers, Math.max(LIMITS.minPlayers, this.players.size), LIMITS.maxPlayers, s.maxPlayers),
      rounds: clamp(input.rounds ?? s.rounds, LIMITS.minRounds, LIMITS.maxRounds, s.rounds),
      drawTime: clamp(input.drawTime ?? s.drawTime, LIMITS.minDrawTime, LIMITS.maxDrawTime, s.drawTime),
      wordChoices: clamp(input.wordChoices ?? s.wordChoices, LIMITS.minWordChoices, LIMITS.maxWordChoices, s.wordChoices),
      hints: clamp(input.hints ?? s.hints, 0, LIMITS.maxHints, s.hints),
    };
    this.emitState();
    return ok();
  }

  hintString() {
    if (!this.word) return '';
    if (this.phase === PHASE.TURN_END) return this.word;
    if (this.phase !== PHASE.DRAWING) return '';
    return [...this.word]
      .map((ch, i) => (!/[a-z0-9]/i.test(ch) ? ch : this.revealed.has(i) ? ch : '_'))
      .join('');
  }

  publicState() {
    return {
      code: this.code,
      hostId: this.hostId,
      phase: this.phase,
      round: this.round,
      totalRounds: this.settings.rounds,
      settings: this.settings,
      drawerId: this.drawerId,
      hint: this.hintString(),
      endsAt: this.endsAt,
      serverNow: Date.now(),
      timer: this.timerPayload(),
      players: [...this.players.values()].map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: p.score,
        turnScore: p.turnScore,
        hasGuessed: p.hasGuessed,
        connected: p.connected,
      })),
    };
  }

  emitState() {
    if (this.destroyed) return;
    this.io.to(this.code).emit('room:state', this.publicState());
  }

  emitTo(player, event, payload) {
    if (player && player.socketId) this.io.to(player.socketId).emit(event, payload);
  }

  sendSync(player) {
    this.emitTo(player, 'room:state', this.publicState());
    this.emitTo(player, 'chat:history', this.chatLog);
    this.emitTo(player, 'draw:history', { ops: this.ops });
    if (this.phase === PHASE.DRAWING && (player.id === this.drawerId || player.hasGuessed)) {
      this.emitTo(player, 'game:word', { word: this.word });
    }
    if (this.phase === PHASE.CHOOSING && player.id === this.drawerId && this.choices.length) {
      this.emitTo(player, 'game:choices', { words: this.choices });
    }
    if (this.phase === PHASE.TURN_END && this.lastTurnSummary) this.emitTo(player, 'turn:end', this.lastTurnSummary);
    if (this.phase === PHASE.GAME_OVER && this.finalRanking) this.emitTo(player, 'game:over', { ranking: this.finalRanking });
  }

  makeMessage(extra) {
    return { id: `${this.code}-${++this.msgSeq}`, ts: Date.now(), ...extra };
  }

  pushLog(msg) {
    this.chatLog.push(msg);
    if (this.chatLog.length > 60) this.chatLog.shift();
  }

  systemMessage(text, kind = 'system') {
    const msg = this.makeMessage({ kind, text });
    this.pushLog(msg);
    this.io.to(this.code).emit('chat:message', msg);
  }

  privateMessage(player, text, kind = 'system') {
    this.emitTo(player, 'chat:message', this.makeMessage({ kind, text }));
  }

  publicChat(player, text) {
    const msg = this.makeMessage({ kind: 'chat', playerId: player.id, name: player.name, avatar: player.avatar, text });
    this.pushLog(msg);
    this.io.to(this.code).emit('chat:message', msg);
  }

  guessedChannel(player, text) {
    const msg = this.makeMessage({ kind: 'guessed', playerId: player.id, name: player.name, avatar: player.avatar, text });
    for (const p of this.players.values()) {
      if (p.id === this.drawerId || p.hasGuessed) this.emitTo(p, 'chat:message', msg);
    }
  }

  handleChat(playerId, rawText) {
    const player = this.players.get(playerId);
    if (!player) return;
    const text = String(rawText ?? '').replace(/\s+/g, ' ').trim().slice(0, LIMITS.chatLength);
    if (!text) return;

    if (this.phase === PHASE.DRAWING) {
      if (player.id === this.drawerId || player.hasGuessed) return this.guessedChannel(player, text);
      const guess = normalize(text);
      const answer = normalize(this.word);
      if (guess === answer) return this.onCorrectGuess(player);
      this.publicChat(player, text);
      if (answer.length > 3 && levenshtein(guess, answer) === 1) {
        this.privateMessage(player, `"${text}" is very close!`, 'close');
      }
      return;
    }
    this.publicChat(player, text);
  }

  clearTimers() {
    clearTimeout(this.timers.choose);
    clearTimeout(this.timers.turn);
    clearTimeout(this.timers.next);
    this.timers.hints.forEach(clearTimeout);
    this.timers = { choose: null, turn: null, next: null, hints: [] };
  }

  startGame(playerId) {
    if (playerId !== this.hostId) return fail('Only the host can start the game');
    if (![PHASE.LOBBY, PHASE.GAME_OVER].includes(this.phase)) return fail('A game is already running');
    if (this.connectedPlayers().length < LIMITS.minPlayers) return fail('You need at least 2 players to start');

    this.players.forEach((p) => {
      p.score = 0;
      p.turnScore = 0;
      p.hasGuessed = false;
    });
    this.usedWords.clear();
    this.finalRanking = null;
    this.round = 1;
    this.order = this.connectedPlayers().map((p) => p.id);
    this.orderIdx = 0;
    this.systemMessage('The game has started. Good luck!', 'start');
    this.systemMessage(`Round 1 of ${this.settings.rounds}`, 'round');
    this.runAdvance();
    return ok();
  }

  runAdvance() {
    this.advance().catch((err) => console.error('[room] advance failed', err));
  }

  async advance() {
    this.clearTimers();
    for (;;) {
      while (this.orderIdx < this.order.length) {
        const id = this.order[this.orderIdx++];
        const p = this.players.get(id);
        if (p && (p.connected || p.removeTimer)) {
          this.drawerId = id;
          return this.startChoosing();
        }
      }
      if (this.round >= this.settings.rounds) return this.endGame();
      this.round++;
      this.order = this.seatedPlayers().map((p) => p.id);
      this.orderIdx = 0;
      if (this.order.length === 0) return this.endGame();
      this.systemMessage(`Round ${this.round} of ${this.settings.rounds}`, 'round');
    }
  }

  async startChoosing() {
    const token = ++this.turnToken;
    this.phase = PHASE.CHOOSING;
    this.word = null;
    this.choices = [];
    this.revealed.clear();
    this.ops = [];
    this.lastTurnSummary = null;
    this.players.forEach((p) => {
      p.hasGuessed = false;
      p.turnScore = 0;
    });
    const drawer = this.players.get(this.drawerId);
    this.setDeadline(TIMING.chooseSeconds * 1000);
    this.io.to(this.code).emit('draw:history', { ops: [] });
    this.emitState();
    this.systemMessage(`${drawer.name} is choosing a word…`);

    const choices = await wordService.getChoices(this.settings.wordChoices, this.usedWords);
    if (token !== this.turnToken || this.destroyed) return;
    this.choices = choices;
    this.emitTo(drawer, 'game:choices', { words: choices });
    this.timers.choose = setTimeout(() => {
      if (token === this.turnToken && this.phase === PHASE.CHOOSING) {
        this.chooseWord(this.drawerId, this.choices[Math.floor(Math.random() * this.choices.length)]);
      }
    }, TIMING.chooseSeconds * 1000);
  }

  chooseWord(playerId, word) {
    if (this.phase !== PHASE.CHOOSING || playerId !== this.drawerId) return fail('You cannot choose a word right now');
    const picked = this.choices.find((w) => w === word);
    if (!picked) return fail('Invalid word');
    clearTimeout(this.timers.choose);

    const token = this.turnToken;
    this.word = picked;
    this.usedWords.add(picked);
    this.phase = PHASE.DRAWING;
    this.revealed.clear();
    this.setDeadline(this.settings.drawTime * 1000);
    this.timers.turn = setTimeout(() => {
      if (token === this.turnToken && this.phase === PHASE.DRAWING) this.endTurn('timeUp');
    }, this.settings.drawTime * 1000);
    this.scheduleHints(token);

    const drawer = this.players.get(this.drawerId);
    this.emitTo(drawer, 'game:word', { word: picked });
    this.emitState();
    this.systemMessage(`${drawer.name} is drawing now!`, 'drawing');
    return ok();
  }

  scheduleHints(token) {
    const letters = [...this.word].filter((c) => /[a-z0-9]/i.test(c)).length;
    const count = Math.min(this.settings.hints, Math.floor(letters / 2));
    for (let i = 0; i < count; i++) {
      const fraction = count === 1 ? 0.5 : 0.4 + (0.45 * i) / (count - 1);
      const t = setTimeout(() => {
        if (token === this.turnToken && this.phase === PHASE.DRAWING) this.revealLetter();
      }, this.settings.drawTime * 1000 * fraction);
      this.timers.hints.push(t);
    }
  }

  revealLetter() {
    const candidates = [...this.word]
      .map((c, i) => (/[a-z0-9]/i.test(c) && !this.revealed.has(i) ? i : -1))
      .filter((i) => i >= 0);
    if (!candidates.length) return;
    this.revealed.add(candidates[Math.floor(Math.random() * candidates.length)]);
    this.emitState();
  }

  onCorrectGuess(player) {
    const total = this.settings.drawTime * 1000;
    const ratio = Math.min(1, Math.max(0, (this.endsAt - Date.now()) / total));
    const order = [...this.players.values()].filter((p) => p.hasGuessed).length;
    const gained = Math.max(50, Math.round(400 * ratio) + 100 - order * 20);
    const bonus = Math.round(gained * 0.35);

    player.hasGuessed = true;
    player.score += gained;
    player.turnScore += gained;
    const drawer = this.players.get(this.drawerId);
    if (drawer) {
      drawer.score += bonus;
      drawer.turnScore += bonus;
    }

    this.systemMessage(`${player.name} guessed the word!`, 'correct');
    this.emitTo(player, 'game:word', { word: this.word });
    this.emitState();
    this.checkAllGuessed();
  }

  checkAllGuessed() {
    if (this.phase !== PHASE.DRAWING) return false;
    // players in their reconnect grace period still count: the turn waits for them
    const guessers = [...this.players.values()].filter((p) => p.id !== this.drawerId);
    if (guessers.length > 0 && guessers.every((p) => p.hasGuessed)) {
      this.endTurn('allGuessed');
      return true;
    }
    return false;
  }

  endTurn(reason) {
    if (this.phase !== PHASE.DRAWING) return;
    this.clearTimers();
    this.phase = PHASE.TURN_END;
    this.setDeadline(TIMING.turnEndSeconds * 1000);

    this.lastTurnSummary = {
      word: this.word,
      reason,
      drawerId: this.drawerId,
      scores: [...this.players.values()]
        .map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, gained: p.turnScore, total: p.score }))
        .sort((a, b) => b.gained - a.gained),
    };
    this.io.to(this.code).emit('turn:end', this.lastTurnSummary);
    this.emitState();
    this.systemMessage(`The word was "${this.word}"`, 'reveal');
    this.timers.next = setTimeout(() => this.runAdvance(), TIMING.turnEndSeconds * 1000);
  }

  endGame(completed = true) {
    this.clearTimers();
    this.turnToken++;
    this.phase = PHASE.GAME_OVER;
    this.word = null;
    this.drawerId = null;
    this.clearDeadline();
    this.ops = [];
    this.players.forEach((p) => (p.hasGuessed = false));

    this.finalRanking = [...this.players.values()]
      .map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, score: p.score }))
      .sort((a, b) => b.score - a.score);

    this.io.to(this.code).emit('draw:history', { ops: [] });
    this.io.to(this.code).emit('game:over', { ranking: this.finalRanking });
    this.emitState();
    if (completed) this.persistResult();
  }

  persistResult() {
    if (mongoose.connection.readyState !== 1 || this.finalRanking.length < LIMITS.minPlayers) return;
    GameResult.create({
      roomCode: this.code,
      rounds: this.settings.rounds,
      drawTime: this.settings.drawTime,
      winner: this.finalRanking[0]?.name ?? null,
      players: this.finalRanking.map(({ name, avatar, score }) => ({ name, avatar, score })),
    }).catch((err) => console.warn('[mongo] could not save game result:', err.message));
  }

  canDraw(playerId) {
    return this.phase === PHASE.DRAWING && playerId === this.drawerId;
  }

  broadcastDraw(playerId, event, payload) {
    const player = this.players.get(playerId);
    const room = this.io.to(this.code);
    (player?.socketId ? room.except(player.socketId) : room).emit(event, payload);
  }

  static point(p) {
    if (!Array.isArray(p)) return null;
    const x = Number(p[0]);
    const y = Number(p[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return [
      Math.round(Math.min(CANVAS.width, Math.max(0, x)) * 10) / 10,
      Math.round(Math.min(CANVAS.height, Math.max(0, y)) * 10) / 10,
    ];
  }

  drawStart(playerId, d = {}) {
    if (!this.canDraw(playerId) || this.ops.length >= LIMITS.maxOps) return;
    const pt = Room.point([d.x, d.y]);
    if (!pt || typeof d.id !== 'string' || d.id.length > 40 || !HEX_COLOR.test(d.color)) return;
    const op = { type: 'stroke', id: d.id, color: d.color, size: clamp(d.size, 1, 60, 5), points: [pt] };
    this.ops.push(op);
    this.broadcastDraw(playerId, 'draw:start', op);
  }

  drawPoints(playerId, d = {}) {
    if (!this.canDraw(playerId) || !Array.isArray(d.points)) return;
    const op = [...this.ops].reverse().find((o) => o.type === 'stroke' && o.id === d.id);
    if (!op) return;
    const pts = d.points.slice(0, LIMITS.maxPointsPerBatch).map(Room.point).filter(Boolean);
    if (!pts.length || op.points.length + pts.length > LIMITS.maxPointsPerStroke) return;
    op.points.push(...pts);
    this.broadcastDraw(playerId, 'draw:points', { id: d.id, points: pts });
  }

  drawFill(playerId, d = {}) {
    if (!this.canDraw(playerId) || this.ops.length >= LIMITS.maxOps) return;
    const pt = Room.point([d.x, d.y]);
    if (!pt || !HEX_COLOR.test(d.color)) return;
    const op = { type: 'fill', x: pt[0], y: pt[1], color: d.color };
    this.ops.push(op);
    this.broadcastDraw(playerId, 'draw:fill', op);
  }

  drawClear(playerId) {
    if (!this.canDraw(playerId)) return;
    this.ops = [];
    this.broadcastDraw(playerId, 'draw:clear', {});
  }

  drawUndo(playerId) {
    if (!this.canDraw(playerId) || !this.ops.length) return;
    this.ops.pop();
    this.broadcastDraw(playerId, 'draw:undo', {});
  }
}

module.exports = Room;
