// Règles et gains des jeux JwètCash. À exécuter CÔTÉ SERVEUR : un résultat calculé dans la page se triche.
// Montants en centimes de HTG (entiers), arrondis vers le bas.
import { createHash, createHmac, randomBytes } from 'node:crypto';

/* ---------- Hasard vérifiable : on publie le hash avant la partie, la graine après ---------- */
export const newServerSeed = () => randomBytes(32).toString('hex');
export const commit = (serverSeed: string) => createHash('sha256').update(serverSeed).digest('hex');
/** Générateur déterministe : mêmes graines et même nonce = même résultat, donc vérifiable par le joueur. */
export function rng(serverSeed: string, clientSeed: string, nonce: number) {
  let buf = Buffer.alloc(0), pos = 0, cursor = 0;
  const u32 = () => {
    if (pos >= buf.length) { buf = createHmac('sha256', serverSeed).update(`${clientSeed}:${nonce}:${cursor++}`).digest(); pos = 0; }
    const v = buf.readUInt32BE(pos); pos += 4; return v;
  };
  const float = () => u32() / 2 ** 32;
  const int = (n: number) => { const lim = Math.floor(2 ** 32 / n) * n; let v; do v = u32(); while (v >= lim); return v % n; }; // sans biais
  const draw = (total: number, count: number, from = 1) => {
    const pool = Array.from({ length: total }, (_, i) => i + from);
    return Array.from({ length: count }, () => pool.splice(int(pool.length), 1)[0]);
  };
  return { float, int, draw };
}
export type Rng = ReturnType<typeof rng>;
export const payout = (stake: number, mult: number) => Math.floor(stake * mult + 1e-6);
export const comb = (n: number, k: number) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };

/* ---------- Zwazo : P(x >= m) = 0,97 / m ---------- */
export const crashPoint = (u: number) => Math.max(1, Math.min(1000, Math.floor(97 / (1 - u)) / 100));
export const multiplierAt = (ms: number) => Math.exp((ms / 1000) * 0.17);

/* ---------- Keno 80 : 20 tirés, 1 à 8 choisis. KENO[choisis][trouvés] ---------- */
export const KENO: Record<number, Record<number, number>> = {
  1: { 1: 3.7 }, 2: { 1: 1, 2: 9.2 }, 3: { 2: 2, 3: 47 }, 4: { 2: 1, 3: 10, 4: 95 }, 5: { 2: 1, 3: 3, 4: 22, 5: 220 },
  6: { 3: 3, 4: 8, 5: 65, 6: 800 }, 7: { 3: 1, 4: 5, 5: 25, 6: 250, 7: 3500 }, 8: { 4: 3, 5: 16, 6: 90, 7: 900, 8: 10000 },
};
export const kenoMult = (picks: number[], drawn: number[]) => KENO[picks.length]?.[picks.filter((n) => drawn.includes(n)).length] ?? 0;
export const kenoRtp = (n: number) => Object.entries(KENO[n]).reduce((s, [h, m]) => s + ((comb(20, +h) * comb(60, n - +h)) / comb(80, n)) * m, 0);

/* ---------- Sis Boul : 6 sur 48, 35 tirés. Le gain dépend du rang de la 6e bonne boule ---------- */
export const SIS: Record<number, number> = {
  6: 10000, 7: 8000, 8: 5000, 9: 3000, 10: 2000, 11: 1400, 12: 800, 13: 500, 14: 300, 15: 200, 16: 130, 17: 90, 18: 65, 19: 48, 20: 36,
  21: 28, 22: 22, 23: 17, 24: 13.5, 25: 11, 26: 9, 27: 7, 28: 5.5, 29: 4.5, 30: 3.8, 31: 3.1, 32: 2.6, 33: 2.2, 34: 1.8, 35: 1.5,
};
export function sisMult(picks: number[], drawn: number[]) {
  const ranks = picks.map((n) => drawn.indexOf(n) + 1);
  return ranks.some((r) => r === 0) ? 0 : SIS[Math.max(...ranks)] ?? 0;
}
export const sisRtp = () => Object.entries(SIS).reduce((s, [k, m]) => s + (comb(+k - 1, 5) / comb(48, 6)) * m, 0);

/* ---------- Woulèt : un seul zéro ---------- */
export const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const OUTSIDE: Record<string, [(n: number) => boolean, number]> = {
  low: [(n) => n > 0 && n < 19, 2], high: [(n) => n > 18, 2], even: [(n) => n > 0 && n % 2 === 0, 2], odd: [(n) => n % 2 === 1, 2],
  red: [(n) => RED.has(n), 2], black: [(n) => n > 0 && !RED.has(n), 2],
  d1: [(n) => n > 0 && n < 13, 3], d2: [(n) => n > 12 && n < 25, 3], d3: [(n) => n > 24, 3],
  c1: [(n) => n % 3 === 1, 3], c2: [(n) => n % 3 === 2, 3], c3: [(n) => n > 0 && n % 3 === 0, 3],
};
/** bets : clé = numéro "0".."36" ou clé OUTSIDE ; valeur = mise. */
export function rouletteWin(bets: Record<string, number>, n: number) {
  let w = 0;
  for (const [k, stake] of Object.entries(bets)) {
    const o = OUTSIDE[k];
    if (o ? o[0](n) : /^\d+$/.test(k) && Number(k) === n) w += payout(stake, o ? o[1] : 36);
  }
  return w;
}

/* ---------- Penalti ---------- */
export const penaltyMult = (goals: number) => 0.96 * 1.25 ** goals;      // coins : gardien sur 1 zone de 5
export const PENALTY_24 = { zone: 23, row: 2.85, colour: 1.9 };           // 24 zones, 3 rangées, 2 couleurs

/* ---------- Courses : cotes arrondies vers le bas, donc jamais au-dessus de 94 % ---------- */
export function newRace(r: Rng, runners: number) {
  const w = Array.from({ length: runners }, () => 0.6 + r.float()), total = w.reduce((a, b) => a + b, 0);
  const p = w.map((x) => x / total);
  return { p, odds: p.map((x) => Math.floor(9.4 / x) / 10) };
}
export function raceWinner(r: Rng, p: number[]) { let u = r.float(); for (let i = 0; i < p.length; i++) { u -= p[i]; if (u < 0) return i; } return p.length - 1; }

/* ---------- Min : 25 cases ---------- */
export const minesMult = (opened: number, mines: number) => Math.min(5000, (0.97 * comb(25, opened)) / comb(25 - mines, opened));
export const minesProb = (opened: number, mines: number) => comb(25 - mines, opened) / comb(25, opened);

/* ---------- Zo : deux dés ---------- */
export const DICE = { under7: 2.3, exactly7: 5.7, over7: 2.3 };
export const diceMult = (bet: keyof typeof DICE, sum: number) => ((bet === 'under7' ? sum < 7 : bet === 'over7' ? sum > 7 : sum === 7) ? DICE[bet] : 0);
