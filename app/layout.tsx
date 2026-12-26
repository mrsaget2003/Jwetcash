import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Script from 'next/script';
import { Suspense } from 'react';
import { App } from '@/components/jc/app';
import { THEME_BOOT } from '@/lib/jc/theme';
import '@/styles/fonts.css';
import '@/styles/vendor/fontawesome/css/all.min.css';
import '@/styles/vendor/boxicons/boxicons-solid.css';
import '@/styles/jwetcash.css';
import '@/styles/jwetcash-brand.css';
import '@/styles/jwetcash-app.css';

export const metadata: Metadata = {
  title: 'JwètCash — Football, tennis de table, direct et jeux rapides | Entrez dans le jeu.',
  description: 'JwètCash — paris sur le football et le tennis de table, matchs en direct et jeux rapides (Avyatè) pour Haïti. Entrez dans le jeu.',
  icons: { icon: '/_logo/web/logo-accent-nav.png' }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#131A22',
  colorScheme: 'dark light'
};

/* Repli serveur : la barre du haut vide, le temps que le navigateur prenne la main. */
const Fallback = () => <header className="topbar"><div className="topbar-in" /></header>;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        {/* Thème clair choisi : appliqué avant le premier rendu, sans flash. */}
        <Script id="jc-theme" strategy="beforeInteractive">{THEME_BOOT}</Script>
        <Suspense fallback={<Fallback />}>
          <App>{children}</App>
        </Suspense>
      </body>
    </html>
  );
}
