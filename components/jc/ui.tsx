'use client';
/* ==========================================================================
   JwètCash — État de l'interface (modales, tiroir, coupon mobile, compte,
   toasts) et raccourcis métier partagés (choisir une cote, parier, cash-out).
   ========================================================================== */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { getVersion, on, subscribe } from '@/lib/jc/core';
import { cashout } from '@/lib/jc/engine';
import { CHANGED, LABEL, getLang, k, setLang, t } from '@/lib/jc/i18n';
import type { Lang } from '@/lib/jc/i18n';
import { isAuth } from '@/lib/jc/session';
import * as S from '@/lib/jc/slip';
import { quote } from '@/lib/jc/sportsbook';
import type { Bet } from '@/lib/jc/wallet';

/** Redessine le composant à chaque évènement métier (direct, coupon, solde…). */
export function useJC() { return useSyncExternalStore(subscribe, getVersion, () => 0); }

export type ModalId = 'mAuth' | 'mDeposit' | 'mBetcode' | 'mHelp';
export type AcctView = 'profile' | 'wallet' | 'withdraw' | 'bonus' | 'tx' | 'bets' | 'history'
  | 'msg' | 'notif' | 'fav' | 'responsible' | 'settings' | 'logout';
export type ToastType = 'ok' | 'err' | 'info';
interface ToastItem { id: number; type: ToastType; title: string; msg: string; out: boolean }
interface Acct { open: boolean; view: AcctView; side: boolean }

interface UI {
  toasts: ToastItem[];
  toast: (type: ToastType, title: string, msg: string, ms?: number) => void;
  modal: ModalId | null;
  openModal: (id: ModalId) => void;
  closeModal: () => void;
  authTab: 'login' | 'register';
  setAuthTab: (k: 'login' | 'register') => void;
  requireAuth: (msg?: string) => boolean;
  drawer: boolean;
  setDrawer: (v: boolean) => void;
  sheet: boolean;
  openSheet: () => void;
  closeSheet: () => void;
  acct: Acct;
  showAcct: (v: AcctView) => void;
  closeAcct: () => void;
  setAcctSide: () => void;
  rail: boolean;
  setRail: (v: boolean) => void;
  dd: string | null;
  setDd: (v: string | null) => void;
  chooseLang: (l: Lang) => void;
  pickOdd: (sel: S.Sel) => void;
  placeSlip: () => void;
  cashoutBet: (id: string, seen?: number) => void;
}

const Ctx = createContext<UI | null>(null);
export function useUI() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useUI hors de UIProvider');
  return v;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea';
const MOBILE_MAX = 1180;

export function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [modal, setModal] = useState<ModalId | null>(null);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [drawer, setDrawer] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [acct, setAcct] = useState<Acct>({ open: false, view: 'profile', side: false });
  const [rail, setRail] = useState(false);
  const [dd, setDd] = useState<string | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const seq = useRef(0);

  /* ---------- Toasts ---------- */
  const toast = useCallback((type: ToastType, title: string, msg: string, ms = 3600) => {
    const id = ++seq.current;
    setToasts(l => [...l, { id, type, title, msg, out: false }]);
    setTimeout(() => {
      setToasts(l => l.map(x => x.id === id ? { ...x, out: true } : x));
      setTimeout(() => setToasts(l => l.filter(x => x.id !== id)), 280);
    }, ms);
  }, []);

  /* ---------- Modales ---------- */
  const openModal = useCallback((id: ModalId) => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setModal(id); setDrawer(false); setDd(null);
    setTimeout(() => document.querySelector<HTMLElement>(`#${id} input,#${id} button,#${id} select`)?.focus(), 90);
  }, []);
  const closeModal = useCallback(() => { setModal(null); lastFocus.current?.focus?.(); }, []);

  const requireAuth = useCallback((msg?: string) => {
    if (isAuth()) return true;
    toast('info', t('cta.login'), msg || k('Konekte oswa kreye yon kont pou w kontinye.'));
    setAuthTab('login'); openModal('mAuth');
    return false;
  }, [toast, openModal]);

  /* ---------- Coupon mobile (feuille du bas, ≤ 1180 px) ---------- */
  const openSheet = useCallback(() => setSheet(true), []);
  const closeSheet = useCallback(() => setSheet(false), []);

  /* ---------- Panneau compte ---------- */
  const acctOpen = useRef(false);
  useEffect(() => { acctOpen.current = acct.open; }, [acct.open]);
  const showAcct = useCallback((view: AcctView) => {
    if (!acctOpen.current) {
      if (view !== 'responsible' && !requireAuth()) return;
      lastFocus.current = document.activeElement as HTMLElement | null;
    }
    acctOpen.current = true;
    setAcct({ open: true, view, side: false });
    setRail(false); setDd(null); setDrawer(false);
  }, [requireAuth]);
  const closeAcct = useCallback(() => {
    acctOpen.current = false;
    setAcct(a => ({ ...a, open: false, side: false }));
    lastFocus.current?.focus?.();
  }, []);
  const setAcctSide = useCallback(() => setAcct(a => ({ ...a, side: true })), []);

  /* ---------- Langue ---------- */
  const chooseLang = useCallback((l: Lang) => {
    setLang(l); setDd(null);
    toast('ok', LABEL[getLang()], CHANGED[getLang()] || CHANGED.ht);
  }, [toast]);

  /* ---------- Paris ---------- */
  const pickOdd = useCallback((sel: S.Sel) => {
    if (S.state.quickBet && !S.has(sel.key)) {
      if (!requireAuth(k('Konekte pou w itilize QuickBet.'))) return;
      const r = S.quick(sel, quote);
      if (r.ok) toast('ok', 'QuickBet', `${r.bet.id} · ${sel.match} (${k(sel.pick)}) · ` + k('mize {s} G', { s: S.fmt(r.bet.stake) }));
      else toast('err', r.title, r.msg);
      return;
    }
    // Mobile : la sélection va dans le bandeau flottant du coupon ; la feuille ne s'ouvre qu'à la demande.
    S.toggle(sel);
  }, [requireAuth, toast]);

  const placeSlip = useCallback(() => {
    if (!requireAuth(k('Konekte pou w ka plase paryaj ou.'))) { setSheet(false); return; }
    const r = S.place(quote);
    if (!r.ok) { toast('err', r.title, r.msg, 5000); return; }
    const b = r.bet;
    toast('ok', k('Paryaj anrejistre'),
      `${b.id} · ` + k('{n} seleksyon · mize {s} G · gany potansyèl {w} G', { n: b.items.length, s: S.fmt(b.stake), w: S.fmt(b.win) })
      + (r.repriced ? ' · ' + k('kòt mete ajou') : ''), 6000);
    setSheet(false);
  }, [requireAuth, toast]);

  const cashoutBet = useCallback((id: string, seen?: number) => {
    const r = cashout(id, seen);
    if (r.ok) toast('ok', k('Kachout fèt'), `${id} · ` + k('{v} G mete sou balans ou.', { v: S.fmt(r.value) }));
    else if (r.why === 'changed') toast('err', k('Valè a chanje'), k('Nouvo valè kachout : {v} G. Eseye ankò.', { v: S.fmt(r.value || 0) }), 5000);
    else toast('err', k('Kachout pa disponib'), k(r.why === 'suspended' ? 'Mache a sispann pou kounye a.' : 'Paryaj sa a pa ka kach ankò.'));
  }, [toast]);

  /* ---------- Notifications métier ---------- */
  useEffect(() => {
    const offs = [
      on('settled', (list: Bet[]) => list.forEach(b => {
        if (b.status === 'won') toast('ok', k('Paryaj genyen'), `${b.id} · ` + k('+{v} G sou balans ou.', { v: S.fmt(b.payout || 0) }), 6000);
        else if (b.status === 'void') toast('info', k('Paryaj anile'), `${b.id} · ` + k('mize a ranbouse.'), 6000);
        else toast('err', k('Paryaj pèdi'), `${b.id} · ${b.items.length > 1 ? k('{n} seleksyon', { n: b.items.length }) : b.items[0].match}.`, 5000);
      })),
      on('wd', (w: unknown) => { if (!w) toast('ok', k('Retrè peye'), k('Lajan an voye sou kont ou.'), 5000); })
    ];
    return () => offs.forEach(f => f());
  }, [toast]);

  /* ---------- Clavier : Échap ferme tout, Tab reste dans la modale ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('.overlay.is-open')) { setModal(null); lastFocus.current?.focus?.(); }
        setDrawer(false); setDd(null); setSheet(false); setRail(false);
        acctOpen.current = false;
        setAcct(a => a.open ? { ...a, open: false, side: false } : a);
        return;
      }
      if (e.key !== 'Tab') return;
      const m = document.querySelector('.overlay.is-open .modal'); if (!m) return;
      const f = Array.from(m.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  /* ---------- Clic hors d'un menu déroulant ou du rail ---------- */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target as Element | null;
      if (!el?.closest?.('.dropdown')) setDd(null);
      if (!el?.closest?.('#rail') && !el?.closest?.('#railBtn')) setRail(false);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  /* ---------- La feuille du coupon n'existe qu'en dessous de 1180 px ---------- */
  useEffect(() => {
    const onResize = () => { if (window.innerWidth > MOBILE_MAX) setSheet(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* ---------- Changement de page : on referme tiroir, menus, feuille, compte ---------- */
  const pathname = usePathname();
  const search = useSearchParams().toString();
  useEffect(() => {
    setDrawer(false); setDd(null); setSheet(false); setRail(false);
    acctOpen.current = false;
    setAcct(a => a.open ? { ...a, open: false, side: false } : a);
  }, [pathname, search]);

  /* ---------- Défilement de la page bloqué sous un calque ---------- */
  const locked = !!modal || drawer || sheet || acct.open;
  useEffect(() => {
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [locked]);

  const value = useMemo<UI>(() => ({
    toasts, toast, modal, openModal, closeModal, authTab, setAuthTab, requireAuth,
    drawer, setDrawer, sheet, openSheet, closeSheet, acct, showAcct, closeAcct, setAcctSide,
    rail, setRail, dd, setDd, chooseLang, pickOdd, placeSlip, cashoutBet
  }), [toasts, toast, modal, openModal, closeModal, authTab, requireAuth, drawer, sheet, openSheet, closeSheet,
       acct, showAcct, closeAcct, setAcctSide, rail, dd, chooseLang, pickOdd, placeSlip, cashoutBet]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Icône décorative. « jc-<nom> » = icône maison (public/images/icons/<nom>.png, masque CSS
    qui prend la couleur du texte : état actif, thème clair ou sombre) ; sinon Font Awesome / Boxicons.
    Des classes en plus peuvent suivre le nom : « jc-live lead ». */
export const Ic = ({ n }: { n: string }) => {
  if (n.startsWith('jc-')) {
    const [g, ...rest] = n.split(' ');
    return <i className={['gl', 'gl-' + g.slice(3), ...rest].join(' ')} aria-hidden="true" />;
  }
  return <i className={`fa-solid ${n}`} aria-hidden="true" />;
};

/** Icône 3D des états vides (public/images/empty/<n>.webp, 192 px affichés à 96 px ; small = 48 px). */
export type EmptyName = 'coupon' | 'open' | 'history' | 'wallet' | 'favorites' | 'search' | 'calendar' | 'lost';
export const EmptyArt = ({ n, small }: { n: EmptyName; small?: boolean }) => (
  <img className={'empty-art' + (small ? ' is-sm' : '')} src={'/images/empty/' + n + '.webp'} width={192} height={192}
    alt="" aria-hidden="true" loading="lazy" decoding="async" />
);
