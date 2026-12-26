/* ==========================================================================
   JwètCash — Moteur du coupon de paris
   Gère : sélections, modes (Senp / Miltip / Sistèm), mise, cote totale,
          bonus accumulateur, revalidation des cotes, limites, solde,
          enregistrement du pari. État persisté dans localStorage ("jc_slip").

   Règles :
   - Senp    : une mise par sélection   → mise totale = mise × n
   - Miltip  : une seule mise           → gain = mise × Π cotes × (1 + bonus)
   - Sistèm  : toutes les combinaisons de (n-1) parmi n (n ≥ 3), mise par
               combinaison → mise totale = mise × n ; gain affiché = maximum
   ========================================================================== */
import { LIMITS as LIM, RNG, emit, fmtN, parse, round2, store } from './core';
import { combos, legMeta } from './engine';
import { k } from './i18n';
import { BETS, WALLET as W } from './wallet';
import type { Bet, Leg } from './wallet';

export type Mode = 'single' | 'multi' | 'system';
export type SlipView = 'slip' | 'open' | 'hist';
export interface Sel { key: string; matchId: string; league: string; match: string; pick: string; market: string; odd: number; time: string }
interface State { items: Sel[]; mode: Mode; stake: string; acceptChanges: boolean; quickBet: boolean }
export type PlaceResult = { ok: true; bet: Bet; repriced: number } | { ok: false; title: string; msg: string };

const KEY = 'jc_slip';
const MODES: Mode[] = ['single', 'multi', 'system'];
/* Lus à chaque appel : l'admin peut les changer pendant la session (lib/jc/settings.ts). */
export const ladder = () => LIM.BONUS_LADDER;
export const minOdd = () => LIM.MIN_ODD;
export const minStake = () => LIM.SPORT_MIN;
export const maxStake = () => LIM.SPORT_MAX;

export const state: State = { items: [], mode: 'multi', stake: '', acceptChanges: true, quickBet: false };
/** Onglet affiché (non persisté) et cash-out en attente de confirmation. */
let view: SlipView = 'slip';
let coAsk: { id: string; value: number } | null = null;
let loaded = false;

/* ---------- Persistance ---------- */
export function loadSlip() {
  if (loaded) return; loaded = true;
  const s = store.get<Partial<State> | null>(KEY, null);
  if (!s) return;
  if (Array.isArray(s.items)) {
    state.items = s.items.filter(i => i && i.key && Number.isFinite(+i.odd) && +i.odd > 1)
                         .map(i => Object.assign({}, i, { odd: +i.odd }));
  }
  if (s.mode && MODES.includes(s.mode)) state.mode = s.mode;
  state.stake = String(s.stake == null ? '' : s.stake).slice(0, 12);
  state.acceptChanges = s.acceptChanges !== false;
  state.quickBet = !!s.quickBet;
}
const save = () => store.set(KEY, state);
function commit() { save(); emit('slip', state); }

/* ---------- Calculs ---------- */
export const fmt = fmtN;
const prod = (list: { odd: number }[]) => list.reduce((p, i) => p * i.odd, 1);

/** Lignes de pari : chaque ligne = liste de sélections jouées ensemble. */
export function lines(): Sel[][] {
  const it = state.items;
  if (!it.length) return [];
  if (state.mode === 'single') return it.map(i => [i]);
  if (state.mode === 'system') return it.length >= 3 ? combos(it, it.length - 1) : [];
  return [it];
}
export function systemLabel() { const n = state.items.length; return n >= 3 ? `${n - 1}/${n}` : ''; }
export function totalOdds() {
  if (!state.items.length) return 0;
  if (state.mode === 'multi') return prod(state.items);
  // Senp / Sistèm : somme des cotes des lignes = gain max pour 1 G par ligne
  return lines().reduce((s, l) => s + prod(l), 0);
}
/** Sélections qui comptent pour le bonus multiple (cote ≥ minimum). */
export const eligibleCount = () => state.items.filter(i => i.odd >= minOdd()).length;
/** Prochain palier du bonus multiple, ou null si le maximum est atteint. */
export function nextRung() {
  const e = eligibleCount(), l = ladder().find(x => x.n > e);
  return l ? { missing: l.n - e, pct: l.p, need: l.n } : null;
}
export function bonusPct() {
  if (state.mode !== 'multi') return 0;
  const eligible = eligibleCount();
  let p = 0;
  ladder().forEach(l => { if (eligible >= l.n) p = l.p; });
  return p;
}
export const stakeNum = () => round2(parse(state.stake));
export const totalStake = () => round2(stakeNum() * lines().length);
export function potentialRaw() {
  const s = stakeNum(), ls = lines();
  if (!s || !ls.length) return 0;
  const base = ls.reduce((t, l) => t + s * prod(l), 0);
  return round2(base * (1 + bonusPct() / 100));
}
export const potential = () => Math.min(potentialRaw(), LIM.MAX_WIN);

/** Raison pour laquelle on ne peut pas parier (ou '' si OK). */
export function blocker() {
  const n = state.items.length, s = stakeNum(), tot = totalStake();
  if (!n) return k('Ajoute yon seleksyon');
  if (state.mode === 'system' && n < 3) return k('Sistèm bezwen 3 seleksyon');
  if (!s) return k('Antre mize ou');
  if (tot < minStake()) return k('Mize minimòm {n} G', { n: minStake() });
  if (tot > maxStake()) return k('Mize maksimòm {n} G', { n: fmt(maxStake()) });
  if (tot > W.get()) return k('Balans ensifizan');
  return '';
}

/* ---------- Mutations ---------- */
/** Ajoute ou retire une sélection (un seul choix par match). Renvoie true si elle est dans le coupon. */
export function toggle(sel: Sel): boolean {
  const odd = +sel.odd;
  if (!sel || !sel.key || !(odd > 1)) return false;
  const i = state.items.findIndex(x => x.key === sel.key);
  if (i > -1) state.items.splice(i, 1);
  else {
    const same = state.items.findIndex(x => x.matchId === sel.matchId);
    if (same > -1) state.items.splice(same, 1);
    state.items.push(Object.assign({}, sel, { odd }));
  }
  view = 'slip';
  commit();
  return state.items.some(x => x.key === sel.key);
}
export function remove(key: string) { state.items = state.items.filter(x => x.key !== key); commit(); }
export function clear() { state.items = []; state.stake = ''; commit(); }
export function setMode(m: string) { if (MODES.includes(m as Mode)) { state.mode = m as Mode; commit(); } }
export function setStake(v: string | number) { state.stake = String(v); commit(); }
export function setAccept(v: boolean) { state.acceptChanges = v; commit(); }
export function setQuick(v: boolean) { state.quickBet = v; commit(); }
export const has = (key: string) => state.items.some(x => x.key === key);
export const count = () => state.items.length;
export function load(items: (Sel | Leg)[]) {
  state.items = []; items.forEach(i => toggle(i as Sel)); view = 'slip'; commit();
}
export const currentView = () => view;
export function setView(v: SlipView) { view = v; coAsk = null; emit('slip', state); }
export const asking = () => coAsk;
export function setAsk(a: { id: string; value: number } | null) { coAsk = a; emit('slip', state); }

/* ---------- Placement ----------
   lookup(key) → cote actuelle (ou null si le marché n'est pas connu, 0 s'il est fermé).
   En production : remplacé par un appel serveur qui revalide tout. */
export function place(lookup?: (key: string) => number | null): PlaceResult {
  // 1. Revalidation des cotes
  const changed: [Sel, number][] = [], gone: Sel[] = [];
  state.items.forEach(i => {
    const cur = lookup ? lookup(i.key) : i.odd;
    if (cur == null) return;                    // marché inconnu : on garde la cote du coupon
    if (!(cur > 1)) { gone.push(i); return; }
    if (Math.abs(cur - i.odd) >= 0.005) changed.push([i, cur]);
  });
  if (gone.length) {
    state.items = state.items.filter(i => !gone.includes(i)); commit();
    return { ok: false, title: k('Mache fèmen'), msg: k('{n} seleksyon pa disponib ankò. Verifye koupon an.', { n: gone.length }) };
  }
  if (changed.length) {
    changed.forEach(([i, cur]) => { i.odd = cur; });
    commit();
    if (!state.acceptChanges) {
      return { ok: false, title: k('Kòt chanje'), msg: k('{n} kòt chanje. Verifye nouvo gany lan epi konfime ankò.', { n: changed.length }) };
    }
  }
  // 2. Règles
  const why = blocker();
  if (why) return { ok: false, title: k('Paryaj refize'), msg: why + '.' };
  // 3. Débit + enregistrement
  const stake = totalStake();
  const id = 'JWC-' + RNG.code(6);
  if (!W.debit(stake, { type: 'stake', ref: id })) return { ok: false, title: k('Balans ensifizan'), msg: k('Fè yon depo oswa diminye mize a.') };
  const bet = BETS.add({
    id, kind: 'sport', mode: state.mode, system: systemLabel(),
    items: state.items.map(i => Object.assign({ key: i.key, league: i.league, match: i.match, pick: i.pick,
                                   market: i.market, odd: i.odd, time: i.time }, legMeta(i.key))),
    unit: stakeNum(), stake, lines: lines().length,
    odds: round2(totalOdds()), bonus: bonusPct(), win: potential(), capped: potentialRaw() > LIM.MAX_WIN
  });
  state.items = []; state.stake = ''; commit();
  return { ok: true, bet, repriced: changed.length };
}

/** QuickBet : pari simple immédiat sur une sélection, sans toucher au coupon. */
export function quick(sel: Sel, lookup?: (key: string) => number | null): PlaceResult {
  const keep = { items: state.items, mode: state.mode, stake: state.stake };
  const unit = stakeNum() >= minStake() ? state.stake : String(minStake());
  state.items = [Object.assign({}, sel, { odd: +sel.odd })]; state.mode = 'single'; state.stake = unit;
  const r = place(lookup);
  state.items = keep.items.filter(i => i.key !== sel.key); state.mode = keep.mode; state.stake = keep.stake;
  commit();
  return r;
}
