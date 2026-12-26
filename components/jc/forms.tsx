'use client';
/* ==========================================================================
   JwètCash — Envoi des formulaires : contrôle de session, règle métier,
   bouton en attente 600 ms, puis message de confirmation.
   ========================================================================== */
import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { k } from '@/lib/jc/i18n';
import { isAuth } from '@/lib/jc/session';
import { Ic, useUI } from './ui';

export type FormKind = 'login' | 'register' | 'deposit' | 'withdraw' | 'profile' | 'password' | 'limits' | 'betcode';
const NEEDS_AUTH: FormKind[] = ['deposit', 'withdraw', 'profile', 'password', 'limits'];
const MSG: Record<FormKind, [string, string]> = {
  login:    ['Byenveni!', 'Ou konekte. Bòn chans!'],
  register: ['Kont ou kreye', 'Nou voye yon kòd pa SMS pou verifye nimewo w.'],
  deposit:  ['Depo resevwa', 'Balans ou ajou.'],
  withdraw: ['Retrè mande', 'Lajan an rezève. N ap voye l sou kont ou a. Ou ka anile l tank li an atant.'],
  profile:  ['Pwofil ajou', 'Chanjman yo anrejistre.'],
  password: ['Modpas chanje', 'Sèvi ak nouvo modpas la pwochen fwa ou konekte.'],
  limits:   ['Limit anrejistre', 'Limit yo aplike imedyatman.'],
  betcode:  ['Betcode chaje', 'Koupon an chaje nan panèl paryaj ou.']
};

/** Renvoie `busy` et le gestionnaire d'envoi. `apply` renvoie une erreur ou '' ; `msg` remplace le texte de succès. */
export function useSubmit(kind: FormKind, apply: (f: HTMLFormElement) => string | { err: string; msg?: string },
                          opts: { modal?: boolean; reset?: boolean } = {}) {
  const ui = useUI();
  const [busy, setBusy] = useState(false);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const f = e.currentTarget;
    if (NEEDS_AUTH.includes(kind) && !isAuth()) { if (opts.modal) ui.closeModal(); ui.requireAuth(); return; }
    const r = apply(f);
    const err = typeof r === 'string' ? r : r.err;
    if (err) { ui.toast('err', k('Pa valid'), k(err), 5000); return; }
    const msg = typeof r === 'string' ? '' : r.msg || '';
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      if (opts.modal) ui.closeModal();
      if (opts.reset) f.reset();
      ui.toast('ok', k(MSG[kind][0]), msg || k(MSG[kind][1]));
    }, 600);
  };
  return { busy, onSubmit };
}

export function SubmitBtn({ busy, label, className = 'btn btn-accent btn-block btn-lg' }: { busy: boolean; label: string; className?: string }) {
  return (
    <button className={className} type="submit" disabled={busy}>
      {busy ? <i className="fa-solid fa-circle-notch fa-spin" /> : label}
    </button>
  );
}

/** Champ mot de passe avec œil (montrer / cacher). */
export function PassField({ id, label, auto, min, hint, extra }: { id: string; label: string; auto: string; min?: number; hint?: string; extra?: ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      {extra ? <div className="field-top"><label htmlFor={id}>{label}</label>{extra}</div> : <label htmlFor={id}>{label}</label>}
      <div className="field-ic">
        <input className="inp has-eye" id={id} name={id} type={show ? 'text' : 'password'} autoComplete={auto} minLength={min} required />
        <button type="button" className="eye" aria-pressed={show} aria-label={k(show ? 'Kache modpas la' : 'Montre modpas la')}
          onClick={() => setShow(s => !s)}><Ic n={show ? 'fa-eye-slash' : 'fa-eye'} /></button></div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

/** Interrupteur simple (préférence d'affichage). */
export function Switch({ on: init = true, label, onChange }: { on?: boolean; label: string; onChange?: (v: boolean) => void }) {
  const [on, setOn] = useState(init);
  return (
    <button type="button" className={'switch' + (on ? ' is-on' : '')} role="switch" aria-checked={on} aria-label={label}
      onClick={() => { setOn(!on); onChange?.(!on); }} />
  );
}

/** Valeur d'un champ du formulaire par son id. */
export const val = (f: HTMLFormElement, id: string) => {
  const el = f.querySelector<HTMLInputElement | HTMLSelectElement>('#' + id);
  return el ? el.value.trim() : '';
};
