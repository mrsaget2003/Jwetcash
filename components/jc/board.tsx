'use client';
/* ==========================================================================
   JwètCash — Tableau de paris (accueil, Espò, An dirèk)
   Un bloc par compétition : la barre de la compétition porte le nom des marchés,
   chaque match est une ligne : heure ou minute, équipes (+ score en direct),
   cotes en deux parties (issue · cote, barre de probabilité), « +N » marchés.
   Sous 460 px de bloc, les cotes passent sous les équipes, en pleine largeur.
   ========================================================================== */
import Link from 'next/link';
import { useLayoutEffect, useRef } from 'react';
import * as S from '@/lib/jc/slip';
import { CONTINENTS, keyOf, leagueRow } from '@/lib/jc/sportsbook';
import type { Match, OddGroup } from '@/lib/jc/sportsbook';
import { Flag, LeagueMark } from './flag';
import type { FlagCode } from './flag';
import { getLang, k } from '@/lib/jc/i18n';
import { useUI } from './ui';

export const COLS: Record<string, [string, string[]][]> = {
  football: [['Rezilta', ['1', 'X', '2']], ['Doub chans', ['1X', '12', 'X2']], ['Total gòl', ['Plis', 'Mwens']]],
  tt:       [['Ganyan', ['1', '2']], ['Andikap set', ['1 -1.5', '2 +1.5']], ['Total pwen', ['Plis', 'Mwens']]]
};
export const defaultHref = (m: Match) => (m.live ? '/live' : '/sports') + '?m=' + encodeURIComponent(m.id);

export interface BoardOpts { full?: boolean; fav?: Set<string>; onFav?: (id: string) => void; href?: (m: Match) => string; byCont?: boolean }

/** Sélection du coupon pour une issue d'un match. */
export function selOf(m: Match, market: string, pick: string, odd: number): S.Sel {
  return { key: keyOf(m, market, pick), matchId: m.id, league: `${m.region} • ${m.lgName}`, match: `${m.home} – ${m.away}`,
           pick, market, odd, time: m.live ? 'An dirèk' : m.day + ' ' + m.time };
}

/** Cote affichée : virgule décimale en français (2,15), point ailleurs. */
export const fmtOdd = (v: number) => getLang() === 'fr' ? v.toFixed(2).replace('.', ',') : v.toFixed(2);

/** Probabilités implicites d'un marché, ramenées à 100 % (marge retirée), en entiers. */
export const implied = (o: number[]) => {
  const inv = o.map(v => (v > 0 ? 1 / v : 0)), sum = inv.reduce((a, b) => a + b, 0) || 1;
  return inv.map(x => Math.round(x / sum * 100));
};

/** Bouton de cote : surligné s'il est dans le coupon, flèche ▲ / ▼ quand la cote bouge.
    Avec `tag`, bouton en deux parties : l'issue à gauche, la cote à droite dans un bloc foncé,
    et une fine barre dessous = probabilité implicite (`pct`). */
export function OddBtn({ m, market, pick, value, line, className = 'bo', label, children, tag, pct }:
  { m: Match; market: string; pick: string; value: number; line?: string; className?: string; label?: string; children?: React.ReactNode;
    tag?: string; pct?: number }) {
  const ui = useUI();
  const ref = useRef<HTMLButtonElement>(null);
  const prev = useRef(value);
  useLayoutEffect(() => {
    const b = ref.current, cur = prev.current;
    prev.current = value;
    if (!b || Math.abs(value - cur) < 0.005) return;
    b.classList.remove('up', 'down'); void b.offsetWidth;
    b.classList.add(value > cur ? 'up' : 'down');
  }, [value]);
  const key = keyOf(m, market, pick);
  const aria = label || `${m.home} – ${m.away} · ${k(market)} ${k(pick)} · ${k('kòt')} ${fmtOdd(value)}`
    + (pct != null ? ` · ${k('pwobabilite {p} %', { p: pct })}` : '');
  const body = children ?? (tag != null
    ? <><span className="bo-k">{tag}</span>
        <span className="bo-v">{m.done ? <i className="fa-solid fa-lock" aria-hidden="true" /> : fmtOdd(value)}</span>
        {pct != null && !m.done && <span className="bo-p" style={{ '--p': pct + '%' } as React.CSSProperties} aria-hidden="true" />}</>
    : <>{line ? <small>{line}</small> : null}{fmtOdd(value)}</>);
  return (
    <button ref={ref} type="button" className={className + (tag != null ? ' bo2' : '') + (S.has(key) ? ' is-sel' : '')} disabled={m.done}
      aria-label={aria} title={pct != null && !m.done ? k('Pwobabilite {p} %', { p: pct }) : undefined}
      onClick={() => ui.pickOdd(selOf(m, market, pick, value))}>
      {body}
    </button>
  );
}

export function When({ m }: { m: Match }) {
  if (!m.live) return <><b>{m.time}</b><small>{k(m.day + '@d')}</small></>;
  if (m.done) return <b className="lv-end">{k('Fini')}</b>;
  return m.sport === 'tt'
    ? <><b className="lv-min">Set {m.set}</b><small>{m.pts![0]}–{m.pts![1]}</small></>
    : <><b className="lv-min">{m.min}&apos;</b><small>{k(m.min <= 45 ? '1ye mi-tan@d' : '2yèm mi-tan@d')}</small></>;
}

/** Score qui « saute » quand il change. */
export function Score({ v, className = 'sc' }: { v: number; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const prev = useRef(v);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prev.current === v) return;
    prev.current = v;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }, [v]);
  return <b ref={ref} className={className}>{v}</b>;
}

/** Libellé court d'une issue dans le bouton : 1 · X · 2, 1X…, « + 2,5 » / « − 2,5 » pour les totaux. */
function tagOf(g: OddGroup, gi: number, i: number) {
  if (gi !== 2) return k(String(g.cols[i]));
  const ln = String(g.cols[i]).replace(/^[+-]/, '');
  const n = getLang() === 'fr' ? ln.replace('.', ',') : ln;
  return (i === 0 ? '+ ' : '− ') + n;
}

function Group({ m, g, gi }: { m: Match; g: OddGroup; gi: number }) {
  const pc = implied(g.o);
  return (
    <div className={`bt-g bt-g${gi + 1} n${g.o.length}`}>
      {g.o.map((v, i) => (
        <OddBtn key={g.picks[i]} m={m} market={g.market} pick={g.picks[i]} value={v} tag={tagOf(g, gi, i)} pct={pc[i]} />
      ))}
    </div>
  );
}

export function Row({ m, o = {} }: { m: Match; o?: BoardOpts }) {
  const groups = o.full ? [m.g1, m.g2, m.g3] : [m.g1];
  const on = !!o.fav?.has(m.id);
  const href = (o.href || defaultHref)(m);
  return (
    <div className={'bt-row' + (m.live ? ' is-live' : '') + (m.done ? ' is-done' : '')} data-mid={m.id}>
      {o.fav && (
        <button type="button" className={'bt-fav' + (on ? ' is-on' : '')} aria-pressed={on}
          aria-label={k(on ? 'Retire {m} nan favori' : 'Ajoute {m} nan favori', { m: `${m.home} – ${m.away}` })} onClick={() => o.onFav?.(m.id)}>
          <i className={`fa-${on ? 'solid' : 'regular'} fa-star`} /></button>
      )}
      <div className="bt-when"><When m={m} /></div>
      <Link className="bt-teams" href={href}>
        <span className="tm"><span className="nm">{m.home}</span>{m.score && <Score v={m.score[0]} />}</span>
        <span className="tm"><span className="nm">{m.away}</span>{m.score && <Score v={m.score[1]} />}</span>
      </Link>
      {groups.map((g, gi) => <Group key={gi} m={m} g={g} gi={gi} />)}
      <Link className="bt-more" href={href} aria-label={k('{n} mache pou {m}', { n: m.nMarkets, m: `${m.home} – ${m.away}` })}>+{m.nMarkets}</Link>
    </div>
  );
}

export function Block({ ms, o = {} }: { ms: Match[]; o?: BoardOpts }) {
  const f = ms[0], cols = COLS[f.sport];
  const lgOn = !!o.fav?.has('lg:' + f.lg);
  return (
    <section className={'bt' + (o.full ? ' is-full' : '') + (o.fav ? ' has-fav' : '')} data-sport={f.sport} aria-label={f.lgName}>
      <header className="bt-lg">
        <div className="bt-lgname">
          {o.fav
            ? <button type="button" className={'bt-fav' + (lgOn ? ' is-on' : '')} aria-pressed={lgOn} aria-label={`${k('Favori')} : ${f.lgName}`}
                onClick={() => o.onFav?.('lg:' + f.lg)}><i className={`fa-${lgOn ? 'solid' : 'regular'} fa-star`} /></button>
            : null}
          <LeagueMark id={f.lg} flag={(leagueRow(f.lg)?.flag || 'world') as FlagCode} size={18} />
          <b>{f.lgName}</b><span>{k(f.region)}</span>
        </div>
        {cols.slice(0, o.full ? 3 : 1).map(([t], gi) => (
          <div key={gi} className={`bt-g bt-g${gi + 1} bt-mk`}><span>{k(t)}</span></div>
        ))}
        <span className="bt-more" aria-hidden="true" />
      </header>
      {ms.map(m => <Row key={m.id} m={m} o={o} />)}
    </section>
  );
}

/** Matchs regroupés par compétition, dans l'ordre d'arrivée ;
    avec byCont, d'abord par continent ([drapeau] Ewòp, puis ses championnats). */
export function Groups({ ms, o }: { ms: Match[]; o?: BoardOpts }) {
  const by = new Map<string, Match[]>();
  ms.forEach(m => { if (!by.has(m.lg)) by.set(m.lg, []); by.get(m.lg)!.push(m); });
  const blocks = [...by.entries()];
  if (!o?.byCont) return <>{blocks.map(([lg, g]) => <Block key={lg} ms={g} o={o} />)}</>;
  return <>{CONTINENTS.map(c => {
    const mine = blocks.filter(([lg]) => leagueRow(lg)?.cont === c.id);
    if (!mine.length) return null;
    const n = mine.reduce((a, [, g]) => a + g.length, 0);
    return (
      <section key={c.id} className="cont" aria-label={k(c.name)}>
        <h2 className="cont-head"><Flag code={c.flag as FlagCode} size={22} /><span>{k(c.name)}</span><b className="n">{n}</b></h2>
        {mine.map(([lg, g]) => <Block key={lg} ms={g} o={o} />)}
      </section>
    );
  })}</>;
}
