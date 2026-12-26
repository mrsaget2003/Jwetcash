'use client';
/* ==========================================================================
   JwètCash — Paryaj espò : pré-match (/sports) et an dirèk (/live)
   Foutbòl + Tenis de tab · tableau par compétition · détail des marchés.
   L'URL porte l'état : ?sport=tt, ?lg=<championnat>, ?m=<match>.
   ========================================================================== */
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Fragment, useEffect, useRef, useState } from 'react';
import { on, store } from '@/lib/jc/core';
import * as S from '@/lib/jc/slip';
import { LIVE, PRE, SPORTS, byContinent, count, find, leagueById, markets } from '@/lib/jc/sportsbook';
import type { LiveEvent, Match, SportId } from '@/lib/jc/sportsbook';
import { Groups, OddBtn } from './board';
import { Flag, LeagueMark } from './flag';
import type { FlagCode } from './flag';
import { SlipColumn } from './slip';
import { k } from '@/lib/jc/i18n';
import { EmptyArt, Ic, useJC, useUI } from './ui';

const leaguesOf = (sp: SportId) => byContinent(sp).flatMap(c => c.leagues);
const onKey = (e: React.KeyboardEvent<HTMLElement>) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); }
};

export function SportsView({ mode }: { mode: 'pre' | 'live' }) {
  useJC();
  const ui = useUI();
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const live = mode === 'live';
  const ALL = live ? LIVE : PRE;

  /* ---------- État depuis l'URL ---------- */
  const lgParam = leagueById(params.get('lg'));
  const detailM: Match | null = find(params.get('m'));
  const sport: SportId = detailM ? detailM.sport : lgParam ? lgParam.sport : params.get('sport') === 'tt' ? 'tt' : 'football';
  const league = lgParam ? lgParam.id : null;

  const [qIn, setQIn] = useState('');
  const [q, setQ] = useState('');
  const [fav, setFav] = useState<Set<string>>(() => new Set(store.get<string[]>('jc_fav', [])));

  const url = (p: Record<string, string | null>) => {
    const sp = new URLSearchParams();
    Object.entries(p).forEach(([key, v]) => { if (v) sp.set(key, v); });
    const s = sp.toString();
    return path + (s ? '?' + s : '');
  };
  const listParams = () => ({ sport: league ? null : sport === 'tt' ? 'tt' : null, lg: league });
  const href = (m: Match) => url({ ...listParams(), m: m.id });

  const go = (p: Record<string, string | null>) => { setQ(''); setQIn(''); router.replace(url(p), { scroll: false }); };
  const pickSport = (sp: SportId) => go({ sport: sp === 'tt' ? 'tt' : null });
  const pickLeague = (id: string | null) => go(id ? { lg: id } : { sport: sport === 'tt' ? 'tt' : null });
  const closeMatch = () => router.replace(url(listParams()), { scroll: false });

  /* Recherche : 220 ms après la frappe, on ferme le détail. */
  useEffect(() => {
    const tm = setTimeout(() => {
      const v = qIn.trim();
      setQ(v);
      if (v && params.get('m')) router.replace(url(listParams()), { scroll: false });
    }, 220);
    return () => clearTimeout(tm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIn]);

  /* Ouverture d'un match : retour en haut. */
  const detailId = detailM?.id || '';
  useEffect(() => { if (detailId) window.scrollTo({ top: 0, behavior: 'smooth' }); }, [detailId]);

  /* Gòl! sur un match suivi (favori ou dans le coupon). */
  const favRef = useRef(fav);
  useEffect(() => { favRef.current = fav; }, [fav]);
  useEffect(() => {
    if (!live) return;
    return on('live', (events: LiveEvent[]) => events.forEach(({ id, ev }) => {
      if (ev !== 'goal') return;
      const m = find(id); if (!m || !m.score) return;
      const f = favRef.current;
      if (f.has(m.id) || f.has('lg:' + m.lg) || S.state.items.some(i => i.matchId === m.id))
        ui.toast('info', k('Gòl!'), `${m.home} ${m.score[0]} – ${m.score[1]} ${m.away} (${m.min}')`);
    }));
  }, [live, ui]);

  const toggleFav = (id: string) => {
    const next = new Set(fav);
    if (next.has(id)) next.delete(id); else next.add(id);
    setFav(next); store.set('jc_fav', [...next]);
    ui.toast('ok', k('Favori'), k(next.has(id) ? 'Ajoute nan favori ou.' : 'Retire nan favori ou.'));
  };

  /* ---------- Liste filtrée, favoris en tête ---------- */
  let ms = ALL.filter(m => m.sport === sport);
  if (league) ms = ms.filter(m => m.lg === league);
  if (q) { const ql = q.toLowerCase(); ms = ALL.filter(m => (m.home + ' ' + m.away + ' ' + m.lgName).toLowerCase().includes(ql)); }
  const rank = (m: Match) => fav.has(m.id) || fav.has('lg:' + m.lg) ? 0 : 1;
  ms = ms.slice().sort((x, y) => rank(x) - rank(y));

  const sp = SPORTS.find(s => s.id === sport)!;
  const chips = leaguesOf(sport).filter(l => count(live, 'lg', l.id));

  return (
    <div className="layout layout-3">
      <aside className="side-col sticky-col">
        <div className="side">
          <div className="side-search">
            <div className="inp-ic">
              <input className="inp" id="sbSearch" type="search" placeholder={k('Chèche yon ekip oswa yon jwè')} aria-label={k('Chèche yon ekip')}
                value={qIn} onChange={e => setQIn(e.target.value)} />
              <i className="fa-solid fa-magnifying-glass" />
            </div>
          </div>
          <div className="side-toggle">
            <Link className={live ? 'is-on' : ''} href="/live">{k('An dirèk')} <span className="n">{LIVE.length}</span></Link>
            <Link className={live ? '' : 'is-on'} href="/sports">{k('Pwochen')} <span className="n">{PRE.length}</span></Link>
          </div>
          <div className="side-item" role="button" tabIndex={0} onKeyDown={onKey}
            onClick={() => ui.toast('info', k('Favori'), fav.size ? k('{n} favori anrejistre.', { n: fav.size }) : k('Ou poko gen favori. Ajoute youn ak zetwal la.'))}>
            <i className="fa-solid fa-star lead fav" /> {k('Favori')} <span className="n">{fav.size}</span></div>
          {SPORTS.map(s => {
            const open = s.id === sport;
            return (
              <Fragment key={s.id}>
                <div className={'side-item' + (open ? ' is-open' : '')} role="button" tabIndex={0} aria-expanded={open}
                  onKeyDown={onKey} onClick={() => pickSport(s.id)}>
                  <Ic n={s.icon + ' lead'} /> {k(s.name)}
                  <span className="n">{count(live, 'sport', s.id)}</span>
                  <i className="fa-solid fa-chevron-down caret" />
                </div>
                <div className={'side-sub' + (open ? ' is-open' : '')}>
                  <a href="#" className={'lg' + (!league && open ? ' is-on' : '')} onClick={e => { e.preventDefault(); if (open) pickLeague(null); else pickSport(s.id); }}>
                    {k('Tout {s}', { s: k(s.name).toLowerCase() })} <span className="n">{count(live, 'sport', s.id)}</span></a>
                  {byContinent(s.id).map(c => {
                    const ls = c.leagues.filter(l => count(live, 'lg', l.id));
                    if (!ls.length) return null;
                    return (
                      <Fragment key={c.id}>
                        <span className="side-cont"><Flag code={c.flag as FlagCode} size={16} />{k(c.name)}
                          <span className="n">{ls.reduce((a, l) => a + count(live, 'lg', l.id), 0)}</span></span>
                        {ls.map(l => (
                          <a key={l.id} href="#" className={'lg' + (league === l.id ? ' is-on' : '')} onClick={e => { e.preventDefault(); pickLeague(l.id); }}>
                            <LeagueMark id={l.id} flag={l.flag as FlagCode} />{l.name}<span className="n">{count(live, 'lg', l.id)}</span></a>
                        ))}
                      </Fragment>
                    );
                  })}
                </div>
              </Fragment>
            );
          })}
        </div>
      </aside>

      <div id="sbMain">
        {detailM ? <Detail key={detailM.id} m={detailM} onClose={closeMatch} /> : (
          <>
            {q ? <p className="cat-count"><b>{ms.length}</b> {k('rezilta pou « {q} »', { q })}</p> : (
              <>
                <div className="sport-tabs" role="tablist" aria-label={k('Espò')}>
                  {SPORTS.map(s => (
                    <button key={s.id} type="button" className={'pill' + (s.id === sport ? ' is-on' : '')} role="tab"
                      aria-selected={s.id === sport} onClick={() => pickSport(s.id)}>
                      <Ic n={s.icon} /><span>{k(s.name)}</span>
                      <b className="n">{count(live, 'sport', s.id)}</b></button>
                  ))}
                </div>
                {chips.length >= 2 && (
                  <div className="lg-chips" role="list" aria-label={k('Chanpyona')}>
                    <a href="#" className={'chip' + (!league ? ' is-on' : '')} role="listitem" onClick={e => { e.preventDefault(); pickLeague(null); }}>{k('Tout')}</a>
                    {chips.map(l => <a key={l.id} href="#" className={'chip' + (league === l.id ? ' is-on' : '')} role="listitem"
                      onClick={e => { e.preventDefault(); pickLeague(l.id); }}><LeagueMark id={l.id} flag={l.flag as FlagCode} />{l.name}</a>)}
                  </div>
                )}
              </>
            )}
            {ms.length ? <Groups ms={ms} o={{ full: true, fav, onFav: toggleFav, href, byCont: !league && !q }} /> : (
              <div className="empty"><EmptyArt n="search" />
                <p>{k(live ? 'Pa gen match an dirèk pou kounye a.' : 'Pa gen match ki koresponn.')}<br />
                  {k('Eseye yon lòt rechèch oswa yon lòt chanpyona.')}</p>
                <button type="button" className="btn btn-ghost" onClick={() => go({ sport: sport === 'tt' ? 'tt' : null })}>{k('Montre tout match yo')}</button></div>
            )}
          </>
        )}
      </div>
      <SlipColumn />
    </div>
  );
}

/* ================= DÉTAIL D'UN MATCH ================= */
function Detail({ m, onClose }: { m: Match; onClose: () => void }) {
  const [grp, setGrp] = useState('all');
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const mk = markets(m);
  const groups = [...new Set(mk.map(x => x.g))];
  const sub = !m.live ? k(m.day) + ' · ' + m.time
    : m.done ? k('Match la fini')
    : m.sport === 'tt' ? `Set ${m.set} · ${m.pts![0]}–${m.pts![1]}` : `${m.min}' · ${k('an dirèk')}`;
  const flip = (n: string) => setClosed(c => { const x = new Set(c); if (x.has(n)) x.delete(n); else x.add(n); return x; });
  return (
    <>
      <div className="md-head">
        <div className="md-top">
          <button type="button" className="back" onClick={onClose}><Ic n="fa-chevron-left" /> {k('Retounen')}</button>
          <span className="md-lg">{k(m.region)} · {m.lgName}</span>
          {m.live && !m.done && <span className="badge badge-live row-end">{k('An dirèk')}</span>}
        </div>
        <div className="md-score">
          <div className="md-team"><b>{m.home}</b></div>
          <div className="md-vs mono">{m.score ? `${m.score[0]} – ${m.score[1]}` : 'VS'}<small>{sub}</small></div>
          <div className="md-team"><b>{m.away}</b></div>
        </div>
        {m.live && m.stats && (
          <div className="lv-stats center">
            <span>{k('Tir')} <b>{m.stats.sh}</b></span><span>{k('Kòne')} <b>{m.stats.co}</b></span>
            <span>{k('Kat')} <b>{m.stats.ca}</b></span><span>{k('Posesyon')} <b>{m.stats.pos}%</b></span></div>
        )}
      </div>

      <div className="md-tabs" role="tablist">
        <button type="button" className={'chip' + (grp === 'all' ? ' is-on' : '')} role="tab" onClick={() => setGrp('all')}>{k('Tout')} ({mk.length})</button>
        {groups.map(g => <button key={g} type="button" className={'chip' + (grp === g ? ' is-on' : '')} role="tab" onClick={() => setGrp(g)}>{k(g)}</button>)}
      </div>

      <div id="mkList">
        {mk.map(x => {
          const isClosed = closed.has(x.n);
          return (
            <div key={x.n} className="mk" hidden={!(grp === 'all' || x.g === grp)}>
              <div className={'mk-head' + (isClosed ? ' is-closed' : '')} role="button" tabIndex={0} aria-expanded={!isClosed}
                onClick={() => flip(x.n)} onKeyDown={onKey}>
                <i className="fa-solid fa-chevron-down c" /> {k(x.n)}
                <span className="n">{k('{n} opsyon', { n: x.items.length })}</span>
              </div>
              <div className={`mk-body mk-${x.cols}` + (isClosed ? ' is-closed' : '')}>
                {x.items.map(it => (
                  <OddBtn key={String(it[0])} m={m} market={x.n} pick={String(it[0])} value={it[1]} className="odd-wide"
                    label={`${m.home} – ${m.away} · ${k(x.n)} ${k(String(it[0]))} · ${k('kòt')} ${it[1].toFixed(2)}`}>
                    <small>{k(String(it[0]))}</small><b className="mono">{it[1].toFixed(2)}</b>
                  </OddBtn>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
