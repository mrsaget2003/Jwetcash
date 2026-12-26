'use client';
/* ==========================================================================
   JwètCash — Accueil · « tableau de paris »
   Bannières promo, tuiles de catégorie (mobile), direct, gros matchs, multiple du
   jour, tenis de tab, jeux rapides, promotions.
   ========================================================================== */
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LIMITS, jcImg } from '@/lib/jc/core';
import { GAMES } from '@/lib/jc/data';
import type { GameInfo } from '@/lib/jc/data';
import { k, t } from '@/lib/jc/i18n';
import * as S from '@/lib/jc/slip';
import { LIVE, PRE, keyOf, quote } from '@/lib/jc/sportsbook';
import type { Match } from '@/lib/jc/sportsbook';
import { Groups } from './board';
import { OpenBtn, catItems } from './shell';
import { SlipColumn } from './slip';
import { EmptyArt, Ic, useJC, useUI } from './ui';

/* ---------- Bannières (public/images/banner) : titre, phrase et action posés sur un fondu en bas ---------- */
const BANNERS: { img: string; alt: string; t: string; icon?: string; title?: string; cta: () => React.ReactNode }[] = [
  { img: 'banner/bonis-premye-depo.webp', alt: 'Bonis sou premye depo jounen an',
    t: '+10 % jiska 2 500 G, kredite sou balans bonis ou.',
    cta: () => <OpenBtn id="mDeposit" className="btn btn-accent btn-sm">{k('Fè yon depo')}</OpenBtn> },
  { img: 'banner/8-lig-paryaj-gratis.webp', alt: 'Paryaj gratis sou 8 pi gwo lig yo',
    t: 'Parye 500 G sou youn nan 8 pi gwo lig yo, resevwa 250 G gratis',
    cta: () => <Link className="btn btn-accent btn-sm" href="/sports">{k('Wè match yo')}</Link> },
  { img: '', icon: 'jc-avyate', alt: 'Avyatè', title: 'Avyatè',
    t: 'Avyon an dekole, miltiplikatè a monte. Kach avan li vole ale.',
    cta: () => <Link className="btn btn-accent btn-sm" href="/games?g=crash">{k('Jwe Avyatè')}</Link> }
];

function Banner({ b, i, on }: { b: typeof BANNERS[number]; i: number; on: boolean }) {
  const [broken, setBroken] = useState(false);
  const plain = !b.img || broken;
  return (
    <figure className={'bn' + (plain ? ' bn-plain' : '') + (on ? ' is-on' : '')} aria-roledescription="slide"
      aria-label={`${i + 1} / ${BANNERS.length}`} aria-hidden={!on}>
      <div className="bn-art">
        {b.img && !broken && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={jcImg(b.img)} alt={k(b.alt)} width={1920} height={1080} loading={i ? 'lazy' : undefined}
            fetchPriority={i ? undefined : 'high'} decoding="async" onError={() => setBroken(true)} />
        )}
        <span className="bn-plainart" aria-hidden="true"><Ic n={b.icon || 'bx bxs-gift'} /></span>
      </div>
      <figcaption className="bn-bar">
        <h2 className="bn-t">{b.title ? k(b.title) : k(b.alt)}</h2>
        <span className="bn-d">{k(b.t)}</span>
        {b.cta()}
      </figcaption>
    </figure>
  );
}

/* Carrousel : glissement, points, pause au survol / onglet caché, balayage > 44 px. */
function Banners() {
  const [idx, setIdx] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const x0 = useRef<number | null>(null);
  const go = useCallback((k: number) => setIdx((k + BANNERS.length) % BANNERS.length), []);
  const stop = () => clearInterval(timer.current);
  const start = useCallback(() => {
    clearInterval(timer.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer.current = setInterval(() => setIdx(i => (i + 1) % BANNERS.length), 6500);
  }, []);
  useEffect(() => {
    start();
    const onVis = () => document.hidden ? clearInterval(timer.current) : start();
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(timer.current); document.removeEventListener('visibilitychange', onVis); };
  }, [start]);
  return (
    <section className="banners" id="banners" aria-roledescription="carousel" aria-label={k('Pwomosyon')}
      onMouseEnter={stop} onMouseLeave={start}
      onTouchStart={e => { x0.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        if (x0.current === null) return;
        const dx = e.changedTouches[0].clientX - x0.current;
        if (Math.abs(dx) > 44) { go(idx + (dx < 0 ? 1 : -1)); start(); }
        x0.current = null;
      }}>
      <div className="bn-track" style={{ transform: `translateX(-${idx * 100}%)` }}>
        {BANNERS.map((b, i) => <Banner key={i} b={b} i={i} on={i === idx} />)}
      </div>
      <div className="bn-dots" role="tablist">
        {BANNERS.map((b, i) => <button key={i} type="button" role="tab" aria-label={k(b.alt)} aria-selected={i === idx}
          onClick={() => { go(i); start(); }} />)}
      </div>
    </section>
  );
}

const liveN = (sport?: string) => LIVE.filter(m => !m.done && (!sport || m.sport === sport)).length;

/* ---------- Catégories (mobile, sous la bannière) : tuiles icône au-dessus du libellé,
   défilement horizontal et chevron qui avance d'un écran. Sur bureau, la bande du haut les porte. ---------- */
function CatStrip() {
  const track = useRef<HTMLDivElement>(null);
  const [end, setEnd] = useState(false);
  const sync = useCallback(() => {
    const el = track.current;
    if (el) setEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);
  useEffect(() => {
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [sync]);
  const next = () => {
    const el = track.current;
    if (!el) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: el.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth' });
  };
  const items = catItems('other', liveN()).filter(c => c.id !== 'home')
    .map(c => c.id === 'sports' ? { ...c, label: k('Tout espò yo') } : c);
  return (
    <nav className={'cat-strip' + (end ? ' at-end' : '')} aria-label={k('Kategori')}>
      <div className="cs-track" ref={track} onScroll={sync}>
        {items.map(c => (
          <Link key={c.id} className={'cs-tile' + (c.id === 'live' ? ' is-live' : '')} href={c.href}>
            <span className="cs-ic"><Ic n={c.icon} /></span>
            <span className="cs-lb">{c.label}</span>
            {c.n ? <b className="cs-n">{c.n}</b> : null}
          </Link>
        ))}
      </div>
      <button type="button" className="cs-next" onClick={next} aria-label={k('Plis kategori')} tabIndex={end ? -1 : 0}>
        <Ic n="fa-chevron-right" /></button>
    </nav>
  );
}

function Head({ k, href, extra, ic }: { k: string; href?: string; extra?: React.ReactNode; ic?: string }) {
  return (
    <div className="sec-head">
      <h2>{ic && <Ic n={ic} />}<span>{t(k)}</span>{extra}</h2>
      {href && <Link className="more" href={href}><span>{t('cta.seeall')}</span> <Ic n="fa-chevron-right" /></Link>}
    </div>
  );
}

function Board({ list, empty }: { list: Match[]; empty: string }) {
  return list.length ? <Groups ms={list} o={{}} />
    : <p className="empty-line"><EmptyArt n="calendar" small /> {empty}</p>;
}

/* ---------- Multiple du jour : favoris raisonnables de 4 matchs différents ---------- */
type Leg = S.Sel & { label: string };
function dailyMulti(): Leg[] {
  const out: Leg[] = [], seen = new Set<string>();
  PRE.filter(m => m.sport === 'football' && m.dayOff <= 1).forEach(m => {
    if (out.length >= 4 || seen.has(m.lg)) return;
    const g = m.g1, i = g.o[0] <= g.o[2] ? 0 : 2;
    if (g.o[i] < 1.3 || g.o[i] > 2.3) return;
    seen.add(m.lg);
    out.push({ key: keyOf(m, g.market, g.picks[i]), matchId: m.id, league: m.region + ' • ' + m.lgName,
               match: m.home + ' – ' + m.away, pick: g.picks[i], market: g.market, odd: g.o[i],
               time: m.day + ' ' + m.time, label: i === 0 ? m.home : m.away });
  });
  return out;
}
const ladderPct = (n: number) => { let p = 0; LIMITS.BONUS_LADDER.forEach(x => { if (n >= x.n) p = x.p; }); return p; };

function Multi() {
  const ui = useUI();
  const legs = dailyMulti();
  if (legs.length < 2) return null;
  const tot = legs.reduce((p, l) => p * l.odd, 1), pct = ladderPct(legs.length);
  const add = () => {
    const fresh = legs.map(l => { const q = quote(l.key); return q != null && q > 1 ? { ...l, odd: q } : l; });
    S.load(fresh.map(({ label: _label, ...l }) => l));
    if (S.state.mode !== 'multi') S.setMode('multi');
    ui.toast('ok', t('sec.multi'), k('{n} seleksyon ajoute nan koupon an.', { n: fresh.length }));
    if (window.innerWidth <= 1180) ui.openSheet();
  };
  return (
    <div className="multi">
      <ol className="multi-legs">{legs.map(l => (
        <li key={l.key}>
          <span className="ml-match">{l.match}<small>{k(l.league)} · {k(l.time)}</small></span>
          <span className="ml-pick">{l.label}</span><b className="mono">{l.odd.toFixed(2)}</b></li>))}</ol>
      <div className="multi-foot">
        <span>{k('Kòt total')} <b className="mono">{tot.toFixed(2)}</b></span>
        <span>{k('Bonis miltip')} <b className="mono">+{pct} %</b></span>
        <button type="button" className="btn btn-accent" onClick={add}>{k('Mete l nan koupon')}</button>
      </div>
    </div>
  );
}

const BIG = ['ucl', 'epl', 'lal', 'sea', 'bun', 'l1'];

/* Konpetisyon popilè : boutons image (public/images/championnat, remplaçables par un fichier du même nom). */
const COMPS: { lg: string; img?: string; name: string }[] = [
  { lg: 'ucl', img: 'champions-league', name: 'Ligue des Champions' },
  { lg: 'epl', img: 'premier-league', name: 'Premier League' },
  { lg: 'lal', img: 'laliga', name: 'LaLiga' },
  { lg: 'sea', img: 'serie-a', name: 'Serie A' },
  { lg: 'bun', img: 'bundesliga', name: 'Bundesliga' },
  { lg: 'l1', img: 'ligue-1', name: 'Ligue 1' }
];
function Comps() {
  return (
    <div className="comps" role="list">
      {COMPS.map(c => {
        const n = PRE.filter(m => m.lg === c.lg).length;
        return (
          <Link key={c.lg} className="comp" role="listitem" href={'/sports?lg=' + c.lg}
            aria-label={`${c.name} · ${k('{n} match', { n })}`} title={c.name}>
            {c.img
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={'/images/championnat/' + c.img + '.webp'} width={840} height={474} alt="" loading="lazy" decoding="async" />
              : <span className="comp-ph"><Ic n="jc-football" /></span>}
            <span className="comp-name" aria-hidden="true">{c.name}</span>
          </Link>
        );
      })}
    </div>
  );
}

/* ---------- Jeux rapides : boutons image (public/images/jeux), l'image est le bouton ---------- */
function GameBtn({ g }: { g: GameInfo }) {
  const [broken, setBroken] = useState(false);
  return (
    <Link className="gbtn" href={'/games?g=' + g.id} title={g.name} aria-label={`${g.name} · RTP ${g.rtp}`}>
      {broken
        ? <span className="gb-ph" aria-hidden="true"><Ic n={g.icon} /></span>
        // eslint-disable-next-line @next/next/no-img-element
        : <img src={jcImg('jeux/' + g.img + '.webp')} width={840} height={512} alt="" loading="lazy" decoding="async"
            onError={() => setBroken(true)} />}
      <span className="gb-bar"><b>{g.name}</b><small>RTP {g.rtp}</small></span>
    </Link>
  );
}
function GameBtns() {
  return <div className="gbtns">{GAMES.map(g => <GameBtn key={g.id} g={g} />)}</div>;
}

export function HomeView() {
  useJC();
  const live = LIVE.filter(m => !m.done).slice(0, 8);
  const bigs = PRE.filter(m => m.sport === 'football' && BIG.includes(m.lg)).slice(0, 10);
  const tt = PRE.filter(m => m.sport === 'tt').slice(0, 6);
  return (
    <>
      <div id="homeTop"><Banners /><CatStrip /></div>
      <div className="layout layout-2 layout-main">
        <div id="homeRoot">
          <section className="sec" id="sec-live">
            <Head k="sec.live" ic="jc-live" href="/live" extra={<> <span className="badge badge-live">{liveN()}</span></>} />
            <Board list={live} empty={k('Pa gen match an dirèk kounye a. Gade pwochen match yo pi ba a.')} />
          </section>
          <section className="sec" id="sec-comp"><Head k="sec.comp" href="/sports" /><Comps /></section>
          <section className="sec" id="sec-top"><Head k="sec.top" ic="jc-popular" href="/sports" /><Board list={bigs} empty={k('Pa gen gwo match pwograme.')} /></section>
          <section className="sec" id="sec-multi"><Head k="sec.multi" /><Multi /></section>
          <section className="sec" id="sec-tt"><Head k="sec.tt" ic="jc-table-tennis" href="/sports?sport=tt" /><Board list={tt} empty={k('Pa gen match tenis de tab pwograme.')} /></section>
          <section className="sec" id="sec-games"><Head k="sec.games" href="/games" /><GameBtns /></section>
        </div>
        <SlipColumn />
      </div>
    </>
  );
}
