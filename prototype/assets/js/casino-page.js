/* ==========================================================================
   JwètCash — Catalogue casino (casino.html)
   Recherche, filtre par catégorie et par fournisseur, chargement progressif.
   ========================================================================== */
(function () {
  'use strict';
  const D = window.JC_DATA, IMG = window.JC_IMG;
  const root = document.getElementById('casRoot');
  if (!root || !D) return;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const PAGE = 24;
  const state = { cat: location.hash.replace('#', '') || 'all', prov: 'all', q: '', shown: PAGE };

  function filtered() {
    const q = state.q.trim().toLowerCase();
    return D.catalog.filter(g =>
      (state.cat === 'all' || g.cat === state.cat) &&
      (state.prov === 'all' || g.prov === state.prov) &&
      (!q || g.name.toLowerCase().includes(q) || g.prov.toLowerCase().includes(q)));
  }

  function tile(g) {
    return `<a class="game media" style="--g:${g.g}" href="#" data-play="${g.name}" data-gameid="${g.id}"
       aria-label="${g.name} — ${g.prov}">
      ${IMG.img(IMG.tile(g.idx), 320, 240, g.name)}
      <span class="game-prov">${g.prov}</span>
      ${g.tag ? `<span class="game-tag badge ${g.tag === 'HOT' ? 'badge-coral' : 'badge-elec'}">${g.tag}</span>` : ''}
      <i class="fa-solid ${g.icon} game-ic"></i>
      <span class="game-name">${g.name}</span>
      <span class="wm-sig"><i class="fa-solid fa-bolt"></i>JwètCash</span>
      <span class="game-play"><span><i class="fa-solid fa-play"></i></span></span>
    </a>`;
  }

  function render() {
    const list = filtered();
    const page = list.slice(0, state.shown);
    root.innerHTML = `
      <div class="cat-bar">
        <div class="cat-search">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input id="casQ" type="search" value="${window.JC_UTIL.esc(state.q)}" placeholder="Chèche yon jwèt oswa yon founisè" aria-label="Chèche yon jwèt">
        </div>
        <label class="sel-box"><i class="fa-solid fa-filter"></i>
          <span class="sr">Founisè</span>
          <select id="casProv">
            <option value="all">Tout founisè</option>
            ${D.PROVIDERS.map(p => `<option ${state.prov === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </label>
      </div>

      <div class="chips-row" role="tablist">
        ${D.CATS.map(c => `<button class="chip ${state.cat === c.id ? 'is-on' : ''}"
          data-cat="${c.id}" role="tab" aria-selected="${state.cat === c.id}">${c.name}</button>`).join('')}
      </div>

      <p class="cat-count"><b>${list.length}</b> jwèt
        ${state.cat !== 'all' ? '· ' + (D.CATS.find(c => c.id === state.cat) || {}).name : ''}
        ${state.prov !== 'all' ? '· ' + state.prov : ''}</p>

      ${page.length ? `<div class="games stagger">${page.map(tile).join('')}</div>` : `
        <div class="empty"><i class="fa-solid fa-dice"></i>
          <p>Pa gen jwèt ki koresponn ak rechèch ou a.</p>
          <button class="btn btn-ghost" data-cas-reset>Reyinisyalize filtè yo</button></div>`}

      ${list.length > state.shown ? `<div class="load-more">
        <button class="btn btn-ghost btn-lg" data-more>
          <i class="fa-solid fa-chevron-down"></i> Chaje ${Math.min(PAGE, list.length - state.shown)} jwèt ankò</button>
      </div>` : ''}`;
  }

  root.addEventListener('click', e => {
    const c = e.target.closest('[data-cat]');
    if (c) { state.cat = c.dataset.cat; state.shown = PAGE; history.replaceState(null, '', '#' + state.cat); render(); return; }
    if (e.target.closest('[data-more]')) { state.shown += PAGE; render(); return; }
    if (e.target.closest('[data-cas-reset]')) { state.cat = 'all'; state.prov = 'all'; state.q = ''; state.shown = PAGE; render(); return; }
  });
  root.addEventListener('input', e => {
    if (e.target.id !== 'casQ') return;
    clearTimeout(root._t);
    const v = e.target.value;
    root._t = setTimeout(() => { state.q = v; state.shown = PAGE; render();
      const i = $('#casQ'); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } }, 230);
  });
  root.addEventListener('change', e => {
    if (e.target.id !== 'casProv') return;
    state.prov = e.target.value; state.shown = PAGE; render();
  });

  render();
})();
