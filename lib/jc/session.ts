/* ==========================================================================
   JwètCash — Session, balans bonis, règles des formulaires du compte
   La session vit dans localStorage ; en production : jeton serveur.
   Chaque fonction renvoie un message d'erreur, ou '' si l'action est acceptée
   et appliquée (règles à reprendre côté serveur).
   ========================================================================== */
import { LIMITS, emit, parse, round2, store } from './core';
import { HT_PHONE } from './engine';
import { LEDGER, WALLET as W } from './wallet';

const SESSION_KEY = 'jc_session';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BONUS_RATE = 0.10, BONUS_CAP = 2500;   // bonis premye depo jounen an

export const isAuth = () => !!store.get<unknown>(SESSION_KEY, null);
export function setSession(v: { id: string; ts: number; fresh?: boolean } | null) {
  store.setRaw(SESSION_KEY, v ? JSON.stringify(v) : null);
  emit('session', v);
}
export const bonusBal = () => +(store.raw('jc_bonus') || 0) || 0;

const day = () => new Date().toISOString().slice(0, 10);
const daily = (k: string) => { const o = store.get<{ d?: string; s?: number }>(k, {}); return o && o.d === day() ? +(o.s || 0) || 0 : 0; };
const addDaily = (k: string, v: number) => store.set(k, { d: day(), s: daily(k) + v });
export const userLimits = () => store.get<{ dep?: number; loss?: number; time?: string; pendingDep?: number; at?: number }>('jc_limits', {}) || {};

export function login(u: string, p: string): string {
  u = u.trim();
  if (!HT_PHONE.test(u) && !EMAIL.test(u)) return 'Antre yon nimewo ayisyen (+509 XXXX XXXX) oswa yon imèl valid.';
  if (p.length < 8) return 'Modpas la gen omwen 8 karaktè.';
  setSession({ id: u, ts: Date.now() }); return '';
}
export function register(phone: string, p: string): string {
  phone = phone.trim();
  if (!HT_PHONE.test(phone)) return 'Nimewo telefòn ayisyen pa valid (+509 XXXX XXXX).';
  if (p.length < 8) return 'Modpas la dwe gen 8 karaktè minimòm.';
  setSession({ id: phone, ts: Date.now(), fresh: true }); return '';
}

/** Dépôt : limites, bonus du premier dépôt du jour (si accepté). Renvoie l'erreur et le bonus crédité. */
export function deposit(raw: string, method: string, optIn: boolean): { err: string; bonus: number } {
  const a = parse(raw), lim = +(userLimits().dep || 0) || 0;
  if (a < LIMITS.DEP_MIN) return { err: `Depo minimòm : ${W.fmt(LIMITS.DEP_MIN)}.`, bonus: 0 };
  if (a > LIMITS.DEP_MAX) return { err: `Depo maksimòm : ${W.fmt(LIMITS.DEP_MAX)}.`, bonus: 0 };
  if (lim && daily('jc_dep') + a > lim) return { err: `Limit depo ou a se ${W.fmt(lim)} pa jou (deja ${W.fmt(daily('jc_dep'))}).`, bonus: 0 };
  const first = daily('jc_dep') === 0;
  addDaily('jc_dep', a); W.credit(a, { type: 'deposit', note: method || 'MonCash' });
  let bonus = 0;
  if (first && optIn) {
    bonus = round2(Math.min(a * BONUS_RATE, BONUS_CAP));
    store.setRaw('jc_bonus', String(round2(bonusBal() + bonus)));
    LEDGER.add('bonus', bonus, '', 'Balans bonis');
    emit('wallet');
  }
  return { err: '', bonus };
}

/** Limites de jeu responsable : baisser est immédiat, monter prend effet dans 24 h. */
export function saveLimits(depRaw: string, lossRaw: string, time: string): string {
  const d = parse(depRaw), p = parse(lossRaw);
  if (depRaw.trim() && d < 100) return 'Limit depo a dwe omwen 100 G.';
  if (lossRaw.trim() && p < 100) return 'Limit pèt la dwe omwen 100 G.';
  const cur = userLimits();
  const next: Record<string, unknown> = { dep: d || 0, loss: p || 0, time };
  if (cur.dep && (next.dep as number) > cur.dep) { next.pendingDep = next.dep; next.dep = cur.dep; next.at = Date.now() + 864e5; }
  store.set('jc_limits', next);
  return '';
}

export { LIMITS };
