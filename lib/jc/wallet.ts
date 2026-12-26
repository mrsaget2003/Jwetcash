/* ==========================================================================
   JwètCash — Portefeuille, journal des mouvements, paris + betcodes
   - WALLET : solde partagé (paris sportifs + jeux rapides)
   - LEDGER : journal (depo, retrè, mize, gany, kachout…)
   - BETS   : paris enregistrés + betcodes partageables
   ========================================================================== */
import { LIMITS, RNG, emit, fmtG, round2, store } from './core';

export type TxType = 'deposit' | 'bonus' | 'withdraw' | 'withdraw-cancel' | 'stake' | 'win' | 'refund'
  | 'cashout' | 'game-stake' | 'game-win' | 'game-refund';
export interface Tx { id: string; ts: number; type: TxType; amount: number; bal: number; ref: string; note: string }
export interface Meta { type?: TxType; ref?: string; note?: string }

export interface Leg {
  key: string; matchId?: string; league: string; match: string; pick: string; market: string; odd: number; time: string;
  mid?: string; sport?: string; live?: boolean; kick?: number; home?: string; away?: string;
  at?: { g: number; p: number } | null; res?: 'won' | 'lost' | 'void'; score?: string;
}
export interface Bet {
  id: string; ts: number; status: 'open' | 'won' | 'lost' | 'void' | 'cashout'; kind: 'sport';
  mode: 'single' | 'multi' | 'system'; system: string; items: Leg[]; unit: number; stake: number; lines: number;
  odds: number; bonus: number; win: number; capped: boolean; payout?: number; paidBonus?: number; settledAt?: number;
}

/* ---------- Journal des mouvements ----------
   Chaque débit / crédit passé avec un `meta` laisse une ligne : type, montant signé,
   solde après, référence (pari, retrait, manche). En production : table serveur. */
export const TX_TYPES: Record<TxType, string> = {
  deposit: 'Depo', bonus: 'Bonis', withdraw: 'Retrè', 'withdraw-cancel': 'Retrè anile',
  stake: 'Mize paryaj', win: 'Gany paryaj', refund: 'Ranbousman', cashout: 'Kachout',
  'game-stake': 'Mize jwèt', 'game-win': 'Gany jwèt', 'game-refund': 'Jwèt ranbouse'
};

export const LEDGER = {
  TYPES: TX_TYPES,
  all(): Tx[] { const a = store.get<Tx[]>('jc_ledger', []); return Array.isArray(a) ? a : []; },
  add(type: TxType, amount: number, ref?: string, note?: string): Tx {
    const rec: Tx = { id: 'TX-' + RNG.code(8), ts: Date.now(), type, amount: round2(amount),
                      bal: WALLET.get(), ref: ref || '', note: note || '' };
    const a = LEDGER.all(); a.unshift(rec); store.set('jc_ledger', a.slice(0, 400));
    // Woulman : un dépôt doit être misé avant d'être retiré ; chaque mise le réduit.
    if (type === 'deposit') store.set('jc_turnover', round2(WALLET.turnover() + amount * LIMITS.TURNOVER));
    if (type === 'stake' || type === 'game-stake') store.set('jc_turnover', Math.max(0, round2(WALLET.turnover() + amount)));
    return rec;
  }
};

export const WALLET = {
  get(): number {
    const v = parseFloat(String(store.get<unknown>('jc_demo_bal', LIMITS.START_BAL)));
    return Number.isFinite(v) && v >= 0 ? round2(v) : LIMITS.START_BAL;
  },
  set(v: number): number {
    const n = Number.isFinite(v) ? Math.max(0, round2(v)) : LIMITS.START_BAL;
    store.set('jc_demo_bal', n);
    emit('wallet', n);
    return n;
  },
  /** Débite si possible ; renvoie true/false. `meta` = { type, ref, note } pour le journal. */
  debit(v: number, meta?: Meta): boolean {
    v = round2(v);
    if (!(v > 0) || v > WALLET.get()) return false;
    WALLET.set(WALLET.get() - v);
    if (meta) LEDGER.add(meta.type || 'stake', -v, meta.ref, meta.note);
    return true;
  },
  credit(v: number, meta?: Meta): number {
    v = round2(v);
    if (!(v > 0)) return 0;
    WALLET.set(WALLET.get() + v);
    if (meta) LEDGER.add(meta.type || 'win', v, meta.ref, meta.note);
    return v;
  },
  /** Montant encore à miser avant qu'un retrait soit possible. */
  turnover(): number { const t = parseFloat(String(store.get<unknown>('jc_turnover', 0))); return Number.isFinite(t) && t > 0 ? round2(t) : 0; },
  fmt: fmtG
};

export const BETS = {
  all(): Bet[] { const a = store.get<Bet[]>('jc_bets', []); return Array.isArray(a) ? a : []; },
  add(b: Omit<Bet, 'ts' | 'status'> & Partial<Pick<Bet, 'ts' | 'status'>>): Bet {
    const rec = Object.assign({ id: 'JWC-' + RNG.code(6), ts: Date.now(), status: 'open' }, b) as Bet;
    const a = BETS.all(); a.unshift(rec); store.set('jc_bets', a.slice(0, 80));
    emit('bets', null);
    return rec;
  },
  /** Remplace la liste (après règlement ou cash-out). */
  save(list: Bet[]) { store.set('jc_bets', list.slice(0, 80)); },
  /** Enregistre une liste de sélections sous un code partageable. */
  saveCode(items: Leg[]): string {
    const codes = store.get<Record<string, Leg[]>>('jc_codes', {}) || {};
    const id = 'JWC-' + RNG.code(6);
    codes[id] = items.map(i => ({ key: i.key, matchId: i.matchId, league: i.league, match: i.match,
                                  pick: i.pick, market: i.market, odd: i.odd, time: i.time }));
    const keys = Object.keys(codes); if (keys.length > 40) delete codes[keys[0]];
    store.set('jc_codes', codes);
    return id;
  },
  loadCode(id: string): Leg[] | null {
    const codes = store.get<Record<string, Leg[]>>('jc_codes', {}) || {};
    return codes[String(id || '').trim().toUpperCase()] || null;
  }
};
