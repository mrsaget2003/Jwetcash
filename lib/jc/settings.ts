/* ==========================================================================
   JwètCash — Réglages pilotés par le tableau de bord admin
   Montants (dépôt, retrait, coupon, jeux), moyens de paiement, frais, échelle
   du bonus multiple et support. L'interface lit toujours ces valeurs au moment
   de l'affichage : un changement côté admin se voit sans recharger la page.

   Aujourd'hui : défauts validés + surcharge locale (`jc_settings`).
   Demain : la même forme est servie par Supabase / Convex (table `settings`,
   écriture réservée au rôle admin) et appliquée par applySettings().
   ========================================================================== */
import { DEFAULT_LIMITS, LIMITS, emit, store } from './core';
import type { Limits } from './core';

export type PayId = 'moncash' | 'natcash';
/** Catalogue des moyens de paiement connus ; l'admin choisit ceux qui sont actifs. */
export const PAY_CATALOG: Record<PayId, { name: string; logo: string }> = {
  moncash: { name: 'MonCash', logo: '/images/payment-method/web/moncash.webp' },
  natcash: { name: 'NatCash', logo: '/images/payment-method/web/natcash.webp' }
};

export interface Settings {
  deposit: { methods: PayId[]; feePct: number; auto: boolean };
  withdraw: { methods: PayId[] };
  support: { hours: string; ai: boolean };
}

const DEFAULTS: Settings = {
  deposit: { methods: ['moncash', 'natcash'], feePct: 0, auto: true },   // crédit automatique via l'API du prestataire
  withdraw: { methods: ['moncash', 'natcash'] },
  support: { hours: '24/7', ai: true }
};

export const SETTINGS: Settings = structuredClone(DEFAULTS);

/** Champs de LIMITS que l'admin peut modifier (le reste est une règle du moteur). */
const EDITABLE = ['SPORT_MIN', 'SPORT_MAX', 'DEP_MIN', 'DEP_MAX', 'WD_MIN', 'WD_DAY_MAX',
                  'GAME_MIN', 'GAME_MAX', 'MAX_WIN', 'MIN_ODD', 'TURNOVER'] as const;
type Editable = typeof EDITABLE[number];
export type SettingsPatch = Partial<Pick<Limits, Editable | 'BONUS_LADDER'>> & {
  deposit?: Partial<Settings['deposit']>; withdraw?: Partial<Settings['withdraw']>; support?: Partial<Settings['support']>;
};

const pos = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0;
const pays = (a: unknown): PayId[] | null =>
  Array.isArray(a) && a.length && a.every(x => x in PAY_CATALOG) ? [...new Set(a as PayId[])] : null;

/** Applique une surcharge. Renvoie la liste des erreurs (vide si tout est accepté) ;
    une valeur refusée garde la valeur en vigueur. */
export function applySettings(p: SettingsPatch, persist = true): string[] {
  const err: string[] = [];
  const next: Limits = { ...LIMITS };
  for (const key of EDITABLE) {
    if (p[key] === undefined) continue;
    if (pos(p[key])) next[key] = p[key] as number; else err.push(key);
  }
  if (p.BONUS_LADDER !== undefined) {
    const l = p.BONUS_LADDER;
    const ok = Array.isArray(l) && l.every((x, i) => pos(x.n) && x.p >= 0 && x.p <= 100 && (i === 0 || x.n > l[i - 1].n));
    if (ok) next.BONUS_LADDER = l.map(x => ({ n: x.n, p: x.p })); else err.push('BONUS_LADDER');
  }
  for (const [a, b] of [['SPORT_MIN', 'SPORT_MAX'], ['DEP_MIN', 'DEP_MAX'], ['WD_MIN', 'WD_DAY_MAX'], ['GAME_MIN', 'GAME_MAX']] as const)
    if (next[a] > next[b]) { err.push(a + '>' + b); next[a] = LIMITS[a]; next[b] = LIMITS[b]; }
  Object.assign(LIMITS, next);

  if (p.deposit) {
    const m = p.deposit.methods === undefined ? SETTINGS.deposit.methods : pays(p.deposit.methods);
    if (!m) err.push('deposit.methods'); else SETTINGS.deposit.methods = m;
    const f = p.deposit.feePct;
    if (f !== undefined) { if (typeof f === 'number' && f >= 0 && f <= 20) SETTINGS.deposit.feePct = f; else err.push('deposit.feePct'); }
    if (typeof p.deposit.auto === 'boolean') SETTINGS.deposit.auto = p.deposit.auto;
  }
  if (p.withdraw?.methods !== undefined) {
    const m = pays(p.withdraw.methods);
    if (!m) err.push('withdraw.methods'); else SETTINGS.withdraw.methods = m;
  }
  if (p.support) {
    if (typeof p.support.hours === 'string' && p.support.hours.trim()) SETTINGS.support.hours = p.support.hours.trim().slice(0, 40);
    if (typeof p.support.ai === 'boolean') SETTINGS.support.ai = p.support.ai;
  }
  if (persist) store.set('jc_settings', { ...store.get<SettingsPatch>('jc_settings', {}), ...p });
  emit('settings');
  return err;
}

/** Au démarrage : défauts, puis surcharge enregistrée. */
export function loadSettings() {
  const saved = store.get<SettingsPatch | null>('jc_settings', null);
  if (saved && typeof saved === 'object') applySettings(saved, false);
}

/** Retour aux valeurs validées. */
export function resetSettings() {
  Object.assign(LIMITS, DEFAULT_LIMITS);
  Object.assign(SETTINGS, structuredClone(DEFAULTS));
  store.set('jc_settings', {});
  emit('settings');
}

/** Moyens actifs, dans l'ordre choisi par l'admin. */
export const depositMethods = () => SETTINGS.deposit.methods.map(id => ({ id, ...PAY_CATALOG[id] }));
export const withdrawMethods = () => SETTINGS.withdraw.methods.map(id => ({ id, ...PAY_CATALOG[id] }));
