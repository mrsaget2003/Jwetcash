'use client';
/* ==========================================================================
   JwètCash — Modales : connexion / inscription, dépôt, betcode, sipò.
   ========================================================================== */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { LIMITS } from '@/lib/jc/core';
import { k, t } from '@/lib/jc/i18n';
import { SETTINGS, depositMethods } from '@/lib/jc/settings';
import { deposit, login, register } from '@/lib/jc/session';
import * as S from '@/lib/jc/slip';
import { BETS, WALLET as W } from '@/lib/jc/wallet';
import { PassField, SubmitBtn, useSubmit, val } from './forms';
import { OpenBtn } from './shell';
import { Ic, useJC, useUI } from './ui';
import type { ModalId } from './ui';

function Modal({ id, label, title, head, children }: { id: ModalId; label: string; title?: ReactNode; head?: ReactNode; children: ReactNode }) {
  const ui = useUI();
  return (
    <div className={'overlay' + (ui.modal === id ? ' is-open' : '')} id={id} role="dialog" aria-modal="true" aria-label={label}
      onClick={e => { if (e.target === e.currentTarget) ui.closeModal(); }}>
      <div className="modal">
        <div className={'modal-head' + (head ? ' modal-head-seg' : '')}>
          {head ?? <h3>{title}</h3>}
          <button type="button" className="modal-x" aria-label={k('Fèmen')} onClick={ui.closeModal}><Ic n="fa-xmark" /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

/** Connexion / inscription. Les onglets servent de titre (pas de titre répété au-dessus) ;
    champs sans icône décorative ; « Mot de passe oublié ? » sur la ligne du libellé ;
    code promo replié derrière un lien. */
function AuthModal() {
  useJC();
  const ui = useUI();
  const tab = ui.authTab;
  const [promo, setPromo] = useState(false);
  const lg = useSubmit('login', f => login(val(f, 'lgU'), val(f, 'lgP')), { modal: true, reset: true });
  const rg = useSubmit('register', f => register(val(f, 'rgT'), val(f, 'rgP')), { modal: true, reset: true });
  const seg = (id: 'login' | 'register', label: string) => (
    <button type="button" role="tab" id={'tab-' + id} aria-selected={tab === id} aria-controls={'pane-' + id}
      className={tab === id ? 'is-on' : ''} onClick={() => ui.setAuthTab(id)}>{label}</button>
  );
  const head = <div className="seg" role="tablist" aria-label={k('Konekte oswa enskri')}>{seg('login', t('cta.login'))}{seg('register', t('cta.register'))}</div>;
  return (
    <Modal id="mAuth" label={k('Konekte oswa enskri')} head={head}>
      <form id="pane-login" role="tabpanel" aria-labelledby="tab-login" className={tab === 'login' ? '' : 'hide'} onSubmit={lg.onSubmit}>
        <div className="field"><label htmlFor="lgU">{k('Nimewo telefòn oswa imèl')}</label>
          <input className="inp" id="lgU" name="lgU" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="+509" required /></div>
        <PassField id="lgP" label={k('Modpas')} auto="current-password"
          extra={<OpenBtn as="a" id="mHelp" className="link">{k('Ou bliye modpas ou?')}</OpenBtn>} />
        <label className="check"><input type="checkbox" defaultChecked /> {k('Kenbe m konekte sou aparèy sa a')}</label>
        <SubmitBtn busy={lg.busy} label={k('Konekte')} />
      </form>

      <form id="pane-register" role="tabpanel" aria-labelledby="tab-register" className={tab === 'register' ? '' : 'hide'} onSubmit={rg.onSubmit}>
        <div className="field-2">
          <div className="field"><label htmlFor="rgF">{k('Prenon')}</label>
            <input className="inp" id="rgF" type="text" autoComplete="given-name" required /></div>
          <div className="field"><label htmlFor="rgL">{k('Non fanmi')}</label>
            <input className="inp" id="rgL" type="text" autoComplete="family-name" required /></div>
        </div>
        <div className="field"><label htmlFor="rgT">{k('Nimewo telefòn')}</label>
          <input className="inp" id="rgT" name="rgT" type="tel" inputMode="tel" autoComplete="tel" placeholder="+509" required />
          <p className="hint">{k('N ap voye yon kòd verifikasyon pa SMS.')}</p></div>
        <PassField id="rgP" label={k('Modpas')} auto="new-password" min={8} hint={k('8 karaktè omwen.')} />
        {promo
          ? <div className="field"><label htmlFor="rgC">{k('Kòd pwomosyon')}</label>
              <input className="inp" id="rgC" type="text" autoComplete="off" autoCapitalize="characters" autoFocus /></div>
          : <button type="button" className="link link-btn" aria-expanded={false} onClick={() => setPromo(true)}>{k('Mwen gen yon kòd pwomosyon')}</button>}
        <label className="check"><input type="checkbox" required /> <span>{k('Mwen gen 18 an oswa plis epi mwen aksepte')}{' '}
          <OpenBtn as="a" id="mHelp" className="link">{k('tèm ak kondisyon')}</OpenBtn>{k(' yo.')}</span></label>
        <label className="check"><input type="checkbox" /> {k('Resevwa òf pa SMS')}</label>
        <SubmitBtn busy={rg.busy} label={k('Kreye kont mwen')} />
      </form>
    </Modal>
  );
}

function DepositModal() {
  useJC();
  const methods = depositMethods();
  const [pick, setMethod] = useState('');
  const method = methods.find(m => m.name === pick)?.name || methods[0]?.name || '';
  const [amount, setAmount] = useState('');
  const [bonus, setBonus] = useState(true);
  const dp = useSubmit('deposit', () => {
    const r = deposit(amount, method, bonus);
    if (r.err) return r.err;
    setAmount('');
    return { err: '', msg: r.bonus ? k('Balans ou ajou. Bonis {b} kredite sou balans bonis ou.', { b: W.fmt(r.bonus) }) : '' };
  }, { modal: true });
  return (
    <Modal id="mDeposit" label={k('Fè yon depo')} title={t('cta.deposit')}>
      <div className="field"><span className="label">{k('Metòd peman')}</span>
        <div className="pay-choice">
          {methods.map(x => (
            <button key={x.id} type="button" className={'chip' + (method === x.name ? ' is-on' : '')} aria-pressed={method === x.name}
              onClick={() => setMethod(x.name)}><Ic n="fa-mobile-screen" /> {x.name}</button>
          ))}
        </div></div>
      <form onSubmit={dp.onSubmit}>
        <div className="field"><label htmlFor="dpA">{k('Montan (G)')}</label>
          <div className="field-ic"><Ic n="bx bxs-coin-stack" />
            <input className="inp has-ic" id="dpA" type="text" inputMode="decimal" placeholder="500" required
              value={amount} onChange={e => setAmount(e.target.value)} /></div>
          <p className="hint">{k('Minimòm {a} · maksimòm {b}', { a: W.fmt(LIMITS.DEP_MIN), b: W.fmt(LIMITS.DEP_MAX) })} · {SETTINGS.deposit.feePct ? k('frè {p} %', { p: SETTINGS.deposit.feePct }) : k('san frè')}</p></div>
        <div className="quick-stakes mb-14">
          {['500', '1000', '2500', '5000'].map(v => <button key={v} type="button" onClick={() => setAmount(v)}>{v}</button>)}
        </div>
        <div className="toggle-row"><Ic n="bx bxs-gift lead" /><span>{k('Bonis premye depo jounen an (10 %, jiska 2 500 G)')}</span>
          <button type="button" className={'switch' + (bonus ? ' is-on' : '')} id="dpBonus" role="switch" aria-checked={bonus}
            aria-label={k('Bonis premye depo')} onClick={() => setBonus(!bonus)} /></div>
        <SubmitBtn busy={dp.busy} label={k('Kontinye')} />
        {SETTINGS.deposit.auto && <p className="hint hint-center-sm"><Ic n="fa-lock" /> {k('Balans ou kredite otomatikman lè peman an konfime.')}</p>}
      </form>
    </Modal>
  );
}

function BetcodeModal() {
  useJC();
  const bc = useSubmit('betcode', f => {
    const items = BETS.loadCode(val(f, 'bcI'));
    if (!items) return k('Betcode sa a pa jwenn.');
    S.load(items); return '';
  }, { modal: true, reset: true });
  return (
    <Modal id="mBetcode" label="Betcode" title="Betcode">
      <p className="hint mb-14">{k('Antre betcode yon zanmi pataje avè w pou chaje menm koupon an.')}</p>
      <form onSubmit={bc.onSubmit}>
        <div className="field"><label htmlFor="bcI">{k('Kòd koupon')}</label>
          <div className="field-ic"><Ic n="fa-hashtag" />
            <input className="inp has-ic inp-code" id="bcI" type="text" placeholder="JWC-" autoComplete="off" required /></div></div>
        <SubmitBtn busy={bc.busy} label={k('Chaje koupon an')} />
      </form>
    </Modal>
  );
}

function HelpModal() {
  useJC();
  return (
    <Modal id="mHelp" label={k('Sipò')} title={k('Sipò JwètCash')}>
      <p className="hint mb-16">{SETTINGS.support.ai
        ? k('Asistans {h} an Kreyòl, an Franse ak an Anglè, ak yon asistan IA.', { h: SETTINGS.support.hours })
        : k('Asistans {h} an Kreyòl, an Franse ak an Anglè.', { h: SETTINGS.support.hours })}</p>
      <div className="stack-sm">
        <button type="button" className="btn btn-ghost btn-block btn-lg btn-start"><i className="fa-brands fa-whatsapp" aria-hidden="true" /> WhatsApp</button>
        <button type="button" className="btn btn-ghost btn-block btn-lg btn-start"><i className="fa-brands fa-telegram" aria-hidden="true" /> Telegram</button>
        <button type="button" className="btn btn-ghost btn-block btn-lg btn-start"><Ic n="fa-envelope" /> {k('Imèl')}</button>
        <button type="button" className="btn btn-accent btn-block btn-lg"><Ic n="fa-comments" /> {k('Chat an dirèk')}</button>
      </div>
      <div className="divider">{k('Jwe responsab')}</div>
      <p className="hint">{k('Ou ka mete yon limit depo, yon limit pèt oswa yon time-out nenpòt lè nan kont ou. Si jwèt la sispann amize w, kanpe epi pale ak yon moun ou fè konfyans.')}</p>
    </Modal>
  );
}

export function Modals() {
  return <><AuthModal /><DepositModal /><BetcodeModal /><HelpModal /></>;
}
