'use client';
/* ==========================================================================
   JwètCash — Shell commun : barre du haut, rail, tiroir, pied de page,
   barre d'onglets, bouton coupon, retour en haut, consentement, toasts.
   ========================================================================== */
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { store } from '@/lib/jc/core';
import { GAMES } from '@/lib/jc/data';
import { LABEL, LANGS, SHORT, getLang, k, t } from '@/lib/jc/i18n';
import type { Lang } from '@/lib/jc/i18n';
import { searchAll } from '@/lib/jc/search';
import type { Hit } from '@/lib/jc/search';
import { bonusBal } from '@/lib/jc/session';
import * as S from '@/lib/jc/slip';
import { LIVE, leagueRow } from '@/lib/jc/sportsbook';
import { getTheme, setTheme } from '@/lib/jc/theme';
import { BETS, WALLET } from '@/lib/jc/wallet';
import { fmtOdd } from './board';
import { Flag, LeagueMark } from './flag';
import type { FlagCode } from './flag';
import { Ic, useJC, useUI } from './ui';
import type { AcctView, ModalId } from './ui';

export type PageKey = 'home' | 'sports' | 'live' | 'games' | 'promos' | 'faq' | 'other';
export function pageOf(path: string): PageKey {
  if (path === '/') return 'home';
  if (path.startsWith('/sports')) return 'sports';
  if (path.startsWith('/live')) return 'live';
  if (path.startsWith('/games')) return 'games';
  if (path.startsWith('/promotions')) return 'promos';
  if (path.startsWith('/faq')) return 'faq';
  return 'other';
}

/* Logo officiel détouré (public/_logo/web, hauteur 96 px = 3× l'affichage). */
export const Logo = () => (
  <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="logo-full" src="/_logo/web/full-logo-accent-nav.png" width={681} height={96} alt="JwètCash" decoding="async" />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="logo-mark" src="/_logo/web/logo-accent-nav.png" width={144} height={96} alt="" aria-hidden="true" decoding="async" />
  </>
);

const LANG_FLAG: Record<Lang, FlagCode> = { ht: 'ht', fr: 'fr', en: 'us', es: 'es' };
const FlagOf = ({ l, size = 20 }: { l: Lang; size?: number }) => <Flag code={LANG_FLAG[l]} size={size} />;
export const LANG_CHIP: Record<Lang, string> = { ht: 'Kreyòl', fr: 'Français', en: 'English', es: 'Español' };

const liveCount = () => LIVE.filter(m => !m.done).length;

/** Bouton qui ouvre une modale (ferme le tiroir au passage). */
export function OpenBtn({ id, auth, className, children, as = 'button', label }:
  { id: ModalId; auth?: 'login' | 'register'; className?: string; children: React.ReactNode; as?: 'button' | 'a'; label?: string }) {
  const ui = useUI();
  const go = (e: React.MouseEvent) => { e.preventDefault(); if (auth) ui.setAuthTab(auth); ui.openModal(id); };
  if (as === 'a') return <a href="#" className={className} onClick={go} aria-label={label}>{children}</a>;
  return <button type="button" className={className} onClick={go} aria-label={label}>{children}</button>;
}
/** Bouton qui ouvre une vue du panneau compte. */
export function AcctBtn({ v, className, children, as = 'button', role }:
  { v: AcctView; className?: string; children: React.ReactNode; as?: 'button' | 'a'; role?: string }) {
  const ui = useUI();
  const go = (e: React.MouseEvent) => { e.preventDefault(); ui.showAcct(v); };
  if (as === 'a') return <a href="#" className={className} onClick={go}>{children}</a>;
  return <button type="button" className={className} onClick={go} role={role}>{children}</button>;
}

/* ---------- Recherche (barre du haut et tiroir) ---------- */
function Search({ id, onPick }: { id: string; onPick: () => void }) {
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  useEffect(() => {
    const tm = setTimeout(() => setHits(searchAll(q)), 160);
    return () => clearTimeout(tm);
  }, [q]);
  return (
    <>
      <label className="searchbar searchbar-flush"><Ic n="fa-magnifying-glass" />
        <input id={id} type="search" placeholder={t('search.ph')} aria-label={k('Rechèch')} autoComplete="off"
          value={q} onChange={e => setQ(e.target.value)} /></label>
      <div className="sresults">
        {hits.length ? hits.map((x, i) => (
          <Link key={i} className="sresult" href={x.href} onClick={() => { setQ(''); onPick(); }}>
            <Ic n={x.i} /><span>{k(x.t)}</span><span className="k">{k(x.k)}</span>
          </Link>
        )) : q.trim().length > 1 ? <p className="sempty">{k('Pa gen rezilta pou « {q} ».', { q: q.trim() })}</p> : null}
      </div>
    </>
  );
}

/* ---------- Catégories : bande du haut (bureau) et bandeau d'accueil (mobile) ---------- */
export type Cat = { id: string; label: string; href: string; icon: string; on: boolean; n?: number };
export function catItems(page: PageKey, n: number): Cat[] {
  return [
    { id: 'home', label: k('Top paryaj'), href: '/', icon: 'jc-popular', on: page === 'home' },
    { id: 'sports', label: t('nav.sports'), href: '/sports', icon: 'jc-sports', on: page === 'sports' },
    { id: 'live', label: t('tab.live'), href: '/live', icon: 'jc-live', on: page === 'live', n },
    { id: 'games', label: t('nav.fastgames'), href: '/games', icon: 'bx bxs-joystick', on: page === 'games' },
    { id: 'promos', label: t('nav.promos'), href: '/promotions', icon: 'bx bxs-gift', on: page === 'promos' },
    { id: 'faq', label: k('FAQ'), href: '/faq', icon: 'fa-circle-question', on: page === 'faq' }
  ];
}

/** Choix de la langue. `ids` : seule l'instance de la barre du haut porte les identifiants historiques. */
function LangDD({ dd, className, ids }: { dd: string; className: string; ids?: boolean }) {
  const ui = useUI();
  const lang = getLang();
  return (
    <div className={'dropdown lang-dd ' + className + (ui.dd === dd ? ' is-open' : '')}>
      <button type="button" className="lang" aria-haspopup="true" aria-expanded={ui.dd === dd} aria-label={t('lang.change')}
        onClick={e => { e.stopPropagation(); ui.setDd(ui.dd === dd ? null : dd); }}>
        <span id={ids ? 'langFlag' : undefined} className="lang-flag"><FlagOf l={lang} /></span>
        <span id={ids ? 'langShort' : undefined} className="lang-short">{SHORT[lang]}</span><Ic n="fa-chevron-down caret-xs" />
      </button>
      <div className="dropdown-panel" id={ids ? 'langPanel' : undefined} role="menu">
        <div className="hd">{t('lang.title')}</div>
        {LANGS.map(l => (
          <button key={l} type="button" className={lang === l ? 'is-on' : ''} role="menuitem" onClick={() => ui.chooseLang(l)}>
            <FlagOf l={l} /> <span className="lang-name">{LABEL[l]}</span><span className="lang-code">{SHORT[l]}</span>
            {lang === l && <i className="fa-solid fa-check tick" aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Barre du haut + rail ---------- */
export function Header({ page }: { page: PageKey }) {
  useJC();
  const ui = useUI();
  const n = liveCount();
  const ddCls = (id: string, base: string) => base + (ui.dd === id ? ' is-open' : '');
  const toggle = (id: string) => (e: React.MouseEvent) => { e.stopPropagation(); ui.setDd(ui.dd === id ? null : id); };
  const cats = catItems(page, n);
  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <Link className="logo" href="/" aria-label={k('JwètCash — Akèy')}><Logo /></Link>

          <div className="tb-search d-only" role="search">
            <Search id="searchInput" onPick={() => (document.activeElement as HTMLElement | null)?.blur()} />
          </div>

          <div className="topbar-right">
            <ThemeBtn className="d-only" />

            <LangDD dd="lang" className="tb-lang" ids />

            <OpenBtn id="mAuth" auth="login" className="btn btn-ghost btn-sm guest-only">{t('cta.login')}</OpenBtn>
            <OpenBtn id="mAuth" auth="register" className="btn btn-accent btn-sm guest-only">{t('cta.register')}</OpenBtn>

            <div className="balance auth-only" title={k('Balans')}>
              <div><small>{t('ui.balance')}</small><b className="mono">{WALLET.fmt(WALLET.get())}</b></div>
              <OpenBtn id="mDeposit" className="dep" label={k('Fè yon depo')}><Ic n="fa-plus" /></OpenBtn>
            </div>
            <div className={ddCls('notif', 'dropdown auth-only d-only')}>
              <button type="button" className="tb-btn" aria-haspopup="true" aria-expanded={ui.dd === 'notif'} aria-label={k('Notifikasyon')}
                onClick={toggle('notif')}>
                <i className="fa-solid bx bxs-bell" aria-hidden="true" /><span className="dot">2</span>
              </button>
              <div className="dropdown-panel dp-wide" role="menu">
                <div className="hd">{k('Notifikasyon')}</div>
                <div className="notif"><span className="ic"><Ic n="bx bxs-gift" /></span>
                  <div><b>{k('Bonis premye depo jounen an')}</b><span>{k('10 % sou premye depo ou fè jodi a, jiska 2 500 G.')}</span><time>{k('Jodi a')}</time></div></div>
                <div className="notif"><span className="ic"><Ic n="jc-live" /></span>
                  <div><b>{k('Match an dirèk')}</b><span>{k('Foutbòl ak tenis de tab ap jwe kounye a.')}</span><time>{k('Kounye a')}</time></div></div>
                <div className="sep" />
                <AcctBtn v="notif" role="menuitem"><Ic n="fa-list" /> {k('Tout notifikasyon yo')}</AcctBtn>
              </div>
            </div>
            <button type="button" className="avatar auth-only" id="acctBtn" aria-label={k('Kont mwen')} title={k('Kont mwen')}
              onClick={() => ui.showAcct('profile')}><i className="fa-solid bx bxs-user-circle" aria-hidden="true" /></button>
            <button type="button" className="tb-btn auth-only d-only" id="railBtn" aria-label={k('Rakoursi kont')} aria-expanded={ui.rail}
              title={k('Rakoursi')} onClick={e => { e.stopPropagation(); ui.setRail(!ui.rail); }}><Ic n="fa-ellipsis-vertical" /></button>
          </div>
        </div>

        {/* Bande des catégories (bureau) : icône + libellé, actif en sarcelle ; Mes paris et langue à droite. */}
        <nav className="catbar" aria-label={k('Kategori')}>
          <div className="catbar-in">
            <div className="cat-list">
              {cats.map(c => (
                <Link key={c.id} className={'nav-item cat-item' + (c.on ? ' is-active' : '')} href={c.href} aria-current={c.on ? 'page' : undefined}>
                  <Ic n={c.icon} /><span>{c.label}</span>
                  {c.n ? <span className="badge badge-live">{c.n}</span> : null}
                </Link>
              ))}
            </div>
            <div className="cat-right">
              <HistoryBtn className="nav-item cat-item" />
              <LangDD dd="lang2" className="cat-lang" />
            </div>
          </div>
        </nav>
      </header>

      <div className={'rail' + (ui.rail ? ' is-open' : '')} id="rail" role="toolbar" aria-label={k('Rakoursi kont')}>
        <AcctBtn v="bets"><Ic n="jc-history" /><span className="rail-tip">{k('Istorik paryaj')}</span></AcctBtn>
        <AcctBtn v="notif"><i className="fa-solid bx bxs-bell" aria-hidden="true" /><span className="rail-tip">{k('Notifikasyon')}</span></AcctBtn>
        <AcctBtn v="fav"><i className="fa-solid bx bxs-star" aria-hidden="true" /><span className="rail-tip">{k('Favori')}</span></AcctBtn>
        <AcctBtn v="bonus"><Ic n="bx bxs-gift" /><span className="rail-tip">{k('Bonis yo')}</span></AcctBtn>
        <span className="sep" />
        <AcctBtn v="settings"><Ic n="fa-gear" /><span className="rail-tip">{k('Paramèt')}</span></AcctBtn>
        <AcctBtn v="responsible"><Ic n="fa-shield-halved" /><span className="rail-tip">{k('Jwe responsab')}</span></AcctBtn>
      </div>
    </>
  );
}

/* ---------- Thème : bouton (barre du haut) et choix (tiroir, paramètres) ---------- */
export function ThemeBtn({ className = '' }: { className?: string }) {
  useJC();
  const dark = getTheme() === 'dark';
  const label = t(dark ? 'theme.toLight' : 'theme.toDark');
  return (
    <button type="button" className={('tb-btn theme-btn ' + className).trim()} aria-label={label} title={label}
      onClick={() => setTheme(dark ? 'light' : 'dark')}><Ic n={dark ? 'fa-sun' : 'fa-moon'} /></button>
  );
}
export function ThemeChips({ className = 'drawer-langs' }: { className?: string }) {
  useJC();
  const th = getTheme();
  return (
    <div className={className} role="group" aria-label={t('theme.title')}>
      <button type="button" className={'chip chip-lang' + (th === 'dark' ? ' is-on' : '')} aria-pressed={th === 'dark'}
        onClick={() => setTheme('dark')}><Ic n="fa-moon" />{t('theme.dark')}</button>
      <button type="button" className={'chip chip-lang' + (th === 'light' ? ' is-on' : '')} aria-pressed={th === 'light'}
        onClick={() => setTheme('light')}><Ic n="fa-sun" />{t('theme.light')}</button>
    </div>
  );
}

/* ---------- Voile + tiroir mobile (le « Menu » de la barre du bas) ---------- */
const TOP_LG = ['ucl', 'epl', 'lal', 'sea', 'bun', 'l1'];
export function Drawer({ page }: { page: PageKey }) {
  useJC();
  const ui = useUI();
  const lang = getLang();
  const n = liveCount();
  const scrimOpen = ui.drawer || ui.sheet || ui.acct.open;
  const close = () => ui.setDrawer(false);
  return (
    <>
      <div className={'scrim' + (scrimOpen ? ' is-open' : '')} id="scrim"
        onClick={() => { ui.setDrawer(false); ui.closeSheet(); if (ui.acct.open) ui.closeAcct(); }} />
      <aside className={'drawer' + (ui.drawer ? ' is-open' : '')} id="drawer" aria-label={k('Meni')}>
        <div className="drawer-head">
          <span className="logo"><Logo /></span>
          <button type="button" className="modal-x" id="drawerClose" aria-label={k('Fèmen')} onClick={close}><Ic n="fa-xmark" /></button>
        </div>
        <div className="drawer-sec drawer-auth guest-only">
          <OpenBtn id="mAuth" auth="register" className="btn btn-accent grow">{t('cta.register')}</OpenBtn>
          <OpenBtn id="mAuth" auth="login" className="btn btn-ghost grow">{t('cta.login')}</OpenBtn>
        </div>
        <div className="drawer-sec drawer-search">
          <Search id="searchInputM" onPick={close} />
        </div>
        <div className="drawer-sec">
          <div className="dr-tiles">
            <Link className={'dr-tile' + (page === 'sports' ? ' is-active' : '')} href="/sports" onClick={close}><Ic n="jc-football" /><span>{t('nav.football')}</span></Link>
            <Link className="dr-tile" href="/sports?sport=tt" onClick={close}><Ic n="jc-table-tennis" /><span>{t('nav.tt')}</span></Link>
            <Link className={'dr-tile' + (page === 'live' ? ' is-active' : '')} href="/live" onClick={close}><Ic n="jc-live" /><span>{t('tab.live')}</span>
              {n > 0 && <b className="dr-n">{n}</b>}</Link>
            {GAMES.map(g => <Link key={g.id} className="dr-tile" href={'/games?g=' + g.id} onClick={close}><Ic n={g.icon} /><span>{g.name}</span></Link>)}
          </div>
        </div>
        <div className="drawer-sec">
          <h5>{k('Konpetisyon popilè')}</h5>
          {TOP_LG.map(id => (
            <Link key={id} className="dr" href={'/sports?lg=' + id} onClick={close}>
              <LeagueMark id={id} flag={(leagueRow(id)?.flag || 'world') as FlagCode} size={20} /> <span>{leagueRow(id)?.name || id}</span>
              <Ic n="fa-chevron-right caret" /></Link>
          ))}
        </div>
        <div className="drawer-sec">
          <h5>{t('dr.acct')}</h5>
          <AcctBtn as="a" v="profile" className="dr auth-only"><Ic n="fa-user" /> {t('dr.acct')}</AcctBtn>
          <OpenBtn as="a" id="mDeposit" className="dr auth-only"><Ic n="bx bxs-wallet" /> {t('dr.wallet')}</OpenBtn>
          <AcctBtn as="a" v="bets" className="dr auth-only"><Ic n="jc-history" /> {t('dr.bets')}</AcctBtn>
          <Link className={'dr' + (page === 'promos' ? ' is-active' : '')} href="/promotions" onClick={close}><Ic n="bx bxs-gift" /> <span>{t('nav.promos')}</span></Link>
          <OpenBtn as="a" id="mBetcode" className="dr"><Ic n="fa-barcode" /> Betcode</OpenBtn>
          <AcctBtn as="a" v="responsible" className="dr"><Ic n="fa-shield-halved" /> {t('dr.resp')}</AcctBtn>
          <Link className={'dr' + (page === 'faq' ? ' is-active' : '')} href="/faq" onClick={close}><Ic n="fa-circle-question" /> <span>{k('FAQ')}</span></Link>
          <OpenBtn as="a" id="mHelp" className="dr"><Ic n="fa-headset" /> {t('dr.help')}</OpenBtn>
        </div>
        <div className="drawer-sec">
          <h5>{t('lang.title')}</h5>
          <div className="drawer-langs">
            {LANGS.map(l => <button key={l} type="button" className={'chip chip-lang' + (lang === l ? ' is-on' : '')} aria-pressed={lang === l}
              onClick={() => ui.chooseLang(l)}><FlagOf l={l} size={18} />{LANG_CHIP[l]}</button>)}
          </div>
        </div>
        <div className="drawer-sec">
          <h5>{t('theme.title')}</h5>
          <ThemeChips />
        </div>
        <div className="drawer-sec drawer-foot">
          <h5>{t('dr.pay')}</h5>
          <PayLogos className="foot-pay drawer-pay" />
          <p className="drawer-legal"><span className="age" aria-label={k('18 an oswa plis')}>18+</span> {t('foot.resp')}</p>
          <p className="drawer-legal">
            <OpenBtn as="a" id="mHelp" className="link">{t('foot.terms')}</OpenBtn> · <OpenBtn as="a" id="mHelp" className="link">{t('foot.privacy')}</OpenBtn> · © 2026 JwètCash
          </p>
        </div>
      </aside>
    </>
  );
}

/* ---------- Moyens de paiement (public/images/payment-method, copies réduites dans web/) ---------- */
const PAY: { src: string; alt: string; w: number; tone: 'dark' | 'light' | 'fill' }[] = [
  { src: '/images/payment-method/web/moncash.webp', alt: 'MonCash', w: 107, tone: 'dark' },
  { src: '/images/payment-method/web/natcash.webp', alt: 'NatCash', w: 147, tone: 'dark' },
  { src: '/images/payment-method/web/mastercard.svg', alt: 'Mastercard', w: 91, tone: 'light' },
  { src: '/images/payment-method/web/sogebank.webp', alt: 'Groupe Sogebank', w: 425, tone: 'fill' },
  { src: '/images/payment-method/web/wise.webp', alt: 'Wise', w: 214, tone: 'fill' }
];
export function PayLogos({ className = 'foot-pay' }: { className?: string }) {
  return (
    <ul className={className} aria-label={k('Metòd peman')}>
      {PAY.map(p => (
        <li key={p.alt} className={'pay pay-' + p.tone}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.src} alt={p.alt} width={p.w} height={72} loading="lazy" decoding="async" />
        </li>
      ))}
    </ul>
  );
}

/* ---------- Pied de page ---------- */
export function Footer() {
  useJC();
  return (
    <footer className="footer">
      <div className="foot-in">
        <div className="foot-top">
          <div className="foot-brand">
            <Link className="logo" href="/" aria-label={k('JwètCash — Akèy')}><Logo /></Link>
            <p>{t('foot.tag')}</p>
          </div>
          <nav className="foot-links" aria-label={k('Lyen')}>
            <div className="foot-col"><h5>{t('dr.bet')}</h5>
              <Link href="/sports">{t('nav.football')}</Link>
              <Link href="/sports?sport=tt">{t('nav.tt')}</Link>
              <Link href="/live">{t('nav.live')}</Link></div>
            <div className="foot-col"><h5>{t('nav.fastgames')}</h5>
              {GAMES.map(g => <Link key={g.id} href={'/games?g=' + g.id}>{g.name}</Link>)}</div>
            <div className="foot-col"><h5>{t('nav.help')}</h5>
              <Link href="/faq">{k('FAQ')}</Link>
              <OpenBtn as="a" id="mHelp">{t('foot.contact')}</OpenBtn>
              <OpenBtn as="a" id="mHelp">{t('foot.rules')}</OpenBtn>
              <Link href="/promotions">{t('nav.promos')}</Link></div>
          </nav>
        </div>
        <PayLogos />
        <div className="foot-bottom">
          <span className="age" aria-label={k('18 an oswa plis')}>18+</span>
          <span>{t('foot.resp')}</span>
          <span className="foot-legal">
            <OpenBtn as="a" id="mHelp">{t('foot.terms')}</OpenBtn>
            <OpenBtn as="a" id="mHelp">{t('foot.privacy')}</OpenBtn>
            <AcctBtn as="a" v="responsible">{t('foot.limits')}</AcctBtn>
            <span>{k('© 2026 JwètCash · Ayiti')}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

/* ---------- Barre d'onglets mobile ---------- */
/** 5e entrée de navigation : « Mes paris » (compte), avec le nombre de paris en cours. */
const openBets = () => BETS.all().filter(b => b.kind === 'sport' && b.status === 'open').length;
function HistoryBtn({ className, tab }: { className: string; tab?: boolean }) {
  useJC();
  const ui = useUI();
  const on = ui.acct.open && (ui.acct.view === 'bets' || ui.acct.view === 'history');
  const n = openBets();
  const count = n > 0 && <span className="nav-count" aria-label={k('{n} paryaj ouvè', { n })}>{n}</span>;
  return (
    <button type="button" className={className + ' nav-btn' + (on ? ' is-active' : '')} aria-pressed={on}
      onClick={() => { if (ui.requireAuth(k('Konekte pou w wè istorik paryaj ou.'))) ui.showAcct('bets'); }}>
      {tab ? <span className="tab-ic"><Ic n="jc-history" />{count}</span> : <Ic n="jc-history" />}
      <span>{k('Paryaj mwen')}</span>
      {!tab && count}
    </button>
  );
}

/** Barre du bas (≤ 1023 px) : Menu · Top paris · Direct · Aviateur · Mes paris.
    L'onglet actif : icône dans une pastille orange, libellé orange (pas de trait en haut).
    Les sports passent par le Menu ; le coupon garde son bandeau flottant. */
export function Tabbar({ page }: { page: PageKey }) {
  useJC();
  const ui = useUI();
  const n = liveCount();
  const cls = (on: boolean) => 'tab' + (on ? ' is-active' : '');
  const cur = (on: boolean) => (on ? 'page' as const : undefined);
  const close = () => ui.setDrawer(false);
  const home = page === 'home' && !ui.drawer, live = page === 'live' && !ui.drawer, games = page === 'games' && !ui.drawer;
  return (
    <nav className="tabbar" aria-label={k('Navigasyon mobil')}>
      <div className="tabbar-inner">
        <button type="button" className={cls(ui.drawer) + ' nav-btn'} aria-expanded={ui.drawer} aria-controls="drawer"
          onClick={() => ui.setDrawer(!ui.drawer)}><span className="tab-ic"><Ic n="jc-menu" /></span><span>{k('Meni')}</span></button>
        <Link className={cls(home)} aria-current={cur(home)} href="/" onClick={close}>
          <span className="tab-ic"><Ic n="jc-popular" /></span><span>{k('Top paryaj')}</span></Link>
        <Link className={cls(live)} aria-current={cur(live)} href="/live" onClick={close}>
          <span className="tab-ic"><Ic n="jc-live" />{n > 0 && <span className="tab-dot" aria-label={k('{n} match', { n })} />}</span><span>{t('tab.live')}</span></Link>
        <Link className={cls(games)} aria-current={cur(games)} href="/games?g=crash" onClick={close}>
          <span className="tab-ic"><Ic n="jc-avyate" /></span><span>{k('Avyatè@tab')}</span></Link>
        <HistoryBtn className="tab" tab />
      </div>
    </nav>
  );
}

/* ---------- Bouton coupon, retour en haut, consentement, toasts ---------- */
/** Bandeau flottant du coupon (≤ 1179 px) : nombre de sélections et gain possible,
    visible dès la première sélection, au-dessus de la barre du bas. Caché coupon vide. */
export function SlipFab() {
  useJC();
  const ui = useUI();
  const n = S.count();
  if (!n) return null;
  const pot = S.potential();
  return (
    <button type="button" className="slip-fab slip-bar" id="slipFab" aria-expanded={ui.sheet}
      aria-label={k('Louvri koupon')} onClick={() => ui.sheet ? ui.closeSheet() : ui.openSheet()}>
      <span className="sb-n" aria-hidden="true">{n}</span>
      <span className="sb-txt"><b>{k('Koupon')}</b>
        <small>{n > 1 ? k('{n} seleksyon', { n }) : k('1 seleksyon')}</small></span>
      <span className="sb-win">{pot > 0
        ? <><small>{k('Gany posib')}</small><b>{S.fmt(pot)} G</b></>
        : <><small>{k('Kòt total')}</small><b>{fmtOdd(S.totalOdds())}</b></>}</span>
      <Ic n="fa-chevron-up sb-caret" />
    </button>
  );
}

export function ToTop() {
  const [show, setShow] = useState(false);
  const ticking = useRef(false);
  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return; ticking.current = true;
      requestAnimationFrame(() => { setShow(window.scrollY > 600); ticking.current = false; });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <button type="button" className={'to-top' + (show ? ' show' : '')} id="toTop" aria-label={k('Retounen anwo')}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><Ic n="fa-chevron-up" /></button>
  );
}

export function Consent() {
  useJC();
  const [show, setShow] = useState(() => !store.raw('jc_consent'));
  const pick = (v: string) => { store.setRaw('jc_consent', v); setShow(false); };
  return (
    <div className={'consent' + (show ? ' show' : '')} id="consent" role="dialog" aria-label="Cookies">
      <p>{t('consent.txt')}</p>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => pick('essential')}>{t('consent.no')}</button>
      <button type="button" className="btn btn-accent btn-sm" onClick={() => pick('all')}>{t('consent.ok')}</button>
    </div>
  );
}

const TOAST_IC = { ok: 'fa-circle-check', err: 'fa-circle-exclamation', info: 'fa-circle-info' } as const;
export function Toasts() {
  const { toasts } = useUI();
  return (
    <div className="toasts" id="toasts" aria-live="polite">
      {toasts.map(x => (
        <div key={x.id} className={`toast ${x.type}${x.out ? ' out' : ''}`} role="status">
          <i className={`fa-solid ${TOAST_IC[x.type]}`} /><div><b>{x.title}</b><span>{x.msg}</span></div>
        </div>
      ))}
    </div>
  );
}

/** Balans bonis formatée (compte). */
export const bonusText = () => WALLET.fmt(bonusBal());
