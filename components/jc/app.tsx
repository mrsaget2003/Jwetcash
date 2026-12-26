'use client';
/* ==========================================================================
   JwètCash — Racine client : tout le site s'affiche dans le navigateur
   (solde, coupon, session et direct vivent dans localStorage). Le serveur ne
   rend que le repli de <Suspense> ; ensuite le shell commun entoure la page.
   ========================================================================== */
import { use, useEffect } from 'react';
import type { ReactNode } from 'react';
import { browser } from 'react-dom';
import { usePathname } from 'next/navigation';
import { ensureBoot } from '@/lib/jc/boot';
import { getLang, k } from '@/lib/jc/i18n';
import { isAuth } from '@/lib/jc/session';
import { AccountPanel } from './account';
import { Modals } from './modals';
import { Consent, Drawer, Footer, Header, SlipFab, Tabbar, Toasts, ToTop, pageOf } from './shell';
import { UIProvider, useJC } from './ui';

export function App({ children }: { children: ReactNode }) {
  use(browser('JwètCash : solde, coupon et session vivent dans le navigateur'));
  ensureBoot();
  return <UIProvider><Shell>{children}</Shell></UIProvider>;
}

function Shell({ children }: { children: ReactNode }) {
  useJC();
  const page = pageOf(usePathname() || '/');
  const auth = isAuth();
  const lang = getLang();

  useEffect(() => { document.body.classList.toggle('is-auth', auth); }, [auth]);
  useEffect(() => { document.body.dataset.page = page === 'other' ? '' : page; }, [page]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return (
    <>
      <a href="#main" className="sr">{k('Ale dirèk nan kontni an')}</a>
      <Header page={page} />
      <Drawer page={page} />
      <main className="page" id="main">{children}</main>
      <Footer />
      <Tabbar page={page} />
      <SlipFab />
      <ToTop />
      <Consent />
      <Modals />
      <AccountPanel />
      <Toasts />
    </>
  );
}
