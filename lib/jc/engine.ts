/* ==========================================================================
   JwètCash — Moteur métier : règlement des paris, cash-out, retraits,
   manches des jeux rapides (protocole fournisseur + équité vérifiable).

   Ce module définit l'interface que le backend (Supabase / Convex) devra
   reprendre côté serveur : ici il tourne dans le navigateur, donc il reste
   modifiable par l'utilisateur. Les délais (paiement d'un
   retrait) simulent le back-office et le prestataire de paiement.
   ========================================================================== */
import { LIMITS as LIM, RNG, dayKey, emit, hash32, round2, store } from './core';
import { PAY_CATALOG, withdrawMethods } from './settings';
import type { PayId } from './settings';
import * as SB from './sportsbook';
import type { Match } from './sportsbook';
import { BETS, WALLET as W } from './wallet';
import type { Bet, Leg } from './wallet';

/* =====================================================================
   1. RÉSULTATS
   Direct : score final relevé à la fin du match (ordre des buts, sets, points).
   Pré-match : résultat tiré d'une graine (match + jour du coup d'envoi) après
   la durée du match — en production, il vient du flux de résultats.
   ===================================================================== */
export interface Result {
  sport: string; score: number[]; goals: string; setw: string; tp: number; ptlog: string;
  co: number; ca: number; sh: number; ht: number[] | null; ts: number;
}
const RES_KEY = 'jc_results';
const DURATION: Record<string, number> = { football: 115 * 60e3, tt: 45 * 60e3 };
export const results = () => store.get<Record<string, Result>>(RES_KEY, {}) || {};
function saveResult(id: string, r: Result) {
  const all = results(); all[id] = r;
  const keys = Object.keys(all);
  if (keys.length > 400) keys.sort((a, b) => all[a].ts - all[b].ts).slice(0, keys.length - 400).forEach(k => delete all[k]);
  store.set(RES_KEY, all);
}
function fromLive(m: Match): Result {
  return { sport: m.sport, score: (m.score as number[]).slice(), goals: m.goals || '', setw: m.setw || '', tp: m.tp || 0,
           ptlog: m.ptlog || '', co: m.stats ? m.stats.co : 0, ca: m.stats ? m.stats.ca : 0,
           sh: m.stats ? m.stats.sh : 0, ht: null, ts: Date.now() };
}
function drainEnded() {
  let n = 0;
  while (SB.ENDED.length) { const m = SB.ENDED.shift()!; if (!results()[m.id]) { saveResult(m.id, fromLive(m)); n++; } }
  return n;
}
function simPre(m: Match, kick: number): Result {
  const r = SB.rng(hash32(m.id + '@' + dayKey(kick)));
  if (m.sport === 'football') {
    let h = 0, a = 0, goals = '', ht = [0, 0];
    for (let min = 1; min <= 90; min++) {
      if (r() < m.lam.h / 90) { h++; goals += 'h'; }
      if (r() < m.lam.a / 90) { a++; goals += 'a'; }
      if (min === 45) ht = [h, a];
    }
    return { sport: 'football', score: [h, a], ht, goals, setw: '', tp: 0, ptlog: '',
             co: 4 + Math.floor(r() * 9), ca: Math.floor(r() * 7), sh: 4 + Math.floor(r() * 10), ts: Date.now() };
  }
  let sa = 0, sb = 0, setw = '', tp = 0;
  while (sa < 3 && sb < 3) {
    const w = r() < m.q ? 'h' : 'a';
    const deuce = r() < .25, lose = deuce ? 10 + Math.floor(r() * 4) : 3 + Math.floor(r() * 7);
    tp += lose + (deuce ? lose + 2 : 11);
    if (w === 'h') sa++; else sb++;
    setw += w;
  }
  return { sport: 'tt', score: [sa, sb], ht: null, goals: '', setw, tp, ptlog: '', co: 0, ca: 0, sh: 0, ts: Date.now() };
}
/** Résultat d'une sélection, ou null si le match n'est pas fini. */
export function resultFor(leg: Leg): Result | null {
  const id = leg.mid || String(leg.key).split('|')[0];
  const all = results();
  if (leg.live || /-L\d/.test(id)) return all[id] || null;
  const m = SB.find(id); if (!m) return null;
  const kick = leg.kick || m.kick;
  const rid = id + '@' + dayKey(kick);
  if (all[rid]) return all[rid];
  if (Date.now() < kick + DURATION[m.sport]) return null;
  const r = simPre(m, kick); saveResult(rid, r); return r;
}

/* =====================================================================
   2. NOTATION D'UNE SÉLECTION : 'won' | 'lost' | 'void'
   ===================================================================== */
export function grade(leg: Leg, R: Result): 'won' | 'lost' | 'void' {
  const parts = String(leg.key).split('|'), market = parts[1], pick = parts[2];
  const names = String(leg.match || '').split(' – ');
  const H = leg.home || names[0], A = leg.away || names[1];
  const [h, a] = R.score;
  const num = (s: string) => parseFloat(String(s).replace(/^[^\d]*/, ''));
  const ou = (v: number) => (/^Plis/.test(pick) ? v > num(pick) : v < num(pick));
  const hcap = (x: number, y: number) => (pick === H + ' -1.5' ? x - y >= 2 : pick === A + ' +1.5' ? x - y < 2
                       : pick === H + ' +1.5' ? y - x < 2 : pick === A + ' -1.5' ? y - x >= 2 : null);
  const side = (c: string) => (pick === H ? c === 'h' : pick === A ? c === 'a' : null);
  let ok: boolean | null = null;
  switch (market) {
    case 'Rezilta match': ok = pick === '1' ? h > a : pick === 'X' ? h === a : a > h; break;
    case 'Doub chans': ok = pick === '1X' ? h >= a : pick === '12' ? h !== a : a >= h; break;
    case 'Toude ekip make': ok = (h > 0 && a > 0) === (pick === 'Wi'); break;
    case 'Total gòl': ok = ou(h + a); break;
    case 'Andikap (-1.5 / +1.5)': case 'Andikap set': ok = hcap(h, a); break;
    case 'Skò egzak': case 'Skò egzak an set': ok = pick === h + '-' + a; break;
    case 'Rezilta mi-tan':
      if (!R.ht) return 'void';
      ok = pick === '1' ? R.ht[0] > R.ht[1] : pick === 'X' ? R.ht[0] === R.ht[1] : R.ht[1] > R.ht[0]; break;
    case 'Premye ekip ki make': ok = R.goals ? side(R.goals[0]) : pick === 'Pa gen gòl'; break;
    case 'Pwochen gòl': {
      if (!leg.at) return 'void';
      const c = R.goals[leg.at.g];
      ok = c ? side(c) : pick === 'Pa gen'; break;
    }
    case 'Total kòne': ok = ou(R.co); break;
    case 'Total kat jòn': ok = ou(R.ca); break;
    case 'Tir kadre': ok = ou(R.sh); break;
    case 'Ganyan match': ok = pick === H ? h > a : a > h; break;
    case 'Total pwen': ok = ou(R.tp); break;
    case 'Total set': ok = ou(h + a); break;
    case 'Ganyan 1ye set': ok = R.setw ? side(R.setw[0]) : null; break;
    case 'Pwochen pwen': ok = leg.at && R.ptlog[leg.at.p] ? side(R.ptlog[leg.at.p]) : null; break;
    default: {
      const s = /^Ganyan set (\d)$/.exec(market);
      if (s) ok = R.setw[+s[1] - 1] ? side(R.setw[+s[1] - 1]) : null;
    }
  }
  return ok === null ? 'void' : ok ? 'won' : 'lost';
}

/** Données du match gardées avec la sélection au moment du pari. */
export function legMeta(key: string): Partial<Leg> {
  const m = SB.find(String(key).split('|')[0]); if (!m) return {};
  return { mid: m.id, sport: m.sport, live: !!m.live, kick: m.live ? 0 : m.kick, home: m.home, away: m.away,
           at: m.live ? { g: (m.goals || '').length, p: (m.ptlog || '').length } : null };
}

/* =====================================================================
   3. RÈGLEMENT
   Senp : chaque sélection est une ligne · Miltip : une ligne, perdue dès
   qu'une sélection perd · Sistèm (n-1)/n : toutes les combinaisons.
   Sélection annulée = cote 1. Bonus miltip recalculé sur les sélections gagnées.
   ===================================================================== */
export function combos<T>(arr: T[], k: number): T[][] {
  const out: T[][] = [];
  (function go(i: number, acc: T[]) {
    if (acc.length === k) { out.push(acc.slice()); return; }
    for (let j = i; j < arr.length; j++) { acc.push(arr[j]); go(j + 1, acc); acc.pop(); }
  })(0, []);
  return out;
}
export const linesOf = (b: Bet) => b.mode === 'single' ? b.items.map(l => [l])
                     : b.mode === 'system' ? combos(b.items, b.items.length - 1) : [b.items];
function bonusFor(b: Bet) {
  if (b.mode !== 'multi' || !b.bonus) return 0;
  const n = b.items.filter(l => l.res === 'won' && l.odd >= LIM.MIN_ODD).length;
  let p = 0; LIM.BONUS_LADDER.forEach(x => { if (n >= x.n) p = x.p; });
  return Math.min(p, b.bonus);
}
function tryBet(b: Bet): 'legs' | 'settled' | null {
  let touched = false;
  b.items.forEach(l => {
    if (l.res) return;
    const R = resultFor(l);
    if (R) { l.res = grade(l, R); l.score = R.score.join('-'); touched = true; }
  });
  const lines = linesOf(b);
  const lost = (line: Leg[]) => line.some(l => l.res === 'lost');
  const open = (line: Leg[]) => line.some(l => !l.res);
  const early = b.mode === 'multi' && lost(lines[0]);
  if (!early && lines.some(line => !lost(line) && open(line))) return touched ? 'legs' : null;
  // Toutes les lignes sont décidées
  let pay = lines.reduce((t, line) => lost(line) ? t
    : t + b.unit * line.reduce((p, l) => p * (l.res === 'won' ? l.odd : 1), 1), 0);
  const pct = bonusFor(b);
  pay = round2(Math.min(pay * (1 + pct / 100), LIM.MAX_WIN));
  const allVoid = b.items.every(l => l.res === 'void');
  b.status = allVoid ? 'void' : pay > 0 ? 'won' : 'lost';
  b.payout = pay; b.paidBonus = pct; b.settledAt = Date.now();
  if (pay > 0) W.credit(pay, { type: allVoid ? 'refund' : 'win', ref: b.id });
  return 'settled';
}
export function settleAll(): Bet[] {
  drainEnded();
  const list = BETS.all(); const settled: Bet[] = []; let dirty = false;
  list.forEach(b => {
    if (b.kind !== 'sport' || b.status !== 'open' || !Array.isArray(b.items)) return;
    const r = tryBet(b);
    if (r) dirty = true;
    if (r === 'settled') settled.push(b);
  });
  if (dirty) BETS.save(list);
  if (settled.length) emit('settled', settled);
  if (dirty) emit('bets', null);
  return settled;
}

/* =====================================================================
   4. CASH-OUT
   Valeur = mise × Π cotes jouées / Π cotes actuelles × 0,95.
   Sélection gagnée : cote actuelle 1 · perdue : plus de cash-out ·
   marché fermé ou suspendu : cash-out suspendu. Senp et Miltip seulement.
   ===================================================================== */
export type CoQuote = { ok: true; value: number } | { ok: false; why: 'closed' | 'system' | 'suspended' | 'lost' };
export function cashoutQuote(b: Bet | undefined): CoQuote {
  if (!b || b.kind !== 'sport' || b.status !== 'open') return { ok: false, why: 'closed' };
  if (b.mode === 'system') return { ok: false, why: 'system' };
  let total = 0;
  for (const line of linesOf(b)) {
    if (line.some(l => l.res === 'lost')) continue;
    let placed = 1, cur = 1, pending = false;
    for (const l of line) {
      if (l.res === 'void') continue;
      placed *= l.odd;
      if (l.res === 'won') continue;
      const q = SB.quote(l.key);
      if (!(q != null && q > 1)) return { ok: false, why: 'suspended' };
      cur *= q; pending = true;
    }
    total += b.unit * placed / cur * (pending ? LIM.CASHOUT_MARGIN : 1);
  }
  total = round2(Math.min(total, LIM.MAX_WIN));
  return total > 0 ? { ok: true, value: total } : { ok: false, why: 'lost' };
}
/** Encaisse un pari ouvert. `seen` = valeur affichée : si elle a baissé, on redemande. */
export function cashout(id: string, seen?: number):
  { ok: true; value: number; bet: Bet } | { ok: false; why: string; value?: number } {
  const list = BETS.all(), b = list.find(x => x.id === id);
  const q = cashoutQuote(b);
  if (!q.ok) return { ok: false, why: q.why };
  if (seen && q.value < seen - 0.005) return { ok: false, why: 'changed', value: q.value };
  b!.status = 'cashout'; b!.payout = q.value; b!.settledAt = Date.now();
  BETS.save(list);
  W.credit(q.value, { type: 'cashout', ref: b!.id });
  emit('bets', null);
  return { ok: true, value: q.value, bet: b! };
}

/* =====================================================================
   5. RETRAITS
   Fonds retenus dès la demande → payés par le prestataire (30 s simulées),
   annulables tant qu'ils sont en attente. Règles : minimum, plafond journalier,
   woulman des dépôts. Pas de vérification d'identité au lancement (décision déc. 2026).
   ===================================================================== */
const PAY_MS = 30e3;
export const HT_PHONE = /^(\+?509)?\s?[2-5]\d{3}\s?\d{4}$/;
export interface Withdrawal { id: string; ts: number; amount: number; method: string; account: string; status: 'pending' | 'paid' | 'cancelled'; payAt: number; doneAt?: number }
export const WD = {
  /** Moyens actifs (réglés depuis l'admin) : id → nom. */
  methods(): Record<string, string> { return Object.fromEntries(withdrawMethods().map(m => [m.id, m.name])); },
  name(id: string) { return PAY_CATALOG[id as PayId]?.name || id; },
  all(): Withdrawal[] { const a = store.get<Withdrawal[]>('jc_withdrawals', []); return Array.isArray(a) ? a : []; },
  save(a: Withdrawal[]) { store.set('jc_withdrawals', a.slice(0, 60)); },
  dayTotal() { const d = dayKey(Date.now()); return WD.all().filter(w => w.status !== 'cancelled' && dayKey(w.ts) === d).reduce((s, w) => s + w.amount, 0); },
  lifetime() { return WD.all().filter(w => w.status !== 'cancelled').reduce((s, w) => s + w.amount, 0); },
  /** Raison du refus, ou '' si la demande est recevable. */
  check(amount: number, method: string, account: string): string {
    const a = round2(amount);
    if (!(a > 0)) return 'Antre montan an.';
    if (a < LIM.WD_MIN) return `Retrè minimòm : ${W.fmt(LIM.WD_MIN)}.`;
    if (a > W.get()) return `Balans ou se ${W.fmt(W.get())}.`;
    if (WD.dayTotal() + a > LIM.WD_DAY_MAX) return `Maksimòm ${W.fmt(LIM.WD_DAY_MAX)} pa jou (deja ${W.fmt(WD.dayTotal())}).`;
    if (WD.all().filter(w => w.status === 'pending').length >= LIM.WD_PENDING_MAX) return 'Ou gen 3 retrè k ap tann deja.';
    if (W.turnover() > 0) return `Mize ${W.fmt(W.turnover())} ankò anvan retrè : chak depo dwe jwe 1 fwa.`;
    if (!WD.methods()[method]) return 'Chwazi yon metòd.';
    const acc = String(account || '').trim();
    if (method === 'bank' ? !/^\d{8,20}$/.test(acc.replace(/\s/g, '')) : !HT_PHONE.test(acc))
      return method === 'bank' ? 'Nimewo kont bank lan pa valid (8 a 20 chif).' : 'Nimewo telefòn ayisyen pa valid (+509 XXXX XXXX).';
    return '';
  },
  request(amount: number, method: string, account: string): { ok: true; rec: Withdrawal } | { ok: false; why: string } {
    const why = WD.check(amount, method, account); if (why) return { ok: false, why };
    const a = round2(amount), id = 'RT-' + RNG.code(6), acc = String(account).replace(/\s/g, '');
    if (!W.debit(a, { type: 'withdraw', ref: id, note: WD.name(method) })) return { ok: false, why: 'Balans ensifizan.' };
    const rec: Withdrawal = { id, ts: Date.now(), amount: a, method, account: '•••' + acc.slice(-4), status: 'pending', payAt: Date.now() + PAY_MS };
    const list = WD.all(); list.unshift(rec); WD.save(list);
    emit('wd', rec);
    return { ok: true, rec };
  },
  cancel(id: string): boolean {
    const list = WD.all(), w = list.find(x => x.id === id);
    if (!w || w.status !== 'pending') return false;
    w.status = 'cancelled'; w.doneAt = Date.now(); WD.save(list);
    W.credit(w.amount, { type: 'withdraw-cancel', ref: w.id });
    emit('wd', w); return true;
  },
  process(): number {
    const list = WD.all(); let n = 0;
    list.forEach(w => { if (w.status === 'pending' && Date.now() >= w.payAt) { w.status = 'paid'; w.doneAt = Date.now(); n++; } });
    if (n) { WD.save(list); emit('wd', null); }
    return n;
  }
};

/* =====================================================================
   6. JEUX RAPIDES — registre fournisseur + manches
   open : débit + journal · settle : gain + journal · rollback : remboursement.
   Équité vérifiable : la graine serveur est engagée par son empreinte SHA-256
   avant la manche et révélée après ; le tirage = SHA-256(graine:graine client:nonce:k).
   ===================================================================== */
export const sha256 = (function () {
  const prime = (n: number) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const frac = (x: number) => ((x - Math.floor(x)) * 4294967296) >>> 0;
  const K: number[] = [], H0: number[] = [];
  for (let n = 2; K.length < 64; n++) if (prime(n)) { K.push(frac(Math.cbrt(n))); if (H0.length < 8) H0.push(frac(Math.sqrt(n))); }
  const ror = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  return function (msg: string): string {
    const bytes = new TextEncoder().encode(msg), l = bytes.length;
    const size = ((l + 9 + 63) >> 6) << 6, buf = new Uint8Array(size);
    buf.set(bytes); buf[l] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(size - 4, (l * 8) >>> 0); dv.setUint32(size - 8, Math.floor(l / 536870912));
    const H = H0.slice(), w = new Uint32Array(64);
    for (let o = 0; o < size; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const a = w[i - 15], b = w[i - 2];
        w[i] = (w[i - 16] + (ror(a, 7) ^ ror(a, 18) ^ (a >>> 3)) + w[i - 7] + (ror(b, 17) ^ ror(b, 19) ^ (b >>> 10))) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
        const t2 = ((ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map(x => x.toString(16).padStart(8, '0')).join('');
  };
})();

export type GameId = 'crash' | 'mines' | 'dice';
/* Registre : un jeu = un fournisseur (id, RTP, limites). Brancher un vrai studio
   revient à remplacer `open` / `settle` par ses appels. */
const GAME_REG: Record<GameId, { id: GameId; name: string; provider: string; rtp: number }> = {
  crash: { id: 'crash', name: 'Avyatè',     provider: 'JwètCash Originals', rtp: 0.97 },
  mines: { id: 'mines', name: 'Min Dyaman', provider: 'JwètCash Originals', rtp: 0.97 },
  dice:  { id: 'dice',  name: 'Dè Rapid',   provider: 'JwètCash Originals', rtp: 0.958 }
};
export interface Round { id: string; game: GameId; stake: number; ts: number; status: 'open' | 'settled' | 'refunded'; hash: string; cseed: string; nonce: number; seed: string; mult?: number; win?: number; doneAt?: number }
export interface OpenRound { ok: true; round: Round; rand: (k: number) => number }
const ROUNDS_KEY = 'jc_rounds';
const rounds = () => { const a = store.get<Round[]>(ROUNDS_KEY, []); return Array.isArray(a) ? a : []; };
const saveRounds = (a: Round[]) => store.set(ROUNDS_KEY, a.slice(0, 60));
function clientSeed() { let s = store.get<string>('jc_cseed', ''); if (!s) { s = RNG.code(12); store.set('jc_cseed', s); } return s; }
function hexSeed() { let s = ''; for (let i = 0; i < 8; i++) s += RNG.int(4294967296).toString(16).padStart(8, '0'); return s; }
/** Tirage k de la manche : flottant [0, 1) tiré de l'empreinte. */
function roll(r: Round, k: number) { return parseInt(sha256(r.seed + ':' + r.cseed + ':' + r.nonce + ':' + k).slice(0, 13), 16) / 4503599627370496; }

export const ROUNDS = {
  GAMES: GAME_REG,
  all: rounds,
  /** Ouvre une manche : limites, débit, engagement de la graine. */
  open(gameId: GameId, stake: number): OpenRound | { ok: false; why: string } {
    const g = GAME_REG[gameId]; if (!g) return { ok: false, why: 'Jwèt sa a pa disponib.' };
    const v = round2(stake);
    if (!(v >= LIM.GAME_MIN)) return { ok: false, why: `Mize minimòm se ${LIM.GAME_MIN} G.` };
    if (v > LIM.GAME_MAX) return { ok: false, why: `Mize maksimòm se ${W.fmt(LIM.GAME_MAX)}.` };
    const id = 'GR-' + RNG.code(8);
    if (!W.debit(v, { type: 'game-stake', ref: id, note: g.name })) return { ok: false, why: 'Balans ensifizan.' };
    const nonce = (+store.get<number>('jc_nonce', 0) || 0) + 1; store.set('jc_nonce', nonce);
    const seed = hexSeed();
    const r: Round = { id, game: g.id, stake: v, ts: Date.now(), status: 'open', hash: sha256(seed), cseed: clientSeed(), nonce, seed };
    const list = rounds(); list.unshift(r); saveRounds(list);
    emit('rounds');
    return { ok: true, round: r, rand: (k: number) => roll(r, k) };
  },
  /** Clôt une manche au multiplicateur obtenu (0 = perdu). */
  settle(id: string, mult: number): number {
    const list = rounds(), r = list.find(x => x.id === id);
    if (!r || r.status !== 'open') return 0;
    const win = round2(Math.min(r.stake * Math.max(0, mult || 0), LIM.MAX_WIN));
    r.status = 'settled'; r.mult = mult || 0; r.win = win; r.doneAt = Date.now();
    saveRounds(list);
    if (win > 0) W.credit(win, { type: 'game-win', ref: r.id, note: GAME_REG[r.game].name });
    emit('rounds');
    return win;
  },
  rollback(id: string): boolean {
    const list = rounds(), r = list.find(x => x.id === id);
    if (!r || r.status !== 'open') return false;
    r.status = 'refunded'; r.doneAt = Date.now(); saveRounds(list);
    W.credit(r.stake, { type: 'game-refund', ref: r.id, note: GAME_REG[r.game].name });
    emit('rounds');
    return true;
  },
  /** Vérifie qu'une manche close correspond à l'empreinte annoncée. */
  verify(r: Round | undefined) { return !!(r && r.status !== 'open' && sha256(r.seed) === r.hash); }
};

/* ---------- Boucle : règlements, paiements ---------- */
export function engineTick() {
  settleAll();
  WD.process();
}
/** Manches restées ouvertes (onglet fermé en pleine partie) : remboursées. */
export function rollbackStale() {
  rounds().filter(r => r.status === 'open' && Date.now() - r.ts > 5 * 60e3).forEach(r => ROUNDS.rollback(r.id));
}
