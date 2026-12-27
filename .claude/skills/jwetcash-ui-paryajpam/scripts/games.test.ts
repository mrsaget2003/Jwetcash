import test from 'node:test'; import assert from 'node:assert/strict';
import * as G from './games.ts';
const near = (v: number, lo: number, hi: number, m = '') => assert.ok(v >= lo && v <= hi, `${m} ${v} hors de [${lo}, ${hi}]`);
test('hasard : déterministe, engagement vérifiable, sans doublon', () => {
  const s = G.newServerSeed(); assert.equal(G.commit(s).length, 64); assert.equal(G.commit(s), G.commit(s));
  assert.deepEqual(G.rng(s, 'moi', 1).draw(80, 20), G.rng(s, 'moi', 1).draw(80, 20));
  assert.notDeepEqual(G.rng(s, 'moi', 1).draw(80, 20), G.rng(s, 'moi', 2).draw(80, 20));
  const d = G.rng(s, 'moi', 3).draw(48, 35); assert.equal(new Set(d).size, 35); assert.ok(d.every((n) => n >= 1 && n <= 48));
});
test('Zwazo : 97 % quel que soit le point de sortie', () => {
  const r = G.rng('graine', 'test', 0), N = 400000, c = [1.1, 2, 10], hit = [0, 0, 0];
  for (let i = 0; i < N; i++) { const x = G.crashPoint(r.float()); c.forEach((m, j) => { if (x >= m) hit[j]++; }); }
  c.forEach((m, j) => near((hit[j] / N) * m, 0.95, 0.99, `sortie ${m}`)); assert.equal(G.crashPoint(0), 1);
});
test('Keno : 92 à 94 % pour 1 à 8 numéros', () => { for (let n = 1; n <= 8; n++) near(G.kenoRtp(n), 0.915, 0.945, `keno ${n}`); });
test('Sis Boul : 91 %, rang de la 6e boule', () => {
  near(G.sisRtp(), 0.905, 0.92); const d = Array.from({ length: 35 }, (_, i) => i + 1);
  assert.equal(G.sisMult([1, 2, 3, 4, 5, 6], d), 10000); assert.equal(G.sisMult([1, 2, 3, 4, 5, 35], d), 1.5); assert.equal(G.sisMult([1, 2, 3, 4, 5, 48], d), 0);
});
test('Woulèt : 97,3 % sur toutes les mises, zéro perdant dehors', () => {
  for (const k of [...Object.keys(G.OUTSIDE), '0', '17']) { let w = 0; for (let n = 0; n < 37; n++) w += G.rouletteWin({ [k]: 100 }, n); near(w / 3700, 0.9729, 0.973, k); }
  assert.equal(G.rouletteWin({ red: 100, c3: 100, even: 100 }, 0), 0);
});
test('Penalti', () => { for (let n = 1; n <= 5; n++) near(0.8 ** n * G.penaltyMult(n), 0.9599, 0.9601); near(G.PENALTY_24.zone / 24, 0.95, 0.96); near(G.PENALTY_24.row / 3, 0.949, 0.951); near(G.PENALTY_24.colour / 2, 0.949, 0.951); });
test('Courses : entre 90 et 94 %', () => {
  const r = G.rng('c', 'd', 1); for (let i = 0; i < 3000; i++) { const x = G.newRace(r, i % 2 ? 6 : 4); x.p.forEach((p, j) => near(p * x.odds[j], 0.9, 0.9401)); }
  const c = [0, 0, 0]; for (let i = 0; i < 60000; i++) c[G.raceWinner(r, [0.5, 0.3, 0.2])]++; near(c[0] / 60000, 0.49, 0.51);
});
test('Min et Zo', () => {
  for (const m of [1, 3, 5, 10]) near(G.minesProb(2, m) * G.minesMult(2, m), 0.9699, 0.9701);
  for (const k of ['under7', 'exactly7', 'over7'] as const) { let w = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) w += G.diceMult(k, a + b); near(w / 36, 0.949, 0.96, k); }
});
