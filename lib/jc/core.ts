/* ==========================================================================
   JwètCash — Noyau : règles, arrondis, aléatoire, stockage, bus d'évènements
   Aucun accès à `window` au chargement du module : tout est appelé côté
   navigateur, après le démarrage (lib/jc/boot.ts).

   IMPORTANT : tout ceci tourne dans le navigateur, donc reste modifiable par
   l'utilisateur. En production, solde, tirages, cotes et validation des paris
   doivent être calculés côté serveur (Supabase / Convex) — ces modules
   définissent l'interface que le backend devra reprendre.
   ========================================================================== */

export interface Limits {
  START_BAL: number; SPORT_MIN: number; SPORT_MAX: number; DEP_MIN: number; DEP_MAX: number;
  GAME_MIN: number; GAME_MAX: number; MAX_WIN: number; MIN_ODD: number;
  BONUS_LADDER: readonly { n: number; p: number }[];
  CASHOUT_MARGIN: number; WD_MIN: number; WD_DAY_MAX: number; WD_PENDING_MAX: number; TURNOVER: number;
}

/** Valeurs par défaut (validées déc. 2026). Le tableau de bord admin les remplace
    via applySettings() (lib/jc/settings.ts) : ne jamais lire DEFAULT_LIMITS dans l'interface. */
export const DEFAULT_LIMITS: Readonly<Limits> = Object.freeze({
  START_BAL: 5000,       // solde initial
  SPORT_MIN: 10,         // mise minimale coupon
  SPORT_MAX: 25000,      // mise maximale par coupon, total
  DEP_MIN: 25,           // dépôt minimal (sans frais)
  DEP_MAX: 50000,        // dépôt maximal par opération
  GAME_MIN: 25,          // mise minimale jeux rapides
  GAME_MAX: 10000,       // mise maximale jeux rapides
  MAX_WIN: 2500000,      // gain maximal payé par pari
  MIN_ODD: 1.3,          // cote minimale pour le bonus multiple
  BONUS_LADDER: Object.freeze([{ n: 2, p: 5 }, { n: 3, p: 7 }, { n: 4, p: 10 },
                               { n: 6, p: 12 }, { n: 8, p: 15 }, { n: 10, p: 20 }]),
  CASHOUT_MARGIN: 0.95,  // la valeur de cash-out garde 5 % de marge
  WD_MIN: 25,            // retrait minimal
  WD_DAY_MAX: 50000,     // retraits cumulés par jour
  WD_PENDING_MAX: 3,     // demandes en attente simultanées
  TURNOVER: 1            // un dépôt doit être misé 1× avant d'être retiré (anti-blanchiment)
});

/** Valeurs en vigueur, lues au moment de l'appel (jamais copiées au chargement d'un module). */
export const LIMITS: Limits = { ...DEFAULT_LIMITS };

export const round2 = (n: unknown) => Math.round((Number(n) || 0) * 100) / 100;
export const parse = (v: unknown) => {
  const n = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

/* ---------- Formats ---------- */
/** Montant en gourdes : « 1 234,5 G ». */
export const fmtG = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(round2(n)) + ' G';
/** Nombre sans unité (coupon). */
export const fmtN = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(round2(n));
/** Montant à deux décimales fixes (compte). */
export const money2 = (n: number) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' G';
export const dateShort = (ts: number) => new Date(ts).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

/* ---------- Aléatoire cryptographique ---------- */
const cryptoObj = () => (typeof globalThis !== 'undefined' ? globalThis.crypto : undefined);
export const RNG = {
  /** Flottant uniforme dans [0, 1) — 53 bits d'entropie. */
  float(): number {
    const C = cryptoObj();
    if (!C || !C.getRandomValues) return Math.random();
    const a = new Uint32Array(2); C.getRandomValues(a);
    return (a[0] * 2097152 + (a[1] >>> 11)) / 9007199254740992;
  },
  /** Entier uniforme dans [0, n). */
  int(n: number) { return Math.floor(RNG.float() * n); },
  code(len = 6) {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = ''; for (let i = 0; i < len; i++) s += A[RNG.int(A.length)]; return s;
  }
};

/* ---------- Stockage local ---------- */
export const store = {
  get<T>(k: string, d: T): T {
    try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; }
  },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage plein ou bloqué */ } },
  raw(k: string): string | null { try { return localStorage.getItem(k); } catch { return null; } },
  setRaw(k: string, v: string | null) {
    try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* idem */ }
  }
};

/* ---------- Bus d'évènements ----------
   Remplace les CustomEvent du document : `live`, `bets`, `settled`, `settings`, `wd`,
   `wallet`, `slip`, `session`, `lang`. Chaque émission incrémente une version :
   les composants abonnés (useJC) se redessinent. */
type Handler = (detail: any) => void;
const handlers = new Map<string, Set<Handler>>();
const subs = new Set<() => void>();
let version = 0;

export function emit(name: string, detail?: unknown) {
  version++;
  handlers.get(name)?.forEach(h => { try { h(detail); } catch (e) { console.error('[JwètCash]', name, e); } });
  subs.forEach(f => f());
}
export function on(name: string, h: Handler) {
  if (!handlers.has(name)) handlers.set(name, new Set());
  handlers.get(name)!.add(h);
  return () => { handlers.get(name)?.delete(h); };
}
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const getVersion = () => version;
/** Force un nouveau rendu sans évènement métier (changement de stockage dans un autre onglet…). */
export const bump = () => emit('bump');

export const hash32 = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
export const dayKey = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Chemin d'une image de public/images (ex. « banner/bonis-premye-depo.webp »). */
export const jcImg = (p: string) => '/images/' + p;
