'use client';
/* ==========================================================================
   JwètCash — Panneau compte : profil, portefeuille, retraits, vérification,
   transactions, bonus, paris, messages, favoris, jeu responsable, réglages.
   ========================================================================== */
import Link from 'next/link';
import { useState } from 'react';
import { LIMITS, dateShort, money2, parse } from '@/lib/jc/core';
import { MESSAGES, PROMOS } from '@/lib/jc/data';
import { WD } from '@/lib/jc/engine';
import { depositMethods, withdrawMethods } from '@/lib/jc/settings';
import { LANGS, getLang, k, t } from '@/lib/jc/i18n';
import { bonusBal, saveLimits, setSession } from '@/lib/jc/session';
import { BETS, LEDGER, WALLET as W } from '@/lib/jc/wallet';
import { PassField, SubmitBtn, Switch, useSubmit, val } from './forms';
import { PromoCard } from './promo';
import { LANG_CHIP, OpenBtn, ThemeChips } from './shell';
import { EmptyArt, Ic, useJC, useUI } from './ui';
import type { AcctView } from './ui';

const TITLES: Record<AcctView, string> = {
  profile: 'Pwofil mwen', wallet: 'Paramèt balans', withdraw: 'Fè yon retrè', bonus: 'Bonis yo',
  tx: 'Tranzaksyon', bets: 'Istorik paryaj', history: 'Istorik paryaj',
  msg: 'Mesaj', notif: 'Notifikasyon', fav: 'Ekip favori', responsible: 'Jwe responsab', settings: 'Paramèt', logout: 'Dekonekte'
};

const NAV: { v: AcctView; ic: React.ReactNode; label: string; cls?: string }[] = [
  { v: 'wallet', ic: <Ic n="bx bxs-wallet lead" />, label: 'Depo ak retrè' },
  { v: 'tx', ic: <Ic n="fa-receipt lead" />, label: 'Tranzaksyon' },
  { v: 'bonus', ic: <Ic n="bx bxs-gift lead" />, label: 'Bonis yo' },
  { v: 'profile', ic: <Ic n="fa-user lead" />, label: 'Pwofil mwen' },
  { v: 'bets', ic: <Ic n="fa-list-check lead" />, label: 'Istorik paryaj' },
  { v: 'msg', ic: <i className="fa-regular fa-envelope lead" aria-hidden="true" />, label: 'Mesaj' },
  { v: 'notif', ic: <i className="fa-solid bx bxs-bell lead" aria-hidden="true" />, label: 'Notifikasyon' },
  { v: 'fav', ic: <i className="fa-regular fa-star lead" aria-hidden="true" />, label: 'Favori' },
  { v: 'responsible', ic: <Ic n="fa-shield-halved lead" />, label: 'Jwe responsab' },
  { v: 'settings', ic: <Ic n="fa-gear lead" />, label: 'Paramèt' },
  { v: 'logout', ic: <Ic n="fa-right-from-bracket lead" />, label: 'Dekonekte', cls: 'danger' }
];

export function AccountPanel() {
  useJC();
  const ui = useUI();
  const { open, view, side } = ui.acct;
  return (
    <aside className={'acct' + (open ? ' is-open' : '') + (side ? ' show-side' : '')} id="acct" aria-label={k('Kont mwen')} aria-hidden={!open}>
      <div className="acct-side">
        <div className="acct-user">
          <span className="avatar"><Ic n="fa-user" /></span>
          <div><b>{k('Kont mwen')}</b><span className="mono">ID 342 390 969</span></div>
        </div>
        <div className="bal-card">
          <small>{k('Balans')}</small>
          <b className="mono">{W.fmt(W.get())}</b>
          <div className="btns">
            <OpenBtn id="mDeposit" className="btn btn-accent"><Ic n="fa-arrow-down" /> {k('Depo')}</OpenBtn>
            <button type="button" className="btn btn-ghost" onClick={() => ui.showAcct('withdraw')}><Ic n="fa-arrow-up" /> {k('Retrè')}</button>
          </div>
        </div>
        <div className="bon-card">
          <small>{k('Balans bonis')}</small>
          <b className="mono">{W.fmt(bonusBal())}</b>
          <p className="hint">{k('Bonis paryaj espò. Kondisyon woulman yo afiche nan « Bonis yo ».')}</p>
        </div>
        <nav className="acct-nav">
          {NAV.map(x => (
            <button key={x.v} type="button" className={[x.cls, view === x.v || (view === 'history' && x.v === 'bets') ? 'is-on' : ''].filter(Boolean).join(' ') || undefined}
              onClick={() => ui.showAcct(x.v)}>{x.ic} {k(x.label)}</button>
          ))}
        </nav>
      </div>

      <div className="acct-main">
        <div className="acct-head">
          <button type="button" className="modal-x acct-back" id="acctBack" aria-label={k('Retounen')} onClick={ui.setAcctSide}><Ic n="fa-chevron-left" /></button>
          <h3 id="acctTitle">{k(TITLES[view] || 'Kont mwen')}</h3>
          <button type="button" className="modal-x row-end" id="acctClose" aria-label={k('Fèmen')} onClick={ui.closeAcct}><Ic n="fa-xmark" /></button>
        </div>
        <div className="acct-body" id="acctBody">{open && <View key={view} v={view} />}</div>
      </div>
    </aside>
  );
}

function View({ v }: { v: AcctView }) {
  switch (v) {
    case 'wallet': return <WalletView />;
    case 'withdraw': return <WithdrawView />;
    case 'tx': return <TxView />;
    case 'bonus': return <BonusView />;
    case 'bets': case 'history': return <BetsView />;
    case 'msg': return <MsgView />;
    case 'notif': return <NotifView />;
    case 'fav': return <FavView />;
    case 'responsible': return <ResponsibleView />;
    case 'settings': return <SettingsView />;
    case 'logout': return <LogoutView />;
    default: return <ProfileView />;
  }
}

/** Puces à choix unique. */
function Chips({ items, cls = 'chips-row', onPick }: { items: { k: string; node: React.ReactNode }[]; cls?: string; onPick?: (k: string) => void }) {
  const [on, setOn] = useState(items[0].k);
  return (
    <div className={cls}>
      {items.map(x => (
        <button key={x.k} type="button" className={'chip' + (on === x.k ? ' is-on' : '')} onClick={() => { setOn(x.k); onPick?.(x.k); }}>{x.node}</button>
      ))}
    </div>
  );
}

function ProfileView() {
  const ui = useUI();
  const pf = useSubmit('profile', () => '');
  return (
    <>
      <p className="note av-sec"><i className="fa-solid fa-circle-info text-link" />
        <span>{k('Elijib pou bonis :')} <b className="text-accent">{k('Wi')}</b></span></p>
      <form onSubmit={pf.onSubmit}>
        <div className="field-2">
          <div className="field"><label htmlFor="pfF">{k('Prenon *')}</label>
            <input className="inp" id="pfF" autoComplete="given-name" placeholder={k('Prenon ou')} required /></div>
          <div className="field"><label htmlFor="pfL">{k('Non fanmi *')}</label>
            <input className="inp" id="pfL" autoComplete="family-name" placeholder={k('Non fanmi ou')} required /></div>
        </div>
        <div className="field-2">
          <div className="field"><label htmlFor="pfU">{k('Non itilizatè')}</label>
            <input className="inp" id="pfU" autoComplete="username" placeholder={k('Non itilizatè')} /></div>
          <div className="field"><label htmlFor="pfE">{k('E-mail *')}</label>
            <input className="inp" id="pfE" type="email" autoComplete="email" placeholder={k('non@imel.com')} required /></div>
        </div>
        <div className="field-2">
          <div className="field"><label htmlFor="pfD">{k('Dat ou fèt *')}</label>
            <input className="inp" id="pfD" type="date" required /></div>
          <div className="field"><label htmlFor="pfS">{k('Sèks *')}</label>
            <select className="inp" id="pfS" defaultValue=""><option value="">{k('Chwazi sèks')}</option>
              <option>{k('Fi')}</option><option>{k('Gason')}</option><option>{k('Pa presize')}</option></select></div>
        </div>
        <div className="field-2">
          <div className="field"><label htmlFor="pfC">{k('Peyi *')}</label>
            <select className="inp" id="pfC" defaultValue="HT"><option value="HT">{k('Ayiti')}</option><option value="DO">{k('Repiblik Dominikèn')}</option>
              <option value="US">{k('Etazini')}</option><option value="CA">{k('Kanada')}</option><option value="FR">{k('Frans')}</option></select></div>
          <div className="field"><label htmlFor="pfT">{k('Vil *')}</label>
            <input className="inp" id="pfT" autoComplete="address-level2" placeholder={k('Pòtoprens')} /></div>
        </div>
        <div className="field"><label htmlFor="pfA">{k('Adrès')}</label>
          <input className="inp" id="pfA" autoComplete="street-address" placeholder={k('Ri ak nimewo')} /></div>
        <div className="field"><label htmlFor="pfP">{k('Nimewo mobil *')}</label>
          <input className="inp" id="pfP" type="tel" inputMode="tel" autoComplete="tel" placeholder="+509 0000 0000" required /></div>
        <div className="form-actions">
          <SubmitBtn busy={pf.busy} label={k('Anrejistre chanjman yo')} className="btn btn-accent" />
          <button className="btn btn-ghost" type="button" onClick={() => ui.showAcct('settings')}>{k('Chanje modpas')}</button>
        </div>
        <p className="hint rg-note"><i className="fa-solid fa-lock" /> {k('Chanjman yo bezwen apwobasyon anvan yo aktive.')}</p>
      </form>
    </>
  );
}

function WalletView() {
  const ui = useUI();
  return (
    <>
      <Chips items={[{ k: 'dep', node: k('Depo') }, { k: 'wd', node: k('Retrè') }, { k: 'tx', node: k('Tranzaksyon') }]}
        onPick={id => { if (id === 'wd') ui.showAcct('withdraw'); else if (id === 'tx') ui.showAcct('tx'); }} />
      <section className="card card-pad av-sec">
        <h4 className="av-h">{k('Metòd ki disponib')}</h4>
        <Chips cls="pick-grid" items={depositMethods().map(m => ({ k: m.id, node: <><i className="fa-solid fa-mobile-screen" /> {m.name}</> }))} />
      </section>
      <OpenBtn id="mDeposit" className="btn btn-accent btn-block btn-lg"><i className="fa-solid fa-arrow-down" /> {k('Kontinye depo a')}</OpenBtn>
    </>
  );
}

const WD_ST = { pending: ['st-open', 'An atant'], paid: ['st-win', 'Peye'], cancelled: ['st-lose', 'Anile@st'] } as const;
function WithdrawView() {
  const ui = useUI();
  const to = W.turnover();
  const pend = WD.all().slice(0, 6);
  const wd = useSubmit('withdraw', f => {
    const r = WD.request(parse(val(f, 'wdA')), val(f, 'wdM'), val(f, 'wdN'));
    return r.ok ? '' : r.why;
  }, { reset: true });
  return (
    <>
      <div className="kpi-row av-sec">
        <div className="kpi"><small>{k('Disponib')}</small><b className="mono">{money2(W.get())}</b></div>
        <div className="kpi"><small>{k('Retire jodi a')}</small><b className="mono">{money2(WD.dayTotal())}</b><span className="hint">{k('sou {v}', { v: money2(LIMITS.WD_DAY_MAX) })}</span></div>
      </div>
      {to > 0 && <p className="note note-warn av-sec"><i className="fa-solid fa-rotate" />
        <span>{k('Mize')} <b>{money2(to)}</b> {k('ankò anvan retrè : chak depo dwe jwe 1 fwa.')}</span></p>}
      <form onSubmit={wd.onSubmit}>
        <div className="field"><label htmlFor="wdA">{k('Montan pou retire (G)')}</label>
          <div className="field-ic"><i className="fa-solid bx bxs-coin-stack" />
            <input className="inp has-ic" id="wdA" inputMode="decimal" placeholder="1000" required /></div>
          <p className="hint">{k('Minimòm {a} · maksimòm {b} pa jou.', { a: money2(LIMITS.WD_MIN), b: money2(LIMITS.WD_DAY_MAX) })}</p></div>
        <div className="field"><label htmlFor="wdM">{k('Metòd')}</label>
          <select className="inp" id="wdM">{withdrawMethods().map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
        <div className="field"><label htmlFor="wdN">{k('Nimewo telefòn oswa kont')}</label>
          <input className="inp" id="wdN" inputMode="tel" autoComplete="tel" placeholder="+509 0000 0000" required /></div>
        <SubmitBtn busy={wd.busy} label={k('Mande retrè a')} />
      </form>
      {pend.length > 0 && <>
        <h4 className="av-h av-gap">{k('Dènye retrè yo')}</h4>
        <table className="tbl"><tbody>{pend.map(w => (
          <tr key={w.id}>
            <td><b>{WD.name(w.method)}</b> <span className="hint mono">{w.account}</span>
              <div className="hint mono">{w.id} · {dateShort(w.ts)}</div></td>
            <td className="t-right mono">{money2(w.amount)}</td>
            <td className="t-right"><span className={'st ' + WD_ST[w.status][0]}>{k(WD_ST[w.status][1])}</span>
              {w.status === 'pending' && <div><button className="link" type="button"
                onClick={() => { if (WD.cancel(w.id)) ui.toast('ok', k('Retrè anile'), k('Lajan an retounen sou balans ou.')); }}>{k('Anile')}</button></div>}</td>
          </tr>))}</tbody></table>
      </>}
    </>
  );
}

function TxView() {
  const list = LEDGER.all().slice(0, 60);
  if (!list.length) return (
    <div className="empty"><EmptyArt n="wallet" />
      <p>{k('Poko gen tranzaksyon.')}<br />{k('Depo, mize, gany ak retrè ou yo ap parèt la a.')}</p></div>
  );
  return (
    <table className="tbl"><thead><tr><th>{k('Tranzaksyon')}</th><th className="t-right">{k('Montan')}</th><th className="t-right">{k('Balans')}</th></tr></thead><tbody>
      {list.map(x => (
        <tr key={x.id}>
          <td><b>{k(LEDGER.TYPES[x.type] || x.type)}</b>{x.note ? <> <span className="hint">{k(x.note)}</span></> : null}
            <div className="hint mono">{dateShort(x.ts)}{x.ref ? ' · ' + x.ref : ''}</div></td>
          <td className={'t-right mono' + (x.amount > 0 ? ' text-brand' : '')}>{x.amount > 0 ? '+' : '−'}{money2(Math.abs(x.amount))}</td>
          <td className="t-right mono text-3">{money2(x.bal)}</td>
        </tr>))}
    </tbody></table>
  );
}

function BonusView() {
  const ui = useUI();
  return (
    <>
      <div className="promo-grid promo-modal">{PROMOS.map(p => <PromoCard key={p.id} p={p} onNav={ui.closeAcct} />)}</div>
      <p className="hint rg-note"><i className="fa-solid fa-circle-info" />{' '}
        {k('Chak bonis gen pwòp kondisyon woulman li. Li tèm yo anvan ou reklame.')}</p>
    </>
  );
}

const BET_ST: Record<string, 'win' | 'lose' | 'open' | 'void' | 'cash'> = { won: 'win', lost: 'lose', open: 'open', void: 'void', cashout: 'cash' };
const ST = { win: ['st-win', 'Genyen'], lose: ['st-lose', 'Pèdi'], open: ['st-open', 'Ouvè'], void: ['st-open', 'Anile'], cash: ['st-win', 'Kachout'] } as const;
function BetsView() {
  const ui = useUI();
  const [f, setF] = useState('all');
  const rows = BETS.all().filter(b => b.kind === 'sport').map(b => ({
    id: b.id, s: BET_ST[b.status] || 'open', stake: b.stake, ret: b.payout || 0,
    d: new Date(b.ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }),
    t: b.items.length > 1 ? `${k(b.mode === 'system' ? 'Sistèm' : b.mode === 'single' ? 'Senp' : 'Miltip')} · ${k('{n} evènman', { n: b.items.length })}` : `${k('Senp')} · ${b.items[0].match}`
  }));
  if (!rows.length) return (
    <div className="empty"><EmptyArt n="history" />
      <p>{k('Ou poko plase paryaj.')}<br />{k('Chwazi yon kòt sou yon match pou kòmanse.')}</p>
      <Link className="btn btn-accent" href="/sports" onClick={ui.closeAcct}>{k('Wè match yo')}</Link></div>
  );
  const FILTERS = [['all', 'Tout'], ['open', 'Ouvè'], ['win', 'Genyen@f'], ['lose', 'Pèdi@f']];
  return (
    <>
      <div className="chips-row">
        {FILTERS.map(([id, l]) => <button key={id} type="button" className={'chip' + (f === id ? ' is-on' : '')} onClick={() => setF(id)}>{k(l)}</button>)}
      </div>
      <table className="tbl"><thead><tr>
        <th>{k('Paryaj')}</th><th>{k('Dat')}</th><th className="t-right">{k('Mize')}</th><th className="t-right">{k('Rezilta')}</th>
      </tr></thead><tbody>
        {rows.filter(b => f === 'all' || (b.s === 'cash' ? 'win' : b.s) === f).map(b => (
          <tr key={b.id}>
            <td><b>{b.t}</b><div className="hint mono">{b.id}</div></td>
            <td className="text-3">{b.d}</td>
            <td className="t-right mono">{money2(b.stake)}</td>
            <td className="t-right"><span className={'st ' + ST[b.s][0]}>{k(ST[b.s][1] + (b.s === 'win' || b.s === 'lose' || b.s === 'void' ? '@st' : ''))}</span>
              <div className="mono hint">{b.ret ? '+' + money2(b.ret) : '—'}</div></td>
          </tr>))}
      </tbody></table>
    </>
  );
}

function MsgView() {
  return (
    <div className="stack">{MESSAGES.map(m => (
      <article key={m.t} className="card msg-card">
        <div className="hd"><i className="fa-regular fa-envelope text-link" /><b>{k(m.t)}</b><time>{k(m.d)}</time></div>
        <p>{k(m.p)}</p>
      </article>))}</div>
  );
}

function NotifView() {
  return (
    <div className="stack">
      <article className="card msg-card"><div className="hd"><i className="fa-solid bx bxs-gift text-accent" />
        <b>{k('Bonis premye depo jounen an')}</b><time>{k('Jodi a')}</time></div>
        <p>{k('10 % sou premye depo ou fè jodi a, jiska 2 500 G, sou balans bonis ou.')}</p></article>
      <article className="card msg-card"><div className="hd"><Ic n="jc-live text-link" />
        <b>{k('Match an dirèk')}</b><time>{k('Kounye a')}</time></div>
        <p>{k('Foutbòl ak tenis de tab ap jwe kounye a. Kòt yo ajou an dirèk.')}</p></article>
      <article className="card msg-card"><div className="hd"><i className="fa-solid fa-ticket text-accent" />
        <b>{k('Paryaj gratis 250 G')}</b><time>{k('Semèn sa a')}</time></div>
        <p>{k('Parye 500 G sou youn nan 8 pi gwo lig yo pou w jwenn yon paryaj gratis.')}</p></article>
    </div>
  );
}

function FavView() {
  const ui = useUI();
  return (
    <div className="empty">
      <EmptyArt n="favorites" />
      <p>{k('Ou poko gen ekip favori.')}<br />{k('Ajoute yon ekip ak zetwal ki bò kote yon match la.')}</p>
      <Link className="btn btn-accent" href="/sports" onClick={ui.closeAcct}>{k('Wè match yo')}</Link>
    </div>
  );
}

function ResponsibleView() {
  const ui = useUI();
  const lm = useSubmit('limits', f => saveLimits(val(f, 'lmD'), val(f, 'lmP'), val(f, 'lmT')));
  const timeout = (x: string) => ui.toast('ok', k('Time-out'), k('Demann pou {x} voye. Sipò a ap konfime l.', { x: k(x) }));
  return (
    <>
      <p className="hint av-sec">{k('Jwèt la dwe rete yon amizman. Mete limit ou kounye a. Yo aplike imedyatman, epi yo pran 24 è pou yo ka monte.')}</p>
      <form onSubmit={lm.onSubmit}>
        <div className="field"><label htmlFor="lmD">{k('Limit depo pa jou (G)')}</label>
          <input className="inp" id="lmD" inputMode="decimal" placeholder="5000" /></div>
        <div className="field"><label htmlFor="lmP">{k('Limit pèt pa semèn (G)')}</label>
          <input className="inp" id="lmP" inputMode="decimal" placeholder="10000" /></div>
        <div className="field"><label htmlFor="lmT">{k('Limit tan sesyon')}</label>
          <select className="inp" id="lmT"><option>{k('Pa gen limit')}</option><option>{k('30 minit')}</option>
            <option>{k('1 è')}</option><option>{k('2 è')}</option><option>{k('4 è')}</option></select></div>
        <div className="toggle-row"><i className="fa-solid fa-clock lead" /><span>{k('Rapèl chak è pandan sesyon an')}</span>
          <Switch label={k('Rapèl')} /></div>
        <SubmitBtn busy={lm.busy} label={k('Anrejistre limit yo')} className="btn btn-accent btn-block" />
      </form>
      <div className="divider">{k('Pran yon poz')}</div>
      <div className="stack-sm">
        <button type="button" className="btn btn-ghost btn-block" onClick={() => timeout('24 è')}>{k('Time-out 24 è')}</button>
        <button type="button" className="btn btn-ghost btn-block" onClick={() => timeout('7 jou')}>{k('Time-out 7 jou')}</button>
        <button type="button" className="btn btn-ghost btn-block" onClick={() => timeout('30 jou')}>{k('Time-out 30 jou')}</button>
        <button type="button" className="btn btn-alert btn-block" onClick={() => timeout('otoèksklizyon')}>{k('Oto-èksklizyon')}</button>
      </div>
      <p className="hint rg-note"><i className="fa-solid fa-heart" />{' '}
        {k('Si jwèt la sispann yon amizman pou ou, pale ak yon moun ou fè konfyans oswa kontakte sipò nou an. Nou la 24/7.')}</p>
    </>
  );
}

function SettingsView() {
  const ui = useUI();
  const pw = useSubmit('password', () => '', { reset: true });
  const lang = getLang();
  return (
    <>
      <section className="av-sec">
        <h4 className="av-h">{k('Sekirite')}</h4>
        <form onSubmit={pw.onSubmit}>
          <PassField id="stO" label={k('Ansyen modpas')} auto="current-password" />
          <PassField id="stN" label={k('Nouvo modpas')} auto="new-password" min={8} />
          <SubmitBtn busy={pw.busy} label={k('Chanje modpas la')} className="btn btn-accent" />
        </form>
      </section>
      <section className="av-sec">
        <h4 className="av-h">{k('Preferans')}</h4>
        <div className="toggle-row"><i className="fa-solid fa-envelope lead" /><span>{k('Resevwa òf pa imèl')}</span><Switch label={k('Imèl')} /></div>
        <div className="toggle-row"><i className="fa-solid fa-comment-sms lead" /><span>{k('Resevwa òf pa SMS')}</span><Switch label={k('SMS')} /></div>
        <div className="toggle-row"><i className="fa-solid fa-bolt lead" /><span>{k('QuickBet pa defo')}</span><Switch on={false} label={k('QuickBet')} /></div>
        <div className="toggle-row"><i className="fa-solid fa-arrows-rotate lead" /><span>{k('Aksepte chanjman kòt otomatikman')}</span><Switch label={k('Kòt')} /></div>
      </section>
      <section className="av-sec">
        <h4 className="av-h">{t('lang.title')}</h4>
        <div className="chips-row">
          {LANGS.map(l => <button key={l} type="button" className={'chip' + (lang === l ? ' is-on' : '')} aria-pressed={lang === l} onClick={() => ui.chooseLang(l)}>{LANG_CHIP[l]}</button>)}
        </div>
      </section>
      <section>
        <h4 className="av-h">{t('theme.title')}</h4>
        <ThemeChips className="chips-row" />
      </section>
    </>
  );
}

function LogoutView() {
  const ui = useUI();
  return (
    <div className="empty">
      <i className="fa-solid fa-right-from-bracket" />
      <p>{k('Ou vle dekonekte sou aparèy sa a?')}</p>
      <div className="form-actions center">
        <button type="button" className="btn btn-ghost" onClick={() => ui.showAcct('profile')}>{k('Anile')}</button>
        <button type="button" className="btn btn-alert" id="doLogout"
          onClick={() => { ui.closeAcct(); setSession(null); ui.toast('info', k('Dekonekte'), k('Ou dekonekte sou aparèy sa a.')); }}>{k('Dekonekte')}</button>
      </div>
    </div>
  );
}
