// Panier de paris : logique pure, sans UI. Montants en centimes de HTG (entiers).
export type Pick = { matchId: string; market: string; outcome: string; odd: number };
export type Mode = 'single' | 'multi';
export type Slip = { picks: Pick[]; mode: Mode; stake: number };

export const BONUS = { minLegs: 5, minOdd: 1.2, rate: 0.03 };
export const emptySlip: Slip = { picks: [], mode: 'multi', stake: 5000 };

/** Une seule sélection par match : la nouvelle remplace l'ancienne, la même la retire. */
export function toggle(slip: Slip, p: Pick): { slip: Slip; effect: 'added' | 'removed' | 'replaced' } {
  const i = slip.picks.findIndex((x) => x.matchId === p.matchId);
  if (i < 0) return { slip: { ...slip, picks: [...slip.picks, p] }, effect: 'added' };
  const cur = slip.picks[i];
  if (cur.market === p.market && cur.outcome === p.outcome)
    return { slip: { ...slip, picks: slip.picks.filter((_, j) => j !== i) }, effect: 'removed' };
  return { slip: { ...slip, picks: slip.picks.map((x, j) => (j === i ? p : x)) }, effect: 'replaced' };
}
export const eligible = (s: Slip) => s.picks.filter((p) => p.odd > BONUS.minOdd).length;
export const legsToBonus = (s: Slip) => Math.max(0, BONUS.minLegs - eligible(s));
export const bonusRate = (s: Slip) => (s.mode === 'multi' && legsToBonus(s) === 0 ? BONUS.rate : 0);
export const totalOdd = (s: Slip) => s.picks.reduce((o, p) => o * p.odd, 1);
export const totalStake = (s: Slip) => (s.mode === 'multi' ? (s.picks.length ? s.stake : 0) : s.stake * s.picks.length);
export function potential(s: Slip): number {
  if (!s.picks.length) return 0;
  // 1e-6 : absorbe l'erreur de virgule flottante (50 × 2,10) avant l'arrondi vers le bas
  return Math.floor((s.mode === 'multi' ? s.stake * totalOdd(s) * (1 + bonusRate(s)) : s.picks.reduce((g, p) => g + s.stake * p.odd, 0)) + 1e-6);
}
