/* ==========================================================================
   JwètCash — Noyau métier du prototype (mode démo)
   - JC_RNG    : aléatoire cryptographique (crypto.getRandomValues)
   - JC_WALLET : solde démo partagé (paris sportifs + jeux rapides)
   - JC_BETS   : historique des paris + betcodes
   - JC_LIMITS : règles communes (mises min/max, gain max)

   IMPORTANT : tout ceci tourne dans le navigateur, donc reste modifiable par
   l'utilisateur. En production, solde, tirages, cotes et validation des paris
   doivent être calculés côté serveur (Supabase / Convex) — ce module définit
   l'interface que le backend devra reprendre.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Règles ---------- */
  const LIMITS = Object.freeze({
    START_BAL: 5000,       // solde démo initial
    SPORT_MIN: 100,        // mise minimale coupon
    SPORT_MAX: 50000,      // mise maximale par coupon (total)
    GAME_MIN: 25,          // mise minimale jeux rapides
    GAME_MAX: 10000,       // mise maximale jeux rapides
    MAX_WIN: 2500000,      // gain maximal payé par pari
    MIN_ODD: 1.3           // cote minimale pour le bonus multiple
  });

  const round2 = n => Math.round((Number(n) || 0) * 100) / 100;
  const parse = v => {
    const n = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.'));
    return Number.isFinite(n) ? n : 0;
  };

  /* ---------- Aléatoire ---------- */
  const C = window.crypto || window.msCrypto;
  const RNG = {
    /** Flottant uniforme dans [0, 1) — 53 bits d'entropie. */
    float() {
      if (!C || !C.getRandomValues) return Math.random();
      const a = new Uint32Array(2); C.getRandomValues(a);
      return (a[0] * 2097152 + (a[1] >>> 11)) / 9007199254740992;
    },
    /** Entier uniforme dans [0, n). */
    int(n) { return Math.floor(RNG.float() * n); },
    /** k entiers distincts dans [0, n). */
    sample(n, k) {
      const s = new Set(); while (s.size < Math.min(k, n)) s.add(RNG.int(n)); return [...s];
    },
    code(len) {
      const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let s = ''; for (let i = 0; i < (len || 6); i++) s += A[RNG.int(A.length)]; return s;
    }
  };

  /* ---------- Stockage ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- Portefeuille ---------- */
  const subs = [];
  const WALLET = {
    get() {
      const v = parseFloat(store.get('jc_demo_bal', LIMITS.START_BAL));
      return Number.isFinite(v) && v >= 0 ? round2(v) : LIMITS.START_BAL;
    },
    set(v) {
      const n = Number.isFinite(v) ? Math.max(0, round2(v)) : LIMITS.START_BAL;
      store.set('jc_demo_bal', n);
      subs.forEach(f => { try { f(n); } catch (e) {} });
      WALLET.paint();
      return n;
    },
    /** Affiche le solde dans chaque élément [data-bal]. */
    paint() { const t = WALLET.fmt(WALLET.get()); document.querySelectorAll('[data-bal]').forEach(e => { e.textContent = t; }); },
    /** Débite si possible ; renvoie true/false. */
    debit(v) {
      v = round2(v);
      if (!(v > 0) || v > WALLET.get()) return false;
      WALLET.set(WALLET.get() - v); return true;
    },
    credit(v) { v = round2(v); if (v > 0) WALLET.set(WALLET.get() + v); return v > 0 ? v : 0; },
    reset() { return WALLET.set(LIMITS.START_BAL); },
    onChange(f) { subs.push(f); },
    fmt: n => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(round2(n)) + ' G'
  };

  /* ---------- Paris + betcodes ---------- */
  const BETS = {
    all() { const a = store.get('jc_bets', []); return Array.isArray(a) ? a : []; },
    add(b) {
      const rec = Object.assign({ id: 'JWC-' + RNG.code(6), ts: Date.now(), status: 'open' }, b);
      const a = BETS.all(); a.unshift(rec); store.set('jc_bets', a.slice(0, 50));
      return rec;
    },
    /** Enregistre une liste de sélections sous un code partageable. */
    saveCode(items) {
      const codes = store.get('jc_codes', {}) || {};
      const id = 'JWC-' + RNG.code(6);
      codes[id] = items.map(i => ({ key: i.key, matchId: i.matchId, league: i.league, match: i.match,
                                    pick: i.pick, market: i.market, odd: i.odd, time: i.time }));
      const keys = Object.keys(codes); if (keys.length > 40) delete codes[keys[0]];
      store.set('jc_codes', codes);
      return id;
    },
    loadCode(id) {
      const codes = store.get('jc_codes', {}) || {};
      return codes[String(id || '').trim().toUpperCase()] || null;
    }
  };

  /** Échappe le texte injecté dans innerHTML. */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  document.addEventListener('DOMContentLoaded', () => WALLET.paint());
  window.addEventListener('storage', e => { if (e.key === 'jc_demo_bal') WALLET.paint(); });

  window.JC_LIMITS = LIMITS;
  window.JC_RNG = RNG;
  window.JC_WALLET = WALLET;
  window.JC_BETS = BETS;
  window.JC_UTIL = { round2, parse, esc };
})();
