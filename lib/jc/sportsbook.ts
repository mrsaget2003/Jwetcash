/* ==========================================================================
   JwètCash — Sportsbook : référentiel, matchs pré-match / en direct, marchés
   Périmètre de lancement : Foutbòl + Tenis de tab.
   Les matchs sont générés de façon déterministe (graine fixe) pour que
   l'interface reste stable ; à remplacer par le flux de cotes du fournisseur.
   Les cotes partent de probabilités + marge (6 %), comme chez un bookmaker.
   Pré-match : chaque match a une heure de coup d'envoi réelle (toujours à venir).
   Direct : l'état est gardé entre les visites (localStorage « jc_live »), rattrapé
   après une absence, et un match fini laisse sa place à un nouveau après 60 s.
   ========================================================================== */
import { emit, store } from './core';

export type SportId = 'football' | 'tt';
export interface OddGroup { label: string; market: string; cols: string[]; picks: string[]; o: number[]; tr: string[] }
export interface Market { g: string; n: string; cols: number; items: [string | number, number][] }
export interface League { id: string; name: string; teams: string[]; flag?: string }
/** Continent d'affichage (barre latérale et tableau groupés par continent). */
export type ContId = 'eu' | 'am' | 'int';
export interface Region { id: string; sport: SportId; name: string; cont: ContId; flag: string; leagues: League[] }
export interface Match {
  id: string; sport: SportId; lg: string; lgName: string; region: string; home: string; away: string;
  day: string; dayOff: number; time: string; live: boolean; kick: number;
  lam: { h: number; a: number }; q: number; min: number; score: number[] | null; set: number; pts: number[] | null;
  stats: { sh: number; co: number; ca: number; pos: number } | null; tr: string[];
  goals: string; setw: string; tp: number; ptlog: string; done: boolean; doneAt: number;
  slot?: number; gen?: number; p: any; g1: OddGroup; g2: OddGroup; g3: OddGroup; nMarkets: number;
}
export interface LiveEvent { id: string; ev: string | null; old?: string }

/* ---------- Générateur pseudo-aléatoire déterministe ---------- */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length)];
const round2 = (n: number) => Math.round(n * 100) / 100;
const MARGIN = 1.06;
/** Cote à partir d'une probabilité (marge incluse), bornée 1.02 – 51. */
export const odd = (p: number) => round2(Math.min(51, Math.max(1.02, 1 / (Math.max(0.0196, p) * MARGIN))));

/* ---------- Référentiel ---------- */
export const SPORTS: { id: SportId; name: string; icon: string }[] = [
  { id: 'football', name: 'Foutbòl',      icon: 'jc-football' },
  { id: 'tt',       name: 'Tenis de tab', icon: 'jc-table-tennis' }
];

export const REGIONS: Region[] = [
  { id: 'eu', sport: 'football', name: 'Ewòp', cont: 'eu', flag: 'eu', leagues: [
    { id: 'ucl', name: 'Ligue des Champions', teams: ['Real Madrid', 'Bayern Munich', 'Inter', 'Benfica', 'Galatasaray', 'Aston Villa', 'PSV', 'Celtic', 'Porto', 'Feyenoord', 'Bodø/Glimt', 'LASK Linz'] },
    { id: 'uel', name: 'Ligue Europa', teams: ['AS Roma', 'Ajax', 'Lyon', 'Rangers', 'Betis', 'Fenerbahçe', 'Braga', 'Anderlecht'] },
    { id: 'uecl', name: 'Conference League', teams: ['Fiorentina', 'Real Betis', 'Gent', 'Legia Varsovie', 'Copenhague', 'Djurgården'] }
  ]},
  { id: 'en', sport: 'football', name: 'Angletè', cont: 'eu', flag: 'gb-eng', leagues: [
    { id: 'epl', name: 'Premier League', teams: ['Manchester City', 'Arsenal', 'Liverpool', 'Chelsea', 'Tottenham', 'Newcastle', 'Brighton', 'Everton', 'Leeds United', 'Aston Villa'] }
  ]},
  { id: 'es', sport: 'football', name: 'Espay', cont: 'eu', flag: 'es', leagues: [
    { id: 'lal', name: 'LaLiga', teams: ['Barcelona', 'Real Madrid', 'Atlético', 'Sevilla', 'Valencia', 'Villarreal', 'Athletic Bilbao', 'Girona', 'Osasuna', 'Espanyol'] }
  ]},
  { id: 'it', sport: 'football', name: 'Itali', cont: 'eu', flag: 'it', leagues: [
    { id: 'sea', name: 'Serie A', teams: ['Juventus', 'Napoli', 'Milan', 'Lazio', 'Atalanta', 'Torino', 'Bologna', 'Udinese'] }
  ]},
  { id: 'de', sport: 'football', name: 'Almay', cont: 'eu', flag: 'de', leagues: [
    { id: 'bun', name: 'Bundesliga', teams: ['Bayern Munich', 'Dortmund', 'Leverkusen', 'Leipzig', 'Stuttgart', 'Frankfurt', 'Wolfsburg', 'Freiburg'] }
  ]},
  { id: 'fr', sport: 'football', name: 'Frans', cont: 'eu', flag: 'fr', leagues: [
    { id: 'l1', name: 'Ligue 1', teams: ['PSG', 'Marseille', 'Monaco', 'Lyon', 'Lens', 'Lille', 'Nice', 'Rennes'] }
  ]},
  { id: 'am', sport: 'football', name: 'Amerik', cont: 'am', flag: 'americas', leagues: [
    { id: 'lib', name: 'Copa Libertadores', flag: 'br', teams: ['Flamengo', 'Palmeiras', 'Boca Juniors', 'River Plate', 'Fluminense', 'Atlético Mineiro'] },
    { id: 'mls', name: 'MLS', flag: 'us', teams: ['Inter Miami', 'LA Galaxy', 'Seattle Sounders', 'Atlanta United', 'Austin FC', 'Real Salt Lake'] }
  ]},
  { id: 'tt-in', sport: 'tt', name: 'Entènasyonal', cont: 'int', flag: 'world', leagues: [
    { id: 'wtt', name: 'WTT Contender', teams: ['Lin Y.', 'Harimoto T.', 'Moregard T.', 'Calderano H.', 'Ovtcharov D.', 'Lebrun F.', 'Jorgic D.', 'Chuang C.'] },
    { id: 'tte', name: 'TT Elite Series', teams: ['Kowalski P.', 'Nowak M.', 'Zielinski J.', 'Lewandowski A.', 'Wójcik K.', 'Kaminski T.'] },
    { id: 'ttc', name: 'TT Cup', teams: ['Novak J.', 'Svoboda L.', 'Dvorak P.', 'Cerny M.', 'Prochazka V.', 'Kucera R.'] }
  ]}
];

/* ---------- Dates relatives à aujourd'hui ---------- */
const DAY = 864e5;
const startOfDay = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
/** Prochain coup d'envoi à hh:mm, au moins `dayOff` jours après aujourd'hui et 10 min dans le futur. */
function kickOf(dayOff: number, time: string) {
  const [h, mi] = time.split(':').map(Number);
  const d = new Date(); d.setHours(h, mi, 0, 0); d.setDate(d.getDate() + dayOff);
  let k = d.getTime();
  while (k < Date.now() + 10 * 60e3) k += DAY;
  return k;
}
function dayLabel(offset: number) {
  if (offset === 0) return 'Jodi a';
  if (offset === 1) return 'Demen';
  const d = new Date(); d.setDate(d.getDate() + offset);
  return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0');
}

/* ---------- Modèles de probabilité ----------
   Foutbòl : buts de chaque équipe ~ Poisson(λ). En direct, on garde le score
   acquis et on réduit λ au temps restant → les cotes suivent le match.
   Tenis de tab : match au meilleur des 5 sets, q = proba de gagner un set. */
const FACT = [1]; for (let k = 1; k <= 12; k++) FACT[k] = FACT[k - 1] * k;
const pois = (k: number, l: number) => Math.exp(-l) * Math.pow(l, k) / FACT[k];
const OVER_LINES = [0.5, 1.5, 2.5, 3.5, 4.5];
/** Issues finales à partir du score acquis (gh, ga) et des buts encore attendus. */
export function goalModel(lh: number, la: number, gh: number, ga: number) {
  const o = { h: 0, d: 0, a: 0, btts: 0, over: {} as Record<number, number>, diff2h: 0, diff2a: 0, cs: {} as Record<string, number> };
  OVER_LINES.forEach(k => { o.over[k] = 0; });
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) {
    const p = pois(i, lh) * pois(j, la), H = gh + i, A = ga + j, T = H + A;
    if (H > A) o.h += p; else if (H === A) o.d += p; else o.a += p;
    if (H > 0 && A > 0) o.btts += p;
    for (const k of OVER_LINES) if (T > k) o.over[k] += p;
    if (H - A >= 2) o.diff2h += p;
    if (A - H >= 2) o.diff2a += p;
    const key = H + '-' + A; o.cs[key] = (o.cs[key] || 0) + p;
  }
  return o;
}
/** Proba de gagner un match en 3 sets gagnants depuis (a, b) sets, q par set. */
function bo5(q: number, a: number, b: number): number {
  if (a >= 3) return 1; if (b >= 3) return 0;
  return q * bo5(q, a + 1, b) + (1 - q) * bo5(q, a, b + 1);
}
/** Proba d'un score final en sets (fa-fb) depuis (a, b). */
function bo5Exact(q: number, a: number, b: number, fa: number, fb: number): number {
  if (a === fa && b === fb) return 1;
  if (a >= 3 || b >= 3 || a > fa || b > fb) return 0;
  return q * bo5Exact(q, a + 1, b, fa, fb) + (1 - q) * bo5Exact(q, a, b + 1, fa, fb);
}

/* ---------- Génération d'un match ---------- */
function makeMatch(r: () => number, lg: League, region: Region, i: number, live: boolean, fresh?: boolean): Match {
  const t = lg.teams, sport = region.sport;
  const a = t[(i * 2) % t.length];
  let b = t[(i * 2 + 1) % t.length]; if (b === a) b = t[(i * 2 + 2) % t.length];
  const trend = () => { const v = r(); return v > .86 ? 'up' : v < .12 ? 'down' : ''; };
  const dayOff = live ? 0 : Math.floor(i / 2) % 4;
  const hh = sport === 'tt' ? 8 + Math.floor(r() * 14) : 13 + Math.floor(r() * 9);
  const mm = sport === 'tt' ? pick(r, ['00', '20', '40']) : pick(r, ['00', '15', '30', '45']);
  const m = {
    id: lg.id + '-' + i + (live ? 'L' : ''), sport,
    lg: lg.id, lgName: lg.name, region: region.name,
    home: a, away: b, day: live ? 'Live' : dayLabel(dayOff), dayOff,
    time: String(hh).padStart(2, '0') + ':' + mm, live: !!live
  } as Match;

  if (sport === 'football') {
    const s = r() * 2 - 1;                                   // -1 (extérieur fort) … +1 (domicile fort)
    const lam = 2.2 + r() * 1.0;                             // buts attendus sur 90 min
    m.lam = { h: lam * (0.5 + 0.28 * s), a: lam * (0.5 - 0.28 * s) };
    m.min = live ? (fresh ? 1 + Math.floor(r() * 5) : 1 + Math.floor(r() * 85)) : 0;
    m.score = live ? (fresh ? [0, 0] : [Math.floor(r() * 3), Math.floor(r() * 2)]) : null;
    m.stats = live ? (fresh ? { sh: 0, co: 0, ca: 0, pos: 50 }
                            : { sh: 2 + Math.floor(r() * 10), co: Math.floor(r() * 9), ca: Math.floor(r() * 5), pos: 38 + Math.floor(r() * 25) }) : null;
    m.tr = [trend(), trend(), trend(), trend(), trend(), trend(), trend(), trend()];
  } else {
    m.q = 0.32 + r() * 0.36;                                 // proba de gagner un set
    const sets = live ? (fresh ? [0, 0] : [Math.floor(r() * 3), Math.floor(r() * 3)]) : null;
    if (sets && sets[0] === 2 && sets[1] === 2 && r() > .5) sets[1] = 1;
    m.score = sets;
    m.set = live && sets ? sets[0] + sets[1] + 1 : 0;
    m.pts = live ? (fresh ? [0, 0] : [Math.floor(r() * 11), Math.floor(r() * 11)]) : null;
    m.min = 0;
    m.stats = null;
    m.tr = [trend(), trend(), trend(), trend(), trend(), trend()];
  }
  if (!live) {
    m.kick = kickOf(dayOff, m.time);
    m.dayOff = Math.round((startOfDay(m.kick) - startOfDay(Date.now())) / DAY);
    m.day = dayLabel(m.dayOff);
  } else {
    // Suivi du direct : ordre des buts / sets, points joués (règlement des paris)
    const order = (n1: number, n2: number) => { let s = ''; let x = n1, y = n2; while (x || y) { if (x && (!y || r() < .5)) { s += 'h'; x--; } else { s += 'a'; y--; } } return s; };
    const sc = m.score as number[];
    m.goals = sport === 'football' ? order(sc[0], sc[1]) : '';
    m.setw = sport === 'tt' ? order(sc[0], sc[1]) : '';
    m.tp = sport === 'tt' ? (sc[0] + sc[1]) * 19 + (m.pts as number[])[0] + (m.pts as number[])[1] : 0;
    m.ptlog = '';
    m.done = false; m.doneAt = 0;
  }
  price(m);
  return m;
}

/** (Re)calcule les cotes principales depuis l'état du match (score, minute, sets). */
export function price(m: Match) {
  const tr = m.tr;
  if (m.sport === 'football') {
    const f = m.live ? Math.max(0, (90 - m.min) / 90) : 1;
    const [gh, ga] = m.score || [0, 0];
    const P = goalModel(m.lam.h * f, m.lam.a * f, gh, ga);
    m.p = P;
    // Ligne de total utile : la première ligne encore ouverte au-dessus du score
    const line = [2.5, 3.5, 4.5].find(k => k > gh + ga) || 4.5;
    m.g1 = { label: 'Rezilta', market: 'Rezilta match', cols: ['1', 'X', '2'], picks: ['1', 'X', '2'],
             o: [odd(P.h), odd(P.d), odd(P.a)], tr: tr.slice(0, 3) };
    m.g2 = { label: 'Doub chans', market: 'Doub chans', cols: ['1X', '12', 'X2'], picks: ['1X', '12', 'X2'],
             o: [odd(P.h + P.d), odd(P.h + P.a), odd(P.d + P.a)], tr: tr.slice(3, 6) };
    m.g3 = { label: 'Total gòl', market: 'Total gòl', cols: ['+' + line, '-' + line], picks: ['Plis ' + line, 'Mwens ' + line],
             o: [odd(P.over[line]), odd(1 - P.over[line])], tr: tr.slice(6, 8) };
  } else {
    const [a, b] = m.score || [0, 0];
    const pH = bo5(m.q, a, b);
    const pm = bo5Exact(m.q, a, b, 3, 0) + bo5Exact(m.q, a, b, 3, 1);   // 1 gagne avec ≥ 2 sets d'écart
    const eSets = [[3, 0], [3, 1], [3, 2], [0, 3], [1, 3], [2, 3]]
      .reduce((s, [x, y]) => s + (x + y) * bo5Exact(m.q, a, b, x, y), 0);
    m.p = { h: pH, a: 1 - pH, hm15: pm, eSets };
    const tot = (Math.round(eSets * 18.6) + 0.5).toFixed(1);
    m.g1 = { label: 'Ganyan', market: 'Ganyan match', cols: ['1', '2'], picks: [m.home, m.away],
             o: [odd(pH), odd(1 - pH)], tr: tr.slice(0, 2) };
    m.g2 = { label: 'Andikap set', market: 'Andikap set', cols: ['1 -1.5', '2 +1.5'], picks: [m.home + ' -1.5', m.away + ' +1.5'],
             o: [odd(pm), odd(1 - pm)], tr: tr.slice(2, 4) };
    m.g3 = { label: 'Total pwen', market: 'Total pwen', cols: ['+' + tot, '-' + tot], picks: ['Plis ' + tot, 'Mwens ' + tot],
             o: [odd(0.5), odd(0.5)], tr: tr.slice(4, 6) };
  }
  m.nMarkets = markets(m).reduce((n, x) => n + x.items.length, 0);
}

function buildPre(): Match[] {
  const r = rng(24680);
  const out: Match[] = [];
  REGIONS.forEach(region => region.leagues.forEach(lg => {
    const count = (region.sport === 'tt' ? 4 : 3) + Math.floor(r() * 3);
    for (let i = 0; i < count; i++) out.push(makeMatch(r, lg, region, i, false));
  }));
  // Du plus proche au plus lointain
  return out.sort((x, y) => x.kick - y.kick);
}

/* Direct : une « place » par match en cours ; quand un match finit, la place reçoit
   un nouveau match (génération suivante). L'identifiant change avec la génération. */
const SLOTS: { lg: League; region: Region; i: number }[] = [];
(function () {
  const r = rng(97531);
  REGIONS.forEach(region => region.leagues.forEach(lg => {
    const count = r() > .4 ? 2 : 1;
    for (let i = 0; i < count; i++) SLOTS.push({ lg, region, i });
  }));
})();
function liveMatch(k: number, gen: number): Match {
  const s = SLOTS[k];
  const m = makeMatch(rng(97531 + k * 7919 + gen * 104729), s.lg, s.region, 50 + s.i + gen * 2, true, gen > 0);
  m.id = s.lg.id + '-L' + k + (gen ? 'g' + gen : '');
  m.slot = k; m.gen = gen;
  price(m);
  return m;
}

/* ---------- Marchés détaillés ---------- */
export function markets(m: Match): Market[] {
  const r = rng(m.id.split('').reduce((a, c) => a + c.charCodeAt(0), 7));
  const two = (p: number) => [odd(p), odd(1 - p)];
  if (m.sport === 'tt') {
    const q = m.q, [a, b] = m.score || [0, 0], P = m.p;
    const ex = (x: number, y: number) => odd(bo5Exact(q, a, b, x, y));
    const pOver35 = 1 - bo5Exact(q, a, b, 3, 0) - bo5Exact(q, a, b, 0, 3);
    const pAm15 = bo5Exact(q, a, b, 0, 3) + bo5Exact(q, a, b, 1, 3);
    const list: Market[] = [
      { g: 'Prensipal', n: 'Ganyan match', cols: 2, items: [[m.home, m.g1.o[0]], [m.away, m.g1.o[1]]] },
      { g: 'Andikap', n: 'Andikap set', cols: 2, items: [[m.home + ' -1.5', odd(P.hm15)], [m.away + ' +1.5', odd(1 - P.hm15)],
          [m.home + ' +1.5', odd(1 - pAm15)], [m.away + ' -1.5', odd(pAm15)]] },
      { g: 'Total', n: 'Total pwen', cols: 2, items: [[m.g3.picks[0], m.g3.o[0]], [m.g3.picks[1], m.g3.o[1]]] },
      { g: 'Total', n: 'Total set', cols: 2, items: [['Plis 3.5', odd(pOver35)], ['Mwens 3.5', odd(1 - pOver35)]] },
      { g: 'Skò', n: 'Skò egzak an set', cols: 3, items: [[3, 0], [3, 1], [3, 2], [0, 3], [1, 3], [2, 3]]
          .filter(([x, y]) => x >= a && y >= b).map(([x, y]) => [x + '-' + y, ex(x, y)] as [string, number]) }
    ];
    if (!m.live) list.splice(1, 0,
      { g: 'Prensipal', n: 'Ganyan 1ye set', cols: 2, items: [[m.home, odd(q)], [m.away, odd(1 - q)]] });
    else list.splice(1, 0,
      { g: 'Prensipal', n: `Ganyan set ${m.set}`, cols: 2, items: [[m.home, odd(q)], [m.away, odd(1 - q)]] },
      { g: 'Prensipal', n: 'Pwochen pwen', cols: 2, items: [[m.home, odd(0.5 + (q - 0.5) * 0.4)], [m.away, odd(0.5 - (q - 0.5) * 0.4)]] });
    return list;
  }
  const P = m.p, o = (lo: number, hi: number) => round2(lo + r() * (hi - lo));
  const [gh, ga] = m.score || [0, 0];
  const f = m.live ? Math.max(0, (90 - m.min) / 90) : 1;
  const lh = m.lam.h * f, la = m.lam.a * f, pNone = Math.exp(-(lh + la));
  // Skò egzak : les 9 scores finaux les plus probables encore possibles
  const cs = (Object.entries(P.cs) as [string, number][]).sort((x, y) => y[1] - x[1]).slice(0, 9);
  const tot = OVER_LINES.filter(k => k > gh + ga)
    .flatMap(k => [['Plis ' + k, odd(P.over[k])], ['Mwens ' + k, odd(1 - P.over[k])]] as [string, number][]);
  const list: Market[] = [
    { g: 'Prensipal', n: 'Rezilta match', cols: 3, items: [['1', m.g1.o[0]], ['X', m.g1.o[1]], ['2', m.g1.o[2]]] },
    { g: 'Prensipal', n: 'Doub chans', cols: 3, items: [['1X', m.g2.o[0]], ['12', m.g2.o[1]], ['X2', m.g2.o[2]]] },
    { g: 'Gòl', n: 'Toude ekip make', cols: 2, items: [['Wi', two(P.btts)[0]], ['Non', two(P.btts)[1]]] },
    { g: 'Gòl', n: 'Total gòl', cols: 2, items: tot },
    { g: 'Andikap', n: 'Andikap (-1.5 / +1.5)', cols: 2, items: [
        [m.home + ' -1.5', odd(P.diff2h)], [m.away + ' +1.5', odd(1 - P.diff2h)],
        [m.home + ' +1.5', odd(1 - P.diff2a)], [m.away + ' -1.5', odd(P.diff2a)]] },
    { g: 'Skò', n: 'Skò egzak', cols: 3, items: cs.map(([k, p]) => [k, odd(p)] as [string, number]) },
    { g: 'Estatistik', n: 'Total kòne', cols: 2, items: [['Plis 8.5', o(1.7, 2.1)], ['Mwens 8.5', o(1.7, 2.1)], ['Plis 10.5', o(2.4, 3.2)], ['Mwens 10.5', o(1.3, 1.5)]] },
    { g: 'Estatistik', n: 'Total kat jòn', cols: 2, items: [['Plis 3.5', o(1.7, 2.2)], ['Mwens 3.5', o(1.6, 2.0)], ['Plis 5.5', o(2.8, 3.8)], ['Mwens 5.5', o(1.2, 1.35)]] },
    { g: 'Estatistik', n: 'Tir kadre', cols: 2, items: [['Plis 8.5', o(1.75, 2.0)], ['Mwens 8.5', o(1.75, 2.0)]] }
  ];
  if (gh > 0 && ga > 0) list.splice(2, 1);     // « Toude ekip make » déjà réglé : marché fermé
  if (!m.live) {
    const H = goalModel(m.lam.h * 0.45, m.lam.a * 0.45, 0, 0);
    list.splice(5, 0, { g: 'Mi-tan', n: 'Rezilta mi-tan', cols: 3, items: [['1', odd(H.h)], ['X', odd(H.d)], ['2', odd(H.a)]] });
    list.push({ g: 'Estatistik', n: 'Premye ekip ki make', cols: 3, items: [
      [m.home, odd((1 - pNone) * lh / (lh + la))], ['Pa gen gòl', odd(pNone)], [m.away, odd((1 - pNone) * la / (lh + la))]] });
  } else if (f > 0) {
    list.splice(1, 0, { g: 'Prensipal', n: 'Pwochen gòl', cols: 3, items: [
      [m.home, odd((1 - pNone) * lh / (lh + la))], ['Pa gen', odd(pNone)], [m.away, odd((1 - pNone) * la / (lh + la))]] });
  }
  return list;
}

export const PRE: Match[] = buildPre();
export const LIVE: Match[] = [];
/** Matchs terminés à régler (vidé par le moteur de règlement). */
export const ENDED: Match[] = [];
const LS_KEY = 'jc_live', STEP_MS = 4000, ROTATE_MS = 60e3;
let gens: Record<number, number> = {}, lastTick = Date.now();
const KEEP = ['min', 'score', 'set', 'pts', 'stats', 'done', 'doneAt', 'goals', 'setw', 'tp', 'ptlog'] as const;

export const leagueById = (id: string | null | undefined) => {
  if (!id) return null;
  for (const rg of REGIONS) for (const l of rg.leagues) if (l.id === id) return Object.assign({ region: rg.name, sport: rg.sport }, l);
  return null;
};
export const CONTINENTS: { id: ContId; name: string; flag: string }[] = [
  { id: 'eu', name: 'Ewòp', flag: 'eu' },
  { id: 'am', name: 'Amerik', flag: 'americas' },
  { id: 'int', name: 'Entènasyonal', flag: 'world' }
];
export interface LeagueRow { id: string; name: string; flag: string; region: string; cont: ContId; sport: SportId }
/** Toutes les compétitions, avec drapeau et continent. */
export const LEAGUES: LeagueRow[] = REGIONS.flatMap(r => r.leagues.map(l => ({
  id: l.id, name: l.name, flag: l.flag || r.flag, region: r.name, cont: r.cont, sport: r.sport })));
export const leagueRow = (id: string) => LEAGUES.find(l => l.id === id) || null;
/** Compétitions d'un sport groupées par continent (ordre de CONTINENTS). */
export const byContinent = (sport: SportId) => CONTINENTS
  .map(c => ({ ...c, leagues: LEAGUES.filter(l => l.sport === sport && l.cont === c.id) }))
  .filter(c => c.leagues.length);
/** Nombre de matchs par sport ou par compétition (pré-match ou direct). */
export const count = (live: boolean, key: 'sport' | 'lg', val: string) => (live ? LIVE : PRE).filter(m => m[key] === val).length;
export const find = (id: string | null | undefined) => (id && (PRE.find(m => m.id === id) || LIVE.find(m => m.id === id))) || null;

/** Fait avancer un match en direct d'un pas (1 minute ou 1 point), puis recalcule ses cotes.
    Simulation d'affichage : en production, l'état vient du flux du fournisseur. */
function finish(m: Match) { m.done = true; m.doneAt = Date.now(); ENDED.push(m); return 'end'; }
export function step(m: Match, quiet?: boolean): string | null {
  if (!m.live || m.done) return null;
  let ev: string | null = null;
  const sc = m.score as number[];
  if (m.sport === 'football') {
    const st = m.stats!;
    if (m.min >= 90) return finish(m);
    m.min++;
    if (Math.random() < m.lam.h / 90) { sc[0]++; st.sh++; m.goals += 'h'; ev = 'goal'; }
    else if (Math.random() < m.lam.a / 90) { sc[1]++; st.sh++; m.goals += 'a'; ev = 'goal'; }
    if (Math.random() < .08) st.co++;
    if (Math.random() < .03) st.ca++;
    if (Math.random() < .06) st.sh++;
  } else {
    const pts = m.pts as number[];
    const k = Math.random() < 0.5 + (m.q - 0.5) * 0.4 ? 0 : 1;
    pts[k]++; m.tp++;
    if (m.ptlog.length < 600) m.ptlog += k ? 'a' : 'h';
    const [x, y] = pts;
    if ((x >= 11 || y >= 11) && Math.abs(x - y) >= 2) {
      sc[x > y ? 0 : 1]++; m.setw += x > y ? 'h' : 'a'; m.pts = [0, 0]; ev = 'set';
      if (sc[0] >= 3 || sc[1] >= 3) ev = finish(m);
      else m.set = sc[0] + sc[1] + 1;
    }
  }
  if (!quiet) price(m);
  return ev;
}

/** Un pas pour tout le direct ; remplace les matchs finis depuis plus de 60 s. */
function tickAll(quiet?: boolean): LiveEvent[] {
  const events: LiveEvent[] = [];
  LIVE.forEach((m, k) => {
    if (m.done) {
      if (Date.now() - m.doneAt > ROTATE_MS) {
        gens[k] = (gens[k] || 0) + 1;
        LIVE[k] = liveMatch(k, gens[k]);
        events.push({ id: LIVE[k].id, ev: 'new', old: m.id });
      }
      return;
    }
    events.push({ id: m.id, ev: step(m, quiet) });
  });
  return events;
}
function saveLive() {
  const st: Record<string, Record<string, unknown>> = {};
  LIVE.forEach(m => { const o: Record<string, unknown> = {}; KEEP.forEach(f => { o[f] = m[f]; }); st[m.id] = o; });
  store.set(LS_KEY, { ts: lastTick, gens, st });
}

/** Reprise : mêmes matchs, même score qu'à la visite précédente, puis rattrapage du temps écoulé.
    Appelé une seule fois, côté navigateur (boot). */
export function restoreLive() {
  if (LIVE.length) return;
  const s = store.get<{ ts: number; gens: Record<number, number>; st: Record<string, Record<string, unknown>> } | null>(LS_KEY, null);
  gens = (s && s.gens) || {};
  SLOTS.forEach((_, k) => LIVE.push(liveMatch(k, gens[k] || 0)));
  if (s && s.st) LIVE.forEach(m => {
    const o = s.st[m.id]; if (!o) return;
    KEEP.forEach(f => { if (o[f] !== undefined) (m as any)[f] = JSON.parse(JSON.stringify(o[f])); });
  });
  const n = s && s.ts ? Math.max(0, Math.min(240, Math.floor((Date.now() - s.ts) / STEP_MS))) : 0;
  for (let i = 0; i < n; i++) tickAll(true);
  LIVE.forEach(price);
  lastTick = Date.now();
  saveLive();
}

/** Horloge unique du direct : émet « live » avec la liste des évènements. */
export function liveClock() {
  if (document.hidden) return;
  // Onglet resté caché : on rattrape les pas manqués sans les annoncer un par un
  const due = Math.max(1, Math.min(240, Math.floor((Date.now() - lastTick) / STEP_MS)));
  for (let i = 1; i < due; i++) tickAll(true);
  const events = tickAll(false);
  lastTick = Date.now();
  saveLive();
  if (events.length) emit('live', events);
}
export const LIVE_STEP_MS = STEP_MS;

/* ---------- Sélections : une clé unique par issue, partout (liste, détail, accueil) ---------- */
export const keyOf = (m: Match, market: string, pk: string) => m.id + '|' + market + '|' + pk;
/** Cote actuelle d'une sélection : nombre, 0 si le marché est fermé, null si la clé est inconnue.
    En production : appel serveur au moment du placement. */
export function quote(key: string): number | null {
  const p = String(key).split('|'); if (p.length !== 3) return null;
  const m = find(p[0]); if (!m || m.done) return 0;
  if (!m.live && m.kick <= Date.now()) return 0;          // coup d'envoi passé : pré-match fermé
  const mk = markets(m).find(x => x.n === p[1]); if (!mk) return 0;
  const it = mk.items.find(x => String(x[0]) === p[2]);
  return it ? it[1] : 0;
}
