// Cash-out : valeur, encaissement partiel, automatique, modification. Montants en centimes de HTG (entiers).
// À exécuter côté serveur, avec des probabilités issues des cotes en direct.
export type Leg = { matchId: string; odd: number; prob: number; result: 'open' | 'won' | 'lost' };
export type Ticket = { stake: number; legs: Leg[]; bonus: number; remaining: number; paid: number; auto?: { at: number; pct: number } | null };
export const MARGIN = 0.95;
const EPS = 1e-6;

/** Probabilité sans marge à partir des cotes en direct d'un marché. */
export function fairProb(odds: number[], i: number) { return 1 / odds[i] / odds.reduce((s, o) => s + 1 / o, 0); }
const p = (l: Leg) => (l.result === 'won' ? 1 : l.result === 'lost' ? 0 : l.prob);
export const totalOdd = (t: Ticket) => t.legs.reduce((o, l) => o * l.odd, 1);
/** Gain si tout passe, pour la part encore en jeu. */
export const potential = (t: Ticket) => Math.floor(t.stake * totalOdd(t) * (1 + t.bonus) * t.remaining + EPS);
/** Valeur du ticket maintenant. Pas de marge quand tout est déjà gagné. */
export function value(t: Ticket) {
  const chance = t.legs.reduce((x, l) => x * p(l), 1);
  return Math.floor(t.stake * totalOdd(t) * (1 + t.bonus) * t.remaining * chance * (t.legs.every((l) => l.result === 'won') ? 1 : MARGIN) + EPS);
}
export const status = (t: Ticket) => (t.legs.some((l) => l.result === 'lost') ? 'lost' : t.legs.every((l) => l.result === 'won') ? 'won' : 'open');

/** seen : valeur affichée au joueur. On refuse si elle a baissé au-delà de la tolérance, on paie la meilleure sinon. */
export function cashOut(t: Ticket, pct: number, seen: number, tolerance = 0.02): { ok: true; amount: number; ticket: Ticket } | { ok: false; reason: 'closed' | 'value_changed' | 'bad_pct'; value: number } {
  const v = value(t);
  if (!(pct > 0 && pct <= 1)) return { ok: false, reason: 'bad_pct', value: v };
  if (status(t) !== 'open' || t.remaining <= 0) return { ok: false, reason: 'closed', value: v };
  if (v < seen * (1 - tolerance)) return { ok: false, reason: 'value_changed', value: v };
  const amount = Math.floor(v * pct + EPS);
  return { ok: true, amount, ticket: { ...t, remaining: pct === 1 ? 0 : t.remaining * (1 - pct), paid: t.paid + amount, auto: null } };
}
export const autoDue = (t: Ticket) => !!t.auto && status(t) === 'open' && value(t) >= t.auto.at;
/** Un seuil utile est au-dessus de la valeur actuelle et sous le gain maximal. */
export const autoValid = (t: Ticket, at: number) => at > value(t) && at < potential(t);

/** Modifier : la nouvelle mise est la valeur du moment. Les sélections déjà gagnées y sont comprises. */
export function edit(t: Ticket, removeIds: string[], add: Leg[]): Ticket | null {
  if (status(t) !== 'open' || t.remaining <= 0) return null;
  const kept = t.legs.filter((l) => l.result === 'open' && !removeIds.includes(l.matchId)).map((l) => ({ ...l, odd: Math.max(1.01, MARGIN / l.prob) }));
  const ids = new Set(kept.map((l) => l.matchId));
  if (add.some((l) => ids.has(l.matchId) || l.result !== 'open') || new Set(add.map((l) => l.matchId)).size !== add.length) return null;
  const legs = [...kept, ...add], stake = value(t);
  return legs.length && stake > 0 ? { stake, legs, bonus: 0, remaining: 1, paid: t.paid, auto: null } : null;
}
