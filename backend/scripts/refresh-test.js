// Mid-game refresh / disconnect behaviour. Run the server with:
//   DISCONNECT_GRACE_SECONDS=2 TURN_END_SECONDS=1 PORT=5055 node app.js
const { io } = require('socket.io-client');
const URL = process.env.URL || 'http://localhost:5055';
const GRACE = Number(process.env.DISCONNECT_GRACE_SECONDS || 2);
const emit = (s, e, p) => new Promise((r) => s.emit(e, p, r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const assert = (c, m) => { if (!c) { console.error('ASSERT FAILED:', m); process.exit(1); } else console.log('ok -', m); };

function client(name) {
  const s = io(URL, { forceNew: true });
  const b = { s, name, state: null, word: null, choices: null, ops: null };
  s.on('room:state', (st) => (b.state = st));
  s.on('game:word', (d) => (b.word = d.word));
  s.on('game:choices', (d) => (b.choices = d.words));
  s.on('draw:history', (d) => (b.ops = d.ops));
  return b;
}

(async () => {
  const a = client('A'), b = client('B'), c = client('C');
  await sleep(400);
  const created = await emit(a.s, 'room:create', { name: 'A' });
  const jb = await emit(b.s, 'room:join', { code: created.code, name: 'B' });
  const jc = await emit(c.s, 'room:join', { code: created.code, name: 'C' });
  const ids = { A: created.playerId, B: jb.playerId, C: jc.playerId };
  await emit(a.s, 'room:settings', { rounds: 2, drawTime: 60, hints: 0, wordChoices: 1 });
  await emit(a.s, 'game:start', {});
  await sleep(400);

  const all = { A: a, B: b, C: c };
  const drawerName = Object.keys(all).find((k) => all[k].choices);
  const drawer = all[drawerName];
  const guesserName = Object.keys(all).find((k) => k !== drawerName && k !== 'A') || 'A';
  const guesser = all[guesserName];

  guesser.s.disconnect();
  await sleep(300);
  const wa = Object.values(all).find((x) => x !== guesser && x.s.connected);
  assert(wa.state.phase === 'choosing', 'guesser dropped -> game NOT ended (phase ' + wa.state.phase + ')');
  assert(wa.state.players.find((p) => p.id === ids[guesserName]).connected === false, 'guesser marked away, seat kept');
  const g2 = client(guesserName);
  await sleep(300);
  assert((await emit(g2.s, 'room:rejoin', { code: created.code, playerId: ids[guesserName] })).ok, 'guesser rejoined');
  assert(g2.state.phase === 'choosing' && g2.state.players.length === 3, 'guesser sees the running game');
  all[guesserName] = g2;

  const word = drawer.choices[0];
  await emit(drawer.s, 'game:chooseWord', { word });
  drawer.s.emit('draw:start', { id: 'x1', color: '#ff0000', size: 6, x: 5, y: 5 });
  drawer.s.emit('draw:points', { id: 'x1', points: [[50, 50], [90, 80]] });
  await sleep(300);
  const endsBefore = all[guesserName].state.endsAt;
  drawer.s.disconnect();
  await sleep(500);
  const watcher = all[guesserName];
  assert(watcher.state.phase === 'drawing' && watcher.state.drawerId === ids[drawerName], 'drawer dropped -> still drawing, still their turn');
  assert(watcher.state.endsAt === endsBefore, 'turn timer not paused or reset');
  const d2 = client(drawerName);
  await sleep(300);
  assert((await emit(d2.s, 'room:rejoin', { code: created.code, playerId: ids[drawerName] })).ok, 'drawer rejoined in time');
  await sleep(300);
  assert(d2.word === word, 'drawer got their word back');
  assert(d2.ops && d2.ops.length === 1 && d2.ops[0].points.length === 3, 'drawer got their drawing back');
  assert(d2.state.phase === 'drawing' && d2.state.drawerId === ids[drawerName], 'drawer resumed their turn');
  all[drawerName] = d2;

  d2.s.disconnect();
  await sleep(GRACE * 1000 + 600);
  const w = all[guesserName];
  assert(w.state.players.length === 2, 'absent drawer removed after grace');
  assert(['turnEnd', 'choosing'].includes(w.state.phase), 'turn ended for absent drawer (phase ' + w.state.phase + ')');
  await sleep(1500);
  assert(w.state.phase === 'choosing' && w.state.drawerId !== ids[drawerName], 'next player is now the drawer');
  console.log('REFRESH TESTS PASSED');
  process.exit(0);
})();
