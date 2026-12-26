'use client';
/* ==========================================================================
   JwètCash — Jwèt rapid : Avyatè (vedette) · Min Dyaman · Dè Rapid.
   Chaque partie est une manche du moteur (ROUNDS) : débit et gain passent par
   le journal, le tirage vient d'une graine engagée par son empreinte SHA-256 et
   révélée à la fin (équité vérifiable). En production, la graine reste côté serveur.
   ========================================================================== */
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { LIMITS, parse } from '@/lib/jc/core';
import { GAMES } from '@/lib/jc/data';
import { k } from '@/lib/jc/i18n';
import { ROUNDS } from '@/lib/jc/engine';
import type { GameId, OpenRound } from '@/lib/jc/engine';
import { WALLET as W } from '@/lib/jc/wallet';
import { Ic, useJC, useUI } from './ui';

const money = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n) + ' G';

interface Ctl { stake: string; setStake: (v: string) => void; hist: number[]; push: (v: number) => void }

export function GamesView() {
  useJC();
  const router = useRouter();
  const g = useSearchParams().get('g');
  const cur = GAMES.find(x => x.id === g) || GAMES[0];
  const [stake, setStake] = useState('100');
  const [hist, setHist] = useState<number[]>([]);
  const push = (v: number) => setHist(h => [Number.isFinite(v) ? v : 0, ...h].slice(0, 14));
  const ctl: Ctl = { stake, setStake, hist, push };
  return (
    <>
      <div className="g-tabs" role="tablist">
        {GAMES.map(x => (
          <button key={x.id} type="button" className={'chip' + (x.id === cur.id ? ' is-on' : '')} role="tab" aria-selected={x.id === cur.id}
            onClick={() => router.replace('/games?g=' + x.id, { scroll: false })}><Ic n={x.icon} /> {k(x.name)}</button>
        ))}
      </div>
      {cur.id === 'crash' ? <Crash key="crash" c={ctl} /> : cur.id === 'mines' ? <Mines key="mines" c={ctl} /> : <Dice key="dice" c={ctl} />}
    </>
  );
}

/* ---------- Manche en cours : ouverture (limites + débit), clôture, remboursement ---------- */
function useRound(game: GameId, stake: string) {
  const ui = useUI();
  const round = useRef<OpenRound | null>(null);
  return {
    round,
    bet(): number {
      if (!ui.requireAuth(k('Konekte pou w jwe.'))) return 0;
      const o = ROUNDS.open(game, parse(stake));
      if (!o.ok) { ui.toast('err', k('Mize refize'), k(o.why)); return 0; }
      round.current = o;
      return o.round.stake;
    },
    win(mult: number): number {
      if (!round.current) return 0;
      const g = ROUNDS.settle(round.current.round.id, mult);
      round.current = null;
      return g;
    },
    abandon() { if (round.current) { ROUNDS.rollback(round.current.round.id); round.current = null; } }
  };
}

/* ---------- Gabarit : plateau + panneau (mise, contrôles, historique, équité) ---------- */
function Frame({ game, c, stage, controls }: { game: GameId; c: Ctl; stage: ReactNode; controls: ReactNode }) {
  const ui = useUI();
  const info = GAMES.find(x => x.id === game)!;
  const last = ROUNDS.all().find(r => r.game === game);
  const open = !!last && last.status === 'open';
  const verify = () => {
    const done = ROUNDS.all().find(r => r.game === game && r.status !== 'open');
    if (ROUNDS.verify(done)) ui.toast('ok', k('Manch verifye'), k('SHA-256(grenn sèvè) = anprent ki te anonse a.'));
    else ui.toast('err', k('Verifikasyon echwe'), k('Anprent lan pa koresponn.'));
  };
  return (
    <div className="gw">
      <div>
        <div className={`gboard gboard-${game}`} id="gBoard">
          <div className="gboard-in" id="gStage">{stage}</div>
        </div>
        <p className="hint rg-note"><i className="fa-solid fa-shield-halved" />{' '}
          {k('Retou teyorik (RTP) : {r}. Mize ant {a} G ak {b} · jwe responsab.', { r: info.rtp, a: LIMITS.GAME_MIN, b: money(LIMITS.GAME_MAX) })}</p>
      </div>
      <aside className="g-panel">
        <div className="g-row auth-only"><span>{k('Balans')}</span><b className="mono">{money(W.get())}</b></div>
        <div className="field"><label htmlFor="gStake">{k('Mize (G)')}</label>
          <input className="inp" id="gStake" inputMode="decimal" value={c.stake} onChange={e => c.setStake(e.target.value)} /></div>
        <div className="quick-stakes">
          {['50', '100', '250', '500'].map(v => <button key={v} type="button" onClick={() => c.setStake(v)}>{v}</button>)}
        </div>
        <div id="gControls">{controls}</div>
        <h4 className="av-h">{k('Dènye rezilta')}</h4>
        <div className="g-hist" id="gHist">
          {c.hist.map((x, i) => <span key={i} className={x >= 5 ? 'g-hi' : x >= 2 ? 'g-mid' : 'g-lo'}>{x.toFixed(2)}×</span>)}
        </div>
        <details className="g-fair" id="gFair">
          <summary><i className="fa-solid fa-shield-halved" /> {k('Jwèt ekitab')}</summary>
          {last ? <>
            <dl className="g-fair-dl">
              <dt>{k('Manch')}</dt><dd className="mono">{last.id} · nonce {last.nonce}</dd>
              <dt>{k('Anprent (SHA-256)')}</dt><dd className="mono">{last.hash}</dd>
              <dt>{k('Grenn kliyan')}</dt><dd className="mono">{last.cseed}</dd>
              <dt>{k('Grenn sèvè')}</dt><dd className="mono">{open ? k('Revele lè manch lan fini') : last.seed}</dd>
            </dl>
            {!open && <button className="btn btn-ghost btn-sm" type="button" id="gVerify" onClick={verify}>{k('Verifye manch lan')}</button>}
          </> : <p className="hint">{k('Anprent chak manch parèt isit la anvan ou jwe, grenn lan revele apre.')}</p>}
        </details>
      </aside>
    </div>
  );
}

/* ================= AVYATÈ (crash) ================= */
function curve(m: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const p = i / 40;
    pts.push([p * 400, 200 - Math.min(190, (Math.pow(m, p) - 1) / Math.max(.001, m - 1) * 170 * Math.min(1, (m - 1) / 3 + .25))]);
  }
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return { d, area: d + ' L400 200 L0 200 Z', dot: pts[pts.length - 1] };
}

function Crash({ c }: { c: Ctl }) {
  useJC();
  const ui = useUI();
  const R = useRound('crash', c.stake);
  const [phase, setPhase] = useState<'idle' | 'live' | 'crashed' | 'cashed'>('idle');
  const [mult, setMult] = useState(1);
  const [msg, setMsg] = useState('Pare pou dekole');
  const raf = useRef(0), t0 = useRef(0), placed = useRef(0), crashAt = useRef(1), live = useRef(false), multRef = useRef(1);

  const reset = () => { live.current = false; multRef.current = 1; setMult(1); setPhase('idle'); setMsg('Pare pou dekole'); };
  const tick = (ts: number) => {
    if (!t0.current) t0.current = ts;
    const el = (ts - t0.current) / 1000;
    const m = +(Math.pow(1.065, el * 10)).toFixed(2);
    if (m >= crashAt.current) {
      live.current = false; R.win(0);
      const at = crashAt.current;
      multRef.current = at; setMult(at); setPhase('crashed'); setMsg('Avyon an vole ale!');
      c.push(at);
      ui.toast('err', k('Pèdi@st'), k('Avyon an vole ale nan {m}×.', { m: at.toFixed(2) }));
      setTimeout(reset, 2200);
      return;
    }
    multRef.current = m; setMult(m);
    raf.current = requestAnimationFrame(tick);
  };
  const click = () => {
    if (live.current) {
      live.current = false; cancelAnimationFrame(raf.current);
      const m = multRef.current, g = R.win(m);
      setPhase('cashed'); setMsg('Ou kach nan ' + m.toFixed(2) + '×');
      c.push(m);
      ui.toast('ok', k('Kach reyisi'), k('Ou genyen {g} nan {m}×.', { g: money(g), m: m.toFixed(2) }));
      setTimeout(reset, 1600);
      return;
    }
    if (phase !== 'idle') return;
    placed.current = R.bet(); if (!placed.current) return;
    // P(crash ≥ m) = 0.97 / m  →  RTP 97 % quel que soit le moment du cash-out
    crashAt.current = Math.min(10000, Math.max(1, Math.floor(97 / (1 - R.round.current!.rand(0))) / 100));
    live.current = true; t0.current = 0; setPhase('live'); setMsg('An vòl…');
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => { cancelAnimationFrame(raf.current); if (live.current) R.abandon(); },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []);

  const cv = curve(mult);
  const busy = phase === 'crashed' || phase === 'cashed';
  return (
    <Frame game="crash" c={c}
      stage={<>
        <svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="cg" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#2E9C94" /><stop offset="1" stopColor="#E8491C" /></linearGradient>
            <linearGradient id="cf" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgba(232,73,28,.22)" /><stop offset="1" stopColor="rgba(232,73,28,0)" /></linearGradient>
          </defs>
          <path d={cv.area} fill="url(#cf)" />
          <path d={cv.d} fill="none" stroke="url(#cg)" strokeWidth="3" strokeLinecap="round" />
          <circle r="5" fill="#E8491C" cx={cv.dot[0]} cy={cv.dot[1]} />
        </svg>
        <div className="g-overlay">
          <div><div className={'g-mult' + (phase === 'crashed' ? ' crashed' : '')} id="cMult">{mult.toFixed(2)}×</div>
            <div className="g-state" id="cState">{k(msg)}</div></div>
        </div>
      </>}
      controls={<>
        <button type="button" className="btn btn-accent btn-block btn-lg" id="cGo" disabled={busy} onClick={click}>
          {phase === 'live' ? <><i className="fa-solid fa-hand" /> {k('Kach')} {money(placed.current * mult)}</>
            : <><i className="fa-solid fa-rocket" /> {k('Mize ak dekole')}</>}
        </button>
        <p className="hint g-note">{k('Kach avan avyon an vole ale. Pi ta ou kach, pi gwo gany lan.')}</p>
      </>} />
  );
}

/* ================= MIN DYAMAN ================= */
const N = 25, BOMBS = 3;
/** Multiplicateur équitable : 0.97 / P(survivre à `found` clics) → RTP 97 % constant. */
const minesMult = (found: number) => {
  let m = 0.97; for (let i = 0; i < found; i++) m *= (N - i) / (N - BOMBS - i);
  return found ? Math.floor(m * 100) / 100 : 1;
};

function Mines({ c }: { c: Ctl }) {
  useJC();
  const ui = useUI();
  const R = useRound('mines', c.stake);
  const [running, setRunning] = useState(false);
  const [bombs, setBombs] = useState<Set<number>>(new Set());
  const [gems, setGems] = useState<Set<number>>(new Set());
  const [reveal, setReveal] = useState(false);
  const placed = useRef(0);
  const st = useRef({ running: false, found: 0 });
  const found = gems.size;

  const start = () => {
    placed.current = R.bet(); if (!placed.current) return;
    // Positions des bonm : mélange de Fisher-Yates partiel tiré de la manche
    const cells = Array.from({ length: N }, (_, i) => i);
    for (let i = 0; i < BOMBS; i++) { const j = i + Math.floor(R.round.current!.rand(i) * (N - i)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    setBombs(new Set(cells.slice(0, BOMBS))); setGems(new Set()); setReveal(false); setRunning(true);
    st.current = { running: true, found: 0 };
  };
  const stop = () => { setRunning(false); setReveal(true); st.current.running = false; };
  const cash = () => {
    const m = minesMult(found), g = R.win(m);
    ui.toast('ok', k('Kach reyisi'), `${m}× — ${money(g)}`); c.push(m); stop();
  };
  const hit = (i: number) => {
    if (!running || gems.has(i)) return;
    if (bombs.has(i)) {
      R.win(0); ui.toast('err', k('Bonm!'), k('Ou pèdi mize a. Eseye ankò.'));
      c.push(0); stop(); return;
    }
    const next = new Set(gems); next.add(i); setGems(next); st.current.found = next.size;
    if (next.size >= N - BOMBS) {
      const m = minesMult(next.size), g = R.win(m);
      ui.toast('ok', k('Pafè!'), k('Tout dyaman jwenn — {g}', { g: money(g) })); c.push(m); stop();
    }
  };
  // Quitter en pleine partie : kach automatique si au moins un dyaman, sinon remboursement
  useEffect(() => () => {
    if (st.current.running) { if (st.current.found) R.win(minesMult(st.current.found)); else R.abandon(); }
  },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  []);

  return (
    <Frame game="mines" c={c}
      stage={<div className="mines" id="mGrid" role="grid" aria-label={k('Griy min')}>
        {Array.from({ length: N }, (_, i) => {
          const boom = reveal && bombs.has(i);
          return (
            <button key={i} type="button" className={'mine' + (gems.has(i) ? ' gem' : '') + (boom ? ' boom' : '')}
              disabled={!running || gems.has(i)} aria-label={k('Kazye {n}', { n: i + 1 })} onClick={() => hit(i)}>
              <i className={boom ? 'fa-solid fa-bomb' : 'fa-solid bx bxs-diamond'} /></button>
          );
        })}
      </div>}
      controls={running ? <>
        <button type="button" className="btn btn-accent btn-block btn-lg" id="mCash" onClick={cash}>
          <i className="fa-solid fa-hand" /> {k('Kach')} {money(placed.current * minesMult(found))} ({minesMult(found)}×)</button>
        <p className="hint g-note">{k('{f} dyaman jwenn · {b} bonm kache.', { f: found, b: BOMBS })}</p>
      </> : <>
        <button type="button" className="btn btn-accent btn-block btn-lg" id="mGo" onClick={start}><i className="fa-solid fa-play" /> {k('Kòmanse')}</button>
        <p className="hint g-note">{k('25 kazye, {b} bonm. Chak dyaman monte miltiplikatè a. RTP 97 %.', { b: BOMBS })}</p>
      </>} />
  );
}

/* ================= DÈ RAPID ================= */
const PICKS = [
  { k: 'under', label: 'Mwens pase 7', m: 2.3, txt: '2.30×' },
  { k: 'seven', label: 'Egzakteman 7', m: 5.75, txt: '5.75×' },
  { k: 'over', label: 'Plis pase 7', m: 2.3, txt: '2.30×' }
] as const;

function Dice({ c }: { c: Ctl }) {
  useJC();
  const ui = useUI();
  const R = useRound('dice', c.stake);
  const [dice, setDice] = useState<[number | string, number | string]>(['?', '?']);
  const [rolling, setRolling] = useState(false);
  const [msg, setMsg] = useState('Chwazi yon paryaj');
  const tm = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(tm.current), []);

  const play = (pk: typeof PICKS[number]['k']) => {
    if (rolling) return;
    const v = R.bet(); if (!v) return;
    const rd = R.round.current!;
    const a = 1 + Math.floor(rd.rand(0) * 6), b = 1 + Math.floor(rd.rand(1) * 6), s = a + b;
    setRolling(true);
    tm.current = setTimeout(() => {
      setDice([a, b]); setRolling(false);
      const ok = (pk === 'under' && s < 7) || (pk === 'over' && s > 7) || (pk === 'seven' && s === 7);
      const m = ok ? (pk === 'seven' ? 5.75 : 2.3) : 0;
      setMsg('Sòm: ' + s);
      const g = R.win(m);
      if (ok) ui.toast('ok', k('Ou genyen!'), k('Sòm {s} — {g}', { s, g: money(g) }));
      else ui.toast('err', k('Pèdi@st'), k('Sòm {s}. Eseye ankò.', { s }));
      c.push(m);
    }, 620);
  };

  return (
    <Frame game="dice" c={c}
      stage={<div>
        <div className="dice-face">
          <div className={'die' + (rolling ? ' roll' : '')} id="d1">{dice[0]}</div>
          <div className={'die' + (rolling ? ' roll' : '')} id="d2">{dice[1]}</div>
        </div>
        <div className="g-state" id="dState">{k(msg)}</div>
      </div>}
      controls={<>
        <div className="stack-sm">
          {PICKS.map(p => (
            <button key={p.k} type="button" className="btn btn-ghost btn-block" onClick={() => play(p.k)}>
              {k(p.label)} <span className="row-end text-accent">{p.txt}</span></button>
          ))}
        </div>
        <p className="hint g-note">{k('De dè, sòm 2 a 12. Rezilta enstantane. RTP 95.8 %.')}</p>
      </>} />
  );
}

export { Ic };
