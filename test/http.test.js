import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { buildContainer } from '../src/container.js';
import { InMemoryGameRepository } from '../src/infrastructure/persistence/InMemoryGameRepository.js';
import { createApp } from '../src/interfaces/http/createApp.js';

let server;
let base;

before(async () => {
  const container = await buildContainer({ games: new InMemoryGameRepository() });
  server = createApp(container).listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const post = (url, body) =>
  fetch(base + url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

test('flujo completo: crear, ver enlaces del organizador y que cada quien vea solo su amigo', async () => {
  const names = ['Abel', 'Hermano', 'Hermana', 'Mamá', 'Papá'];
  const created = await post('/api/games', { name: 'Navidad 2026', participants: names });
  assert.equal(created.status, 201);
  const game = await created.json();

  // La vista del organizador no filtra resultados
  assert.ok(!JSON.stringify(game).includes('receiver'));
  assert.equal(game.participants.length, 5);

  const admin = await (await fetch(`${base}/api/admin/${game.adminToken}`)).json();
  assert.equal(admin.participants.every((p) => p.revealed === false), true);

  const receivers = [];
  for (const p of game.participants) {
    const res = await post(`/api/reveal/${p.token}`, {});
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.giver, p.name);
    assert.notEqual(body.receiver, p.name);
    receivers.push(body.receiver);
  }
  assert.equal(new Set(receivers).size, names.length, 'nadie recibe dos regalos');

  const after = await (await fetch(`${base}/api/admin/${game.adminToken}`)).json();
  assert.equal(after.participants.every((p) => p.revealed), true);
});

test('errores: pocos participantes, nombres repetidos y tokens inválidos', async () => {
  assert.equal((await post('/api/games', { name: 'X', participants: ['a', 'b'] })).status, 400);
  assert.equal((await post('/api/games', { name: 'X', participants: ['a', 'A', 'c'] })).status, 400);
  assert.equal((await post('/api/games', { name: '', participants: ['a', 'b', 'c'] })).status, 400);
  assert.equal((await post('/api/reveal/inventado', {})).status, 404);
  assert.equal((await fetch(`${base}/api/admin/inventado`)).status, 404);
});

test('health y páginas', async () => {
  assert.equal((await fetch(`${base}/health`)).status, 200);
  assert.equal((await fetch(`${base}/g/abc`)).status, 200);
});
