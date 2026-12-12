// Plays a full 1-round game with 3 bots against a running server (npm start).
const { io } = require('socket.io-client');
const URL = process.env.URL || 'http://localhost:5000';
const emit = (s, e, p) => new Promise((r) => s.emit(e, p, r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const assert = (c, m) => { if (!c) { console.error('ASSERT FAILED:', m); process.exit(1); } else console.log('ok -', m); };

function bot(name) {
  const s = io(URL);
  const b = { s, name, state: null, word: null, choices: null, msgs: [], draws: 0, turnEnds: 0, over: null };
  s.on('room:state', (st) => (b.state = st));
  s.on('game:word', (d) => (b.word = d.word));
  s.on('game:choices', (d) => (b.choices = d.words));
  s.on('chat:message', (m) => b.msgs.push(m));
  s.on('draw:start', () => b.draws++);
  s.on('turn:end', () => b.turnEnds++);
  s.on('game:over', (d) => (b.over = d));
  return b;
}

(async () => {
  const [a, b, c] = ['Ann', 'Bob', 'Cy'].map(bot);
  await sleep(500);
  const created = await emit(a.s, 'room:create', { name: 'Ann', avatar: 1 });
  assert(created.ok && created.code.length === 5, 'room created ' + created.code);
  const bad = await emit(b.s, 'room:join', { code: 'ZZZZZ', name: 'Bob' });
  assert(!bad.ok, 'join unknown room rejected');
  assert((await emit(b.s, 'room:join', { code: created.code, name: 'Bob' })).ok, 'Bob joined');
  assert((await emit(c.s, 'room:join', { code: created.code, name: 'Cy' })).ok, 'Cy joined');
  assert(!(await emit(b.s, 'game:start', {})).ok, 'non-host cannot start');
  assert((await emit(a.s, 'room:settings', { rounds: 2, drawTime: 20, hints: 1, wordChoices: 1 })).ok, 'settings updated');
  assert(!(await emit(b.s, 'room:settings', { rounds: 9 })).ok, 'non-host cannot change settings');
  await emit(a.s, 'room:settings', { maxPlayers: 99, rounds: 0, drawTime: 5, hints: 9, wordChoices: 99 });
  assert(JSON.stringify(a.state.settings) === JSON.stringify({ maxPlayers: 20, rounds: 2, drawTime: 15, wordChoices: 5, hints: 5 }), 'out-of-range values clamped: ' + JSON.stringify(a.state.settings));
  await emit(a.s, 'room:settings', { maxPlayers: 8, rounds: 2, drawTime: 20, hints: 1, wordChoices: 1 });
  assert((await emit(a.s, 'game:start', {})).ok, 'game started');

  const bots = [a, b, c];
  for (let turn = 0; turn < 6; turn++) {
    bots.forEach((x) => (x.draws = 0));
    await sleep(400);
    const drawer = bots.find((x) => x.choices && x.state.drawerId === x.state.players.find((p) => p.name === x.name).id);
    assert(drawer, `turn ${turn + 1}: drawer got choices ${drawer && drawer.choices}`);
    assert(drawer.choices.length === 1, 'wordChoices=1 respected');
    const word = drawer.choices[0];
    drawer.choices = null;
    assert((await emit(drawer.s, 'game:chooseWord', { word })).ok, 'word chosen');
    await sleep(200);
    assert(drawer.word === word, 'drawer knows word');
    drawer.s.emit('draw:start', { id: 's' + turn, color: '#ff0000', size: 5, x: 10, y: 10 });
    drawer.s.emit('draw:points', { id: 's' + turn, points: [[20, 20], [30, 40]] });
    await sleep(200);
    const guessers = bots.filter((x) => x !== drawer);
    assert(guessers.every((g) => g.draws >= 1), 'guessers received strokes');
    guessers[0].s.emit('chat:send', { text: 'wrongguess' });
    await sleep(100);
    assert(guessers[1].msgs.some((m) => m.text === 'wrongguess'), 'wrong guess visible in chat');
    guessers[0].s.emit('chat:send', { text: word.toUpperCase() });
    await sleep(200);
    assert(!guessers[1].msgs.some((m) => m.text && m.text.toLowerCase() === word), 'correct guess not leaked');
    guessers[1].s.emit('chat:send', { text: word });
    await sleep(500);
    assert(bots.every((x) => x.turnEnds >= turn + 1), 'turn ended when all guessed');
    if (turn < 5) await sleep(Number(process.env.TURN_END_SECONDS || 6) * 1000 + 300);
  }
  await sleep(Number(process.env.TURN_END_SECONDS || 6) * 1000 + 500);
  assert(a.over && a.over.ranking.length === 3, 'game over with ranking ' + JSON.stringify(a.over.ranking.map((r) => [r.name, r.score])));
  assert(a.state.phase === 'gameOver', 'phase gameOver');
  const pid = created.playerId;
  a.s.disconnect();
  await sleep(200);
  const a2 = bot('Ann');
  await sleep(300);
  assert((await emit(a2.s, 'room:rejoin', { code: created.code, playerId: pid })).ok, 'rejoin works');
  assert(a2.state && a2.state.players.length === 3, 'state restored after rejoin');
  console.log('ALL PASSED');
  process.exit(0);
})();
