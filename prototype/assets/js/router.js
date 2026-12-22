/* ==========================================================================
   JwètCash — Routeur à hash pour la version « un seul fichier » (jwetcash.html)
   Routes : #/home  #/sports  #/live  #/casino[/cat]  #/games[/jeu]  #/promos
            #/home/<id-de-section>  → affiche l'accueil puis défile jusqu'à la section
   Les scripts de page (casino, jeux, promos, sports) sont montés à chaque
   navigation dans un conteneur neuf ; leurs minuteurs sont arrêtés au départ.
   ========================================================================== */
(function () {
  'use strict';
  const ROUTES = {
    home:   { title: null },
    sports: { root: 'sbRoot', script: 'sports', mode: 'pre'  },
    live:   { root: 'sbRootLive', script: 'sports', mode: 'live' },
    casino: { root: 'casRoot',   script: 'casino' },
    games:  { root: 'gamesRoot', script: 'games'  },
    promos: { root: 'promoRoot', script: 'promos' }
  };
  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.JC_ROUTE = { view: 'home', arg: '' };
  let cur = null, curArg = null, killers = [], lastRoot = null;

  function parse() {
    const h = location.hash;
    if (!h.startsWith('#/')) return null;
    const p = h.slice(2).split('/');
    return { view: ROUTES[p[0]] ? p[0] : 'home', arg: decodeURIComponent(p[1] || '') };
  }

  /* Exécute le script d'une page avec des minuteurs suivis (nettoyés au départ) */
  function runScript(name, rootId) {
    const src = $('script[data-jc-page="' + name + '"]');
    if (!src) return;
    const sI = (cb, ms) => { const id = setInterval(cb, ms); killers.push(() => clearInterval(id)); return id; };
    const sT = (cb, ms) => { const id = setTimeout(cb, ms); killers.push(() => clearTimeout(id)); return id; };
    const rAF = cb => { const id = requestAnimationFrame(cb); killers.push(() => cancelAnimationFrame(id)); return id; };
    try { const code = rootId === 'sbRoot' ? src.textContent : src.textContent.split("'sbRoot'").join("'" + rootId + "'");
      new Function('setInterval', 'setTimeout', 'requestAnimationFrame', code)(sI, sT, rAF); }
    catch (err) { console.error('[JwètCash] page « ' + name + ' » :', err); }
  }

  function unmount() {
    killers.forEach(k => { try { k(); } catch (_) {} }); killers = [];
    if (lastRoot) { lastRoot.innerHTML = ''; lastRoot = null; }
  }

  function mount(view) {
    const r = ROUTES[view];
    if (!r || !r.root) return;
    let root = document.getElementById(r.root);
    if (!root) return;
    const fresh = root.cloneNode(false);          // retire les anciens écouteurs
    fresh.innerHTML = '';
    if (r.mode) fresh.dataset.mode = r.mode;
    root.replaceWith(fresh);
    lastRoot = fresh;
    runScript(r.script, r.root);
  }

  /* Coupon unique : app.js branche le premier #slipCol (accueil). On déplace ce
     même élément dans la colonne de la vue active (sports / direct), ou dans un
     dock global pour les vues sans colonne (feuille mobile seulement). */
  let SLIP = null, homeMark = null, dock = null;
  function placeSlip() {
    if (!SLIP) {
      SLIP = document.getElementById('slipCol'); if (!SLIP) return;
      homeMark = document.createComment('slip'); SLIP.before(homeMark);
      dock = document.createElement('div'); dock.className = 'slip-dock';
      (document.getElementById('jc-footer') || document.body).before(dock);
    }
    const view = $('[data-view="' + cur + '"]');
    const slot = view && $$('#slipCol', view).find(x => x !== SLIP);
    if (slot) slot.replaceWith(SLIP);
    else if (cur === 'home') { if (!view.contains(SLIP)) homeMark.after(SLIP); }
    else if (!view || !view.contains(SLIP)) dock.appendChild(SLIP);
  }
  document.addEventListener('jc:sbrender', () => placeSlip());

  function setActive(view) {
    if (window.JC_SHELL) JC_SHELL.mount({ page: view });
  }

  function closeDrawer() {
    const d = $('#drawer.is-open'); if (d) { const s = $('#scrim'); s && s.click(); }
  }

  function scrollToId(id) {
    const el = id && document.getElementById(id);
    if (!el) { window.scrollTo(0, 0); return; }
    const off = window.innerWidth > 880 ? 58 : 8;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: reduce() ? 'auto' : 'smooth' });
  }

  function show(r) {
    const changed = r.view !== cur || (ROUTES[r.view].root && r.arg !== curArg);
    const viewChanged = r.view !== cur;
    if (changed) {
      unmount();
      $$('[data-view]').forEach(v => {
        const on = v.dataset.view === r.view;
        v.hidden = !on;
        v.id = on ? 'jc-view' : '';
      });
      JC_ROUTE.view = r.view; JC_ROUTE.arg = r.view === 'home' ? '' : r.arg;
      cur = r.view;
      mount(r.view);
      placeSlip();
      setActive(r.view);
      const t = $('[data-view="' + r.view + '"]').dataset.title;
      if (t) document.title = t;
      closeDrawer();
      document.dispatchEvent(new CustomEvent('jc:route', { detail: { view: r.view, arg: r.arg } }));
    }
    cur = r.view; curArg = r.arg;
    if (r.view === 'home' && r.arg) requestAnimationFrame(() => scrollToId(r.arg));
    else if (viewChanged) window.scrollTo(0, 0);
  }

  function onHash() {
    const r = parse();
    if (r) show(r);            // un hash « #section » ordinaire ne change pas de vue
  }

  /* Liens #ancre : si la cible est dans une autre vue, on navigue d'abord. */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-go], a[href^="#"]');
    if (!a || a.matches('[data-open]')) return;
    const h = a.dataset.go || a.getAttribute('href');
    if (!h || h[0] !== '#' || h === '#' || h.startsWith('#/')) return;
    let dest = null;
    if (h === '#main') dest = { view: 'home', arg: '' };
    else {
      const el = document.getElementById(h.slice(1));
      const v = el && el.closest('[data-view]');
      if (v && v.dataset.view !== cur) dest = { view: v.dataset.view, arg: h.slice(1) };
    }
    if (!dest) return;
    e.preventDefault(); e.stopPropagation();
    if (dest.view === 'home' && cur === 'home') { scrollToId(dest.arg); closeDrawer(); return; }
    location.hash = '#/' + dest.view + (dest.arg ? '/' + dest.arg : '');
  }, true);

  window.addEventListener('hashchange', onHash);
  // Démarrage : après le montage du shell et des autres modules
  window.addEventListener('DOMContentLoaded', () => {
    $$('[data-view]').forEach(v => { v.hidden = true; });
    show(parse() || { view: 'home', arg: '' });
  });
})();
