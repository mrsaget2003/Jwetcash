/* ==========================================================================
   JwètCash — Démarrage côté navigateur (une seule fois par chargement)
   Restaure le direct, le coupon, la langue et le thème, lance l'horloge du direct (4 s)
   et la boucle du moteur (5 s : règlements, paiements des retraits).
   ========================================================================== */
import { bump, on } from './core';
import { engineTick, rollbackStale, settleAll } from './engine';
import { loadLang } from './i18n';
import { loadSettings } from './settings';
import { loadSlip } from './slip';
import { loadTheme } from './theme';
import { LIVE_STEP_MS, liveClock, restoreLive } from './sportsbook';

type Timers = { live?: ReturnType<typeof setInterval>; eng?: ReturnType<typeof setInterval>; off?: () => void };
const G = globalThis as typeof globalThis & { __jcTimers?: Timers };
let booted = false;

export function ensureBoot() {
  if (booted || typeof window === 'undefined') return;
  booted = true;
  // Rechargement à chaud (dev) : on coupe les minuteurs de l'ancienne instance.
  const old = G.__jcTimers;
  if (old) { clearInterval(old.live); clearInterval(old.eng); old.off?.(); }

  loadSettings();
  loadLang();
  loadTheme();
  loadSlip();
  restoreLive();
  rollbackStale();

  const offLive = on('live', () => settleAll());
  const onStorage = (e: StorageEvent) => { if (e.key && e.key.startsWith('jc_')) bump(); };
  window.addEventListener('storage', onStorage);

  G.__jcTimers = {
    live: setInterval(liveClock, LIVE_STEP_MS),
    eng: setInterval(() => { if (!document.hidden) engineTick(); }, 5000),
    off: () => { offLive(); window.removeEventListener('storage', onStorage); }
  };
  engineTick();
}
