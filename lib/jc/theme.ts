/* ==========================================================================
   JwètCash — Thème sombre (par défaut, identité) ou clair.
   Stocké dans jc_theme ; appliqué sur <html data-theme>. Un script en tête de
   app/layout.tsx l'applique avant le premier rendu (pas de flash).
   ========================================================================== */
import { emit, store } from './core';

export type Theme = 'dark' | 'light';
export const THEMES: Theme[] = ['dark', 'light'];
let theme: Theme = 'dark';
let loaded = false;

function apply(swap: boolean) {
  const r = document.documentElement;
  // Pendant la bascule, aucune transition de couleur : tout change d'un coup.
  if (swap) r.classList.add('theme-swap');
  r.dataset.theme = theme;
  r.style.colorScheme = theme;
  if (swap) requestAnimationFrame(() => requestAnimationFrame(() => r.classList.remove('theme-swap')));
}

export function loadTheme() {
  if (loaded) return; loaded = true;
  theme = store.raw('jc_theme') === 'light' ? 'light' : 'dark';
  apply(false);
}
export const getTheme = () => theme;
export function setTheme(t: Theme) {
  if (t === theme) return;
  theme = t;
  store.setRaw('jc_theme', t);
  apply(true);
  emit('theme', t);
}

/** Script inline (layout) : même règle que loadTheme, avant React. */
export const THEME_BOOT =
  "try{if(localStorage.getItem('jc_theme')==='light'){var r=document.documentElement;r.dataset.theme='light';r.style.colorScheme='light'}}catch(e){}";
