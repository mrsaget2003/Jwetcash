import test from 'node:test'; import assert from 'node:assert/strict';
import { emptySlip, toggle, potential, totalStake, legsToBonus, bonusRate, type Slip } from './betslip.ts';
const p = (id: string, odd: number, outcome = '1') => ({ matchId: id, market: '1X2', outcome, odd });
test('ajoute, remplace, retire', () => {
  let r = toggle(emptySlip, p('a', 2)); assert.equal(r.effect, 'added');
  r = toggle(r.slip, p('a', 3, 'X')); assert.equal(r.effect, 'replaced'); assert.equal(r.slip.picks[0].odd, 3);
  r = toggle(r.slip, p('a', 3, 'X')); assert.equal(r.effect, 'removed'); assert.equal(r.slip.picks.length, 0);
});
test('multiple et simple', () => {
  const s: Slip = { picks: [p('a', 2.1), p('b', 1.98)], mode: 'multi', stake: 5000 };
  assert.equal(potential(s), 20790); assert.equal(totalStake(s), 5000);
  const u: Slip = { ...s, mode: 'single' }; assert.equal(totalStake(u), 10000); assert.equal(potential(u), 20400);
});
test('bonus à 5 lignes au-dessus de 1,20', () => {
  const picks = [1.5, 1.5, 1.5, 1.5, 1.2].map((o, i) => p('m' + i, o));
  const s: Slip = { picks, mode: 'multi', stake: 10000 };
  assert.equal(legsToBonus(s), 1); assert.equal(bonusRate(s), 0);
  assert.equal(bonusRate({ ...s, picks: picks.map((x) => ({ ...x, odd: 1.5 })) }), 0.03);
});
test('panier vide', () => { assert.equal(potential(emptySlip), 0); assert.equal(totalStake(emptySlip), 0); });
