const { io } = require('socket.io-client');
const URL = process.env.URL || 'http://localhost:5055';
const emit = (s, e, p) => new Promise((r) => s.emit(e, p, r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const assert = (c, m) => { if (!c) { console.error('ASSERT FAILED:', m); process.exit(1); } else console.log('ok -', m); };
function client() {
  const s = io(URL, { forceNew: true });
  const b = { s, state: null, ticks: [], choices: null };
  s.on('room:state', (st) => (b.state = st));
  s.on('timer:tick', (t) => b.ticks.push(t));
  s.on('game:choices', (d) => (b.choices = d.words));
  return b;
}
(async () => {
  const a = client(), b = client();
  await sleep(400);
  const created = await emit(a.s, 'room:create', { name: 'A' });
  const jb = await emit(b.s, 'room:join', { code: created.code, name: 'B' });
  await emit(a.s, 'room:settings', { drawTime: 30, wordChoices: 1 });
  await emit(a.s, 'game:start', {});
  await sleep(400);
  const drawer = a.choices ? a : b, other = drawer === a ? b : a;
  const drawerId = drawer === a ? created.playerId : jb.playerId;
  assert(other.state.timer && other.state.timer.durationMs === 15000, 'choosing phase carries a 15s server timer');
  await emit(drawer.s, 'game:chooseWord', { word: drawer.choices[0] });
  await sleep(300);
  assert(other.state.timer.durationMs === 30000 && other.state.timer.remainingMs <= 30000 && other.state.timer.remainingMs > 29000, 'drawing timer starts at the full draw time: ' + other.state.timer.remainingMs);
  other.ticks.length = 0;
  await sleep(3300);
  assert(other.ticks.length >= 3, 'server broadcasts a tick every second (' + other.ticks.length + ' in 3.3s)');
  const rem = other.ticks.map((t) => t.remainingMs);
  assert(rem.every((v, i) => i === 0 || v < rem[i - 1]), 'remaining time only decreases: ' + rem.join(', '));

  const before = other.ticks[other.ticks.length - 1].remainingMs;
  drawer.s.disconnect();
  await sleep(1500);
  const d2 = client();
  await sleep(300);
  assert((await emit(d2.s, 'room:rejoin', { code: created.code, playerId: drawerId })).ok, 'drawer rejoined');
  await sleep(300);
  const t = d2.state.timer;
  assert(t.remainingMs < before - 1000 && t.remainingMs > before - 4000, `rejoin gets the actual remaining time (${Math.round(t.remainingMs)}ms, was ${Math.round(before)}ms ~1.8s earlier)`);
  assert(t.remainingMs < 28000, 'countdown was NOT reset to the full 30000ms');
  console.log('TIMER TESTS PASSED');
  process.exit(0);
})();
