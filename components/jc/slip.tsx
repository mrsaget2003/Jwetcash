'use client';
/* ==========================================================================
   JwètCash — Coupon de paris (Koupon · Ouvè · Istorik) et sa colonne.
   ========================================================================== */
import { useState } from 'react';
import { LIMITS } from '@/lib/jc/core';
import { cashoutQuote } from '@/lib/jc/engine';
import * as S from '@/lib/jc/slip';
import { find as findMatch } from '@/lib/jc/sportsbook';
import { BETS, WALLET as W } from '@/lib/jc/wallet';
import type { Bet } from '@/lib/jc/wallet';
import { getLang, k } from '@/lib/jc/i18n';
import { fmtOdd } from './board';
import { EmptyArt, Ic, useJC, useUI } from './ui';

const MODE_LBL: Record<string, string> = { single: 'Senp', multi: 'Miltip', system: 'Sistèm' };
const ST_LBL: Record<string, string> = { open: 'Ap tann', won: 'Genyen@st', lost: 'Pèdi@st', void: 'Anile@st', cashout: 'Kachout' };
const LEG_IC: Record<string, string> = { won: 'fa-circle-check', lost: 'fa-circle-xmark', void: 'fa-circle-minus' };
const date = (ts: number) => new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(ts);
const fmt = S.fmt;

/** Colonne du coupon : à droite ≥ 1180 px, feuille du bas en dessous. `dock` : pages sans colonne. */
export function SlipColumn({ dock }: { dock?: boolean }) {
  const ui = useUI();
  return (
    <aside className={'slip-col sticky-col' + (dock ? ' slip-dock' : '') + (ui.sheet ? ' mobile-open' : '')} id="slipCol">
      <div id="slip"><Slip /></div>
    </aside>
  );
}

function Tab({ id, ic, title, badge, short }: { id: S.SlipView; ic: string; title: string; badge: number; short?: string }) {
  const on = S.currentView() === id;
  return (
    <button type="button" className={'slip-tab' + (on ? ' is-on' : '')} role="tab" aria-selected={on} title={title}
      onClick={() => S.setView(id)}>
      <Ic n={ic} /><span className="lbl">{short || title}</span>
      {badge ? <span className="ct">{badge}</span> : null}
    </button>
  );
}

export function Slip() {
  useJC();
  const ui = useUI();
  const [code, setCode] = useState('');
  const n = S.state.items.length;
  const view = S.currentView();
  const openCt = BETS.all().filter(b => b.status === 'open').length;

  const loadCode = () => {
    const v = code.trim();
    if (!v) { ui.toast('err', 'Betcode', k('Antre yon betcode anvan.')); return; }
    const items = BETS.loadCode(v);
    if (!items) { ui.toast('err', 'Betcode', k('Kòd « {v} » pa jwenn.', { v })); return; }
    S.load(items); setCode('');
    ui.toast('ok', 'Betcode', k('{n} seleksyon chaje nan koupon an.', { n: items.length }));
  };

  return (
    <div className="slip">
      <button type="button" className="slip-close" aria-label={k('Fèmen koupon an')} onClick={ui.closeSheet}>
        <i className="fa-solid fa-chevron-down" /> {k('Fèmen koupon an')}
      </button>
      <div className="slip-tabs" role="tablist">
        <Tab id="slip" ic="bx bxs-receipt" title={k('Koupon')} badge={n} />
        <Tab id="open" ic="fa-hourglass-half" title={k('Paryaj ouvè')} badge={openCt} short={k('Ouvè')} />
      </div>
      {/* L'historique complet vit dans « Mes paris » (barre de navigation) : un seul chemin. */}
      {view === 'open' ? <BetsList which="open" /> : <SlipBody />}
      {view !== 'open' && !n && (
        <div className="slip-code">
          <input type="text" placeholder={k('Antre yon betcode')} aria-label="Betcode" maxLength={12} autoCapitalize="characters"
            value={code} onChange={e => setCode(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') loadCode(); }} />
          <button type="button" aria-label={k('Chaje betcode la')} onClick={loadCode}><i className="fa-solid fa-arrow-right" /></button>
        </div>
      )}
    </div>
  );
}

function SlipBody() {
  const ui = useUI();
  const st = S.state, n = st.items.length;
  const bp = S.bonusPct(), why = S.blocker(), nl = S.lines().length;
  const tot = S.totalOdds(), pot = S.potential(), capped = S.potentialRaw() > LIMITS.MAX_WIN;
  const unitLbl = k(st.mode === 'multi' ? 'Mize' : st.mode === 'single' ? 'Mize pa seleksyon' : 'Mize pa konbinezon');
  const sys = S.systemLabel();
  return (
    <>
      <div className="slip-mode">
        <i className="fa-solid fa-sliders text-link" />
        <select aria-label={k('Mòd paryaj')} value={st.mode} onChange={e => S.setMode(e.target.value)}>
          <option value="single">{k('Senp')}</option>
          <option value="multi">{k('Miltip')}</option>
          <option value="system">{k('Sistèm')}{sys ? ' ' + sys : ''}</option>
        </select>
        {n ? <button type="button" className="slip-clear" onClick={S.clear}>{k('Retire tout')}</button> : null}
      </div>

      <div className="slip-list">
        {n ? st.items.map(i => (
          <div className="sel" key={i.key}>
            <button type="button" className="sel-x" aria-label={k('Retire seleksyon')} onClick={() => S.remove(i.key)}><i className="fa-solid fa-xmark" /></button>
            <div className="sel-lg">{k(i.league)}</div>
            <div className="sel-match"><Ic n={findMatch(i.matchId)?.sport === 'tt' ? 'jc-table-tennis' : 'jc-football'} /><span>{i.match}</span><span className="o">{fmtOdd(i.odd)}</span></div>
            <div className="sel-pick">{k(i.market)} : <b>{k(i.pick)}</b></div>
            <div className="sel-lg" style={{ marginTop: 4 }}>{k(i.time)}</div>
          </div>
        )) : (
          <div className="slip-empty">
            <EmptyArt n="coupon" />
            <p><b>{k('Chwazi yon kòt')}</b><br />
              {k('Li ap parèt isit la. Ak QuickBet, yon sèl touche ase pou parye.')}</p>
          </div>
        )}
      </div>

      {n ? (
        <div className="slip-foot">
          {st.mode === 'multi'
            ? <div className="slip-line"><span>{k('Kòt total')}</span><b>{fmtOdd(tot)}</b></div>
            : <div className="slip-line"><span>{k(st.mode === 'single' ? 'Paryaj senp' : 'Konbinezon')}</span><b>{nl}</b></div>}
          <div className="stake-row">
            <input className="stake-input" type="text" inputMode="decimal" placeholder={unitLbl} aria-label={unitLbl} maxLength={10}
              value={st.stake} onChange={e => S.setStake(e.target.value)} />
            <button type="button" className="btn btn-ghost"
              onClick={() => S.setStake(String(Math.max(0, Math.floor(Math.min(W.get(), S.maxStake()) / Math.max(1, nl)))))}>MAX</button>
          </div>
          <div className="quick-stakes">
            {[100, 250, 500, 2500].map(v => <button key={v} type="button" onClick={() => S.setStake(String(v))}>{v === 2500 ? '2 500' : v}</button>)}
          </div>
          <div className="slip-line"><span>{k('Mize total')}</span><b>{fmt(S.totalStake())} G</b></div>
          <div className="slip-line win"><span>{k(st.mode === 'multi' ? 'Gany potansyèl' : 'Gany maksimòm')}</span><b>{fmt(pot)} G</b></div>
          <p className="hint" hidden={!capped}>{k('Gany plafone a {n} G pa paryaj.', { n: fmt(LIMITS.MAX_WIN) })}</p>
          <div className="slip-line"><span>{k('Balans')}</span><b>{W.fmt(W.get())}</b></div>

          {st.mode === 'multi' ? (
            <div className="bonus-box">
              <span className="tagb">{bp ? k('+{p} % bonis', { p: bp }) : k('Bonis miltip')}</span>
              {(() => {
                const nx = S.nextRung(), e = S.eligibleCount();
                const o = getLang() === 'fr' ? S.minOdd().toFixed(2).replace('.', ',') : S.minOdd().toFixed(2);
                return <>
                  <p className="bonus-next">{nx
                    ? k('Ankò {n} seleksyon (kòt {o} oswa plis) pou +{p} %', { n: nx.missing, o, p: nx.pct })
                    : k('Bonis maksimòm : +{p} %', { p: bp })}</p>
                  <div className="bonus-meter" role="progressbar" aria-label={k('Bonis miltip')}
                    aria-valuemin={0} aria-valuemax={nx ? nx.need : e} aria-valuenow={e}>
                    <span style={{ width: (nx ? Math.min(100, e / nx.need * 100) : 100) + '%' }} /></div>
                </>;
              })()}
              <div className="bonus-ladder">
                {S.ladder().map(l => <span key={l.n} className={bp === l.p ? 'is-on' : ''} title={k('{n} seleksyon', { n: l.n })}>{l.p}%</span>)}
              </div>
            </div>
          ) : st.mode === 'system' ? (
            <p className="hint">{k('Sistèm {s} : tout konbinezon {n} seleksyon. Ou genyen menm si yon seleksyon pèdi.', { s: sys || '(n-1)/n', n: n >= 3 ? n - 1 : 'n-1' })}</p>
          ) : null}

          <div className="toggle-row">
            <i className="fa-solid fa-arrows-rotate lead" />
            <span>{k('Aksepte chanjman kòt')}</span>
            <button type="button" className={'switch' + (st.acceptChanges ? ' is-on' : '')} role="switch" aria-checked={st.acceptChanges}
              aria-label={k('Aksepte chanjman kòt')} onClick={() => S.setAccept(!st.acceptChanges)} />
          </div>
          <button type="button" className="btn btn-accent btn-block btn-lg" disabled={!!why} onClick={ui.placeSlip}>
            <i className="fa-solid fa-bolt" /> {why || k('Parye kounye a')}
          </button>
        </div>
      ) : (
        <div className="slip-foot">
          <div className="toggle-row">
            <i className="fa-solid fa-gauge-high lead" />
            <span><b>QuickBet</b> — {k('paryaj enstantane')}</span>
            <button type="button" className={'switch' + (st.quickBet ? ' is-on' : '')} role="switch" aria-checked={st.quickBet} aria-label="QuickBet"
              onClick={() => { S.setQuick(!st.quickBet); ui.toast('info', 'QuickBet', k(S.state.quickBet ? 'Aktive : yon klik, yon paryaj.' : 'Dezaktive.')); }} />
          </div>
        </div>
      )}
    </>
  );
}

/* Paris ouverts (cash-out) et historique (statut, gain payé). */
function BetsList({ which }: { which: 'open' | 'hist' }) {
  const list = BETS.all().filter(b => b.kind === 'sport' && (which === 'hist' ? b.status !== 'open' : b.status === 'open'));
  if (!list.length) return (
    <div className="slip-list"><div className="slip-empty"><EmptyArt n={which === 'open' ? 'open' : 'history'} />
      <p><b>{k(which === 'open' ? 'Pa gen paryaj ouvè.' : 'Pa gen paryaj fini ankò.')}</b><br />{k(which === 'open'
        ? 'Paryaj ou plase yo ap parèt la a jiskaske match yo fini.' : 'Paryaj ki fini yo ap parèt la a ak rezilta yo.')}</p></div></div>
  );
  return <div className="slip-list">{list.map(b => <BetCard key={b.id} b={b} open={which === 'open'} />)}</div>;
}

function BetCard({ b, open }: { b: Bet; open: boolean }) {
  const ui = useUI();
  const co = open ? cashoutQuote(b) : null;
  const ask = S.asking();
  const asking = ask && ask.id === b.id;
  return (
    <article className={`bet st-${b.status}`}>
      <header className="bet-hd"><span className="mono">{b.id}</span><span>{date(b.ts)}</span>
        <span className="bet-st">{k(MODE_LBL[b.mode] || b.mode)} {b.system || ''}</span>
        {b.status !== 'open' && <span className={`tag tag-${b.status}`}>{k(ST_LBL[b.status] || b.status)}</span>}</header>
      <ul className="bet-legs">{(b.items || []).map((i, li) => (
        <li key={li} className={'leg' + (i.res ? ' is-' + i.res : '')}>
          <i className={`fa-solid ${(i.res && LEG_IC[i.res]) || 'fa-circle-dot'}`} aria-label={k(i.res ? ST_LBL[i.res] : 'Ap tann')} />
          <span className="leg-m">{i.match}{i.score ? <> <b className="mono">{i.score}</b></> : null}</span>
          <span className="leg-o mono">{fmtOdd(+i.odd)}</span>
          <span className="leg-p">{k(i.market)} : <b>{k(i.pick)}</b></span>
        </li>))}</ul>
      <div className="bet-ft">
        <span>{k('Mize')} <b className="mono">{fmt(b.stake)} G</b></span>
        {b.status === 'open'
          ? <span>{k('Gany potansyèl')} <b className="mono">{fmt(b.win)} G</b></span>
          : <span>{k('Peye')} <b className={'mono' + ((b.payout || 0) > 0 ? ' text-accent' : '')}>{fmt(b.payout || 0)} G</b></span>}
      </div>
      {co ? (co.ok ? (asking
        ? <div className="bet-co is-ask" role="group" aria-label={k('Konfime kachout')}>
            <span>{k('Kach')} <b className="mono">{fmt(ask!.value)} G</b> {k('kounye a?')}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => S.setAsk(null)}>{k('Anile')}</button>
            <button type="button" className="btn btn-accent btn-sm" onClick={() => { const a = ask!; S.setAsk(null); ui.cashoutBet(a.id, a.value); }}>{k('Konfime')}</button></div>
        : <button type="button" className="btn btn-outline btn-block bet-co" onClick={() => S.setAsk({ id: b.id, value: co.value })}>
            <i className="fa-solid fa-hand-holding-dollar" /> {k('Kachout')} <b className="mono">{fmt(co.value)} G</b></button>)
        : <p className="bet-note">{k(co.why === 'suspended' ? 'Kachout sispann pandan mache a fèmen.'
            : co.why === 'system' ? 'Pa gen kachout sou paryaj sistèm.' : co.why === 'lost' ? 'Yon seleksyon pèdi.' : '')}</p>) : null}
    </article>
  );
}

export { Ic };
