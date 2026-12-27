import test from 'node:test'; import assert from 'node:assert/strict';
import { value, potential, cashOut, edit, autoDue, autoValid, fairProb, status, type Leg, type Ticket } from './cashout.ts';
const leg = (id: string, odd: number, prob: number, result: Leg['result'] = 'open'): Leg => ({ matchId: id, odd, prob, result });
const T = (legs: Leg[], stake = 5000): Ticket => ({ stake, legs, bonus: 0, remaining: 1, paid: 0 });
test('valeur : jamais au-dessus de la mise au départ, égale au gain à la fin', () => {
  const odds = [2.1, 3.05, 3.4], p = fairProb(odds, 0), t = T([leg('a', 2.1, p)]);
  assert.ok(value(t) < 5000); assert.equal(potential(t), 10500);
  assert.equal(value(T([leg('a', 2.1, p, 'won')])), 10500); assert.equal(value(T([leg('a', 2.1, p, 'lost')])), 0);
});
test('partiel puis gagné : total cohérent', () => {
  const t = T([leg('a', 2, 0.5)], 10000), r = cashOut(t, 0.5, value(t)); assert.ok(r.ok); if (!r.ok) return;
  assert.equal(r.amount, 4750); assert.equal(potential(r.ticket), 10000); assert.equal(r.ticket.paid, 4750);
});
test('refus si la valeur a chuté, si fermé, si pourcentage invalide', () => {
  const t = T([leg('a', 2, 0.3)]); const r = cashOut(t, 1, 5000); assert.ok(!r.ok && r.reason === 'value_changed');
  const l = cashOut(T([leg('a', 2, 0.5, 'lost')]), 1, 0); assert.ok(!l.ok && l.reason === 'closed');
  const z = cashOut(t, 0, value(t)); assert.ok(!z.ok && z.reason === 'bad_pct');
  const a = cashOut(t, 1, value(t)); assert.ok(a.ok); if (a.ok) { const b = cashOut(a.ticket, 1, 0); assert.ok(!b.ok); }
});
test('automatique', () => {
  const t = T([leg('a', 2, 0.5)]); assert.ok(autoValid(t, 8000)); assert.ok(!autoValid(t, 100)); assert.ok(!autoValid(t, 10000));
  assert.ok(!autoDue({ ...t, auto: { at: 8000, pct: 1 } })); assert.ok(autoDue({ ...T([leg('a', 2, 0.9)]), auto: { at: 8000, pct: 1 } }));
});
test('modifier : nouvelle mise = valeur, sélections gagnées absorbées, doublon refusé', () => {
  const t = T([leg('a', 2, 1, 'won'), leg('b', 2, 0.5), leg('c', 2, 0.4)]), e = edit(t, ['c'], [leg('d', 1.8, 0.52)])!;
  assert.equal(e.stake, value(t)); assert.deepEqual(e.legs.map((l) => l.matchId), ['b', 'd']); assert.equal(status(e), 'open'); assert.ok(value(e) <= e.stake);
  assert.equal(edit(t, [], [leg('b', 1.8, 0.5)]), null); assert.equal(edit(t, ['b', 'c'], []), null);
});
