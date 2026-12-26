/* ==========================================================================
   JwètCash — Drapeaux ronds (style des drapeaux de public/images/flags).
   Un fichier PNG déposé dans public/images/flags/<code>.png et ajouté à FILES
   remplace le dessin SVG ci-dessous (ex. drapeaux du pack Flaticon).
   ========================================================================== */
import type { ReactNode } from 'react';

export type FlagCode =
  | 'ht' | 'fr' | 'es' | 'us' | 'gb-eng' | 'it' | 'de' | 'eu' | 'br' | 'world' | 'americas';

/** Fichiers présents dans public/images/flags (64 × 64, ronds). */
const FILES: Partial<Record<FlagCode, string>> = {
  ht: 'ht.png', fr: 'fr.png', es: 'es.png', us: 'en-us.png', de: 'de.png'
};

/** Écussons de compétition (public/images/leagues/<id>.webp, 96 × 96, fond blanc). */
const LEAGUE_LOGOS: Record<string, true> = { l1: true, lal: true, bun: true, epl: true };

/** Écusson de la compétition s'il existe, sinon le drapeau de son pays. */
export function LeagueMark({ id, flag, size = 16 }: { id: string; flag: FlagCode; size?: number }) {
  if (LEAGUE_LOGOS[id]) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="flag-r lg-logo" src={'/images/leagues/' + id + '.webp'} width={size} height={size} alt="" aria-hidden="true" decoding="async" />;
  }
  return <Flag code={flag} size={size} />;
}

/* Dessins de repli, dans un cercle de 32 × 32. */
const tri = (a: string, b: string, c: string, vertical = true) => vertical
  ? <><rect width="11" height="32" fill={a} /><rect x="11" width="10" height="32" fill={b} /><rect x="21" width="11" height="32" fill={c} /></>
  : <><rect width="32" height="11" fill={a} /><rect y="11" width="32" height="10" fill={b} /><rect y="21" width="32" height="11" fill={c} /></>;

const stars = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return <circle key={i} cx={16 + Math.cos(a) * 9} cy={16 + Math.sin(a) * 9} r="1.7" fill="#FFCC00" />;
});

const ART: Record<FlagCode, ReactNode> = {
  ht: <><rect width="32" height="16" fill="#00209F" /><rect y="16" width="32" height="16" fill="#D21034" /></>,
  fr: tri('#002395', '#FFFFFF', '#ED2939'),
  es: <><rect width="32" height="32" fill="#AA151B" /><rect y="8" width="32" height="16" fill="#F1BF00" /></>,
  us: <><rect width="32" height="32" fill="#B22234" />{[1, 3, 5, 7, 9, 11].map(i => <rect key={i} y={i * 2.46} width="32" height="2.46" fill="#fff" />)}<rect width="15" height="17" fill="#3C3B6E" /></>,
  'gb-eng': <><rect width="32" height="32" fill="#fff" /><rect x="13" width="6" height="32" fill="#CE1124" /><rect y="13" width="32" height="6" fill="#CE1124" /></>,
  it: tri('#009246', '#FFFFFF', '#CE2B37'),
  de: tri('#000000', '#DD0000', '#FFCE00', false),
  eu: <><rect width="32" height="32" fill="#003399" />{stars}</>,
  br: <><rect width="32" height="32" fill="#009C3B" /><path d="M16 5 29 16 16 27 3 16z" fill="#FFDF00" /><circle cx="16" cy="16" r="6" fill="#002776" /></>,
  world: <><rect width="32" height="32" fill="#2E9C94" /><circle cx="16" cy="16" r="9" fill="none" stroke="#fff" strokeWidth="1.6" /><ellipse cx="16" cy="16" rx="4" ry="9" fill="none" stroke="#fff" strokeWidth="1.6" /><path d="M7 16h18" stroke="#fff" strokeWidth="1.6" /></>,
  americas: <><rect width="32" height="32" fill="#24465C" /><path d="M11 7c3-1 6 0 7 2s-1 3-3 4-1 3 1 4 3 3 2 5-2 4-4 4c1-2 0-4-2-5s-3-3-2-5-2-3-2-5 1-3 3-4z" fill="#2E9C94" /></>
};

export function Flag({ code, size = 20, label }: { code: FlagCode; size?: number; label?: string }) {
  const file = FILES[code];
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
  if (file) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="flag-r" src={'/images/flags/' + file} width={size} height={size} alt={label || ''} aria-hidden={label ? undefined : true} decoding="async" />;
  }
  const id = 'fc-' + code;
  return (
    <svg className="flag-r" width={size} height={size} viewBox="0 0 32 32" {...a11y}>
      <defs><clipPath id={id}><circle cx="16" cy="16" r="16" /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{ART[code]}</g>
    </svg>
  );
}
