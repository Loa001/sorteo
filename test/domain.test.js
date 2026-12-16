import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/domain/Game.js';
import { Participant } from '../src/domain/Participant.js';
import { DrawService } from '../src/domain/services/DrawService.js';
import { CryptoRandom } from '../src/infrastructure/system/CryptoRandom.js';

const ids = (n) => Array.from({ length: n }, (_, i) => `id${i}`);

test('el sorteo: nadie se toca a sí mismo, nadie se repite, un solo círculo', () => {
  const draw = new DrawService(new CryptoRandom());
  for (let n = 3; n <= 30; n++) {
    for (let rep = 0; rep < 50; rep++) {
      const list = ids(n);
      const result = draw.draw(list);
      assert.equal(result.size, n);
      assert.equal(new Set(result.values()).size, n, 'dos personas le regalan al mismo');
      for (const [giver, receiver] of result) assert.notEqual(giver, receiver);
      // un solo ciclo: siguiendo la cadena se visita a todos antes de volver
      let current = list[0];
      let steps = 0;
      do { current = result.get(current); steps++; } while (current !== list[0]);
      assert.equal(steps, n);
    }
  }
});

test('el sorteo exige al menos 3 personas', () => {
  const draw = new DrawService(new CryptoRandom());
  assert.throws(() => draw.draw(['a', 'b']), /al menos 3/);
});

const build = (overrides = {}) => {
  const people = ['Ana', 'Beto', 'Carla'].map(
    (name, i, a) => new Participant({ id: `p${i}`, name, token: `t${i}`, receiverId: `p${(i + 1) % a.length}` })
  );
  return new Game({ id: 'g', name: 'Navidad', adminToken: 'adm', participants: people, createdAt: new Date(), ...overrides });
};

test('Game: acepta un sorteo válido y revela solo al receptor de quien abre', () => {
  const game = build();
  const { giver, receiver } = game.reveal('t0', new Date('2026-12-20'));
  assert.equal(giver.name.value, 'Ana');
  assert.equal(receiver.name.value, 'Beto');
  assert.ok(giver.hasRevealed);
});

test('Game: rechaza nombres repetidos (sin importar tildes ni mayúsculas)', () => {
  const people = ['José', 'jose', 'Carla'].map(
    (name, i) => new Participant({ id: `p${i}`, name, token: `t${i}`, receiverId: `p${(i + 1) % 3}` })
  );
  assert.throws(() => build({ participants: people }), /repetidos/);
});

test('Game: rechaza que alguien se toque a sí mismo o que dos regalen a la misma persona', () => {
  const selfGift = ['A', 'B', 'C'].map((n, i) => new Participant({ id: `p${i}`, name: n, token: `t${i}`, receiverId: `p${i}` }));
  assert.throws(() => build({ participants: selfGift }), /válido/);
  const dup = ['A', 'B', 'C'].map((n, i) => new Participant({ id: `p${i}`, name: n, token: `t${i}`, receiverId: 'p1' }));
  assert.throws(() => build({ participants: dup }), /válido/);
});

test('Game: token desconocido', () => {
  assert.throws(() => build().reveal('nope', new Date()), /Enlace no válido/);
});
