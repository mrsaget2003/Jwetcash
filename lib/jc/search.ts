/* JwètCash — Recherche rapide : matchs (direct + à venir), championnats, jeux. */
import { GAMES } from './data';
import { LIVE, PRE, REGIONS } from './sportsbook';

export interface Hit { i: string; t: string; k: string; href: string }
const norm = (t: string) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function searchAll(raw: string): Hit[] {
  const q = norm(raw.trim());
  if (q.length < 2) return [];
  const out: Hit[] = [];
  LIVE.concat(PRE).forEach(m => {
    if (norm(m.home + ' ' + m.away + ' ' + m.lgName).includes(q))
      out.push({ i: m.sport === 'tt' ? 'jc-table-tennis' : 'jc-football', t: `${m.home} – ${m.away}`,
                 k: m.live ? 'An dirèk' : m.lgName, href: (m.live ? '/live' : '/sports') + '?m=' + encodeURIComponent(m.id) });
  });
  REGIONS.forEach(r => r.leagues.forEach(l => {
    if (norm(l.name).includes(q)) out.push({ i: 'bx bxs-trophy', t: l.name, k: 'Chanpyona', href: '/sports?lg=' + l.id });
  }));
  GAMES.forEach(g => {
    if (norm(g.name).includes(q)) out.push({ i: g.icon, t: g.name, k: 'Jwèt rapid', href: '/games?g=' + g.id });
  });
  return out.slice(0, 8);
}
