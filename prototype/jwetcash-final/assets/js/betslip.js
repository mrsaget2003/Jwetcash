/* ==========================================================================
   JwètCash — Moteur du coupon de paris
   Gère : sélections, modes (Senp / Miltip / Sistèm), mise, cote totale,
          bonus accumulateur, acceptation des changements de cote, betcode.
   État persisté dans localStorage ("jc_slip").
   ========================================================================== */
window.JCSlip = (function () {
  'use strict';

  const KEY = 'jc_slip';
  const LADDER = [
    { n: 2, p: 5 }, { n: 3, p: 7 }, { n: 4, p: 10 },
    { n: 6, p: 12 }, { n: 8, p: 15 }, { n: 10, p: 20 }
  ];
  const MIN_ODD = 1.3;
  const MIN_STAKE = 100;

  let state = {
    items: [],          // { key, matchId, league, match, pick, market, odd, time }
    mode: 'multi',      // single | multi | system
    stake: '',
    acceptChanges: true,
    quickBet: false
  };

  /* ---------- Persistance ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) Object.assign(state, JSON.parse(raw));
    } catch (e) { /* stockage indisponible — on continue en mémoire */ }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- Calculs ---------- */
  const fmt = n => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n);

  function totalOdds() {
    if (!state.items.length) return 0;
    if (state.mode === 'single') return state.items.reduce((s, i) => s + i.odd, 0) / state.items.length;
    return state.items.reduce((p, i) => p * i.odd, 1);
  }

  function bonusPct() {
    if (state.mode !== 'multi') return 0;
    const eligible = state.items.filter(i => i.odd >= MIN_ODD).length;
    let p = 0;
    LADDER.forEach(l => { if (eligible >= l.n) p = l.p; });
    return p;
  }

  function stakeNum() { return parseFloat(String(state.stake).replace(/\s/g, '')) || 0; }

  function potential() {
    const s = stakeNum();
    if (!s || !state.items.length) return 0;
    if (state.mode === 'single') return state.items.reduce((t, i) => t + s * i.odd, 0);
    const base = s * totalOdds();
    return base * (1 + bonusPct() / 100);
  }

  /* ---------- Mutations ---------- */
  function toggle(sel) {
    const i = state.items.findIndex(x => x.key === sel.key);
    if (i > -1) { state.items.splice(i, 1); }
    else {
      // un seul choix par match
      const same = state.items.findIndex(x => x.matchId === sel.matchId);
      if (same > -1) state.items.splice(same, 1);
      state.items.push(sel);
    }
    commit();
    return state.items.some(x => x.key === sel.key);
  }
  function remove(key) {
    state.items = state.items.filter(x => x.key !== key);
    commit();
  }
  function clear() { state.items = []; state.stake = ''; commit(); }
  function setMode(m) { state.mode = m; commit(); }
  function setStake(v) { state.stake = v; commit(); }
  function has(key) { return state.items.some(x => x.key === key); }
  function count() { return state.items.length; }

  const listeners = [];
  function onChange(fn) { listeners.push(fn); }
  function commit() { save(); listeners.forEach(f => f(state)); }

  /* ---------- Rendu ---------- */
  function render(root) {
    if (!root) return;
    const n = state.items.length;
    const tot = totalOdds();
    const bp = bonusPct();
    const pot = potential();
    const canBet = n > 0 && stakeNum() >= MIN_STAKE;

    root.innerHTML = `
      <div class="slip">
        <button class="slip-close" data-act="close" aria-label="Fèmen koupon an">
          <i class="fa-solid fa-chevron-down"></i> Fèmen koupon an
        </button>
        <div class="slip-fav">
          <h4><i class="fa-regular fa-star"></i> Ekip Favori Mwen</h4>
          <button class="btn btn-ghost btn-block btn-sm" data-act="fav">
            <i class="fa-solid fa-star text-gold"></i> Ajoute favori ou
          </button>
        </div>

        <div class="slip-code">
          <input type="text" placeholder="Jwenn Betcode" aria-label="Betcode" data-el="betcode">
          <button data-act="betcode" aria-label="Chèche betcode"><i class="fa-solid fa-magnifying-glass"></i></button>
        </div>

        <div class="slip-tabs" role="tablist">
          <button class="slip-tab ${n ? 'is-on' : ''}" data-act="tab" data-tab="slip" role="tab" title="Koupon">
            <i class="fa-solid fa-receipt"></i>${n ? `<span class="ct">${n}</span>` : ''}
          </button>
          <button class="slip-tab" data-act="tab" data-tab="open" role="tab" title="Paryaj ouvè">
            <i class="fa-solid fa-clock-rotate-left"></i>
          </button>
          <button class="slip-tab" data-act="tab" data-tab="hist" role="tab" title="Istorik">
            <i class="fa-solid fa-list-check"></i>
          </button>
        </div>

        <div class="slip-mode">
          <i class="fa-solid fa-sliders text-elec"></i>
          <select data-el="mode" aria-label="Mòd paryaj">
            <option value="single" ${state.mode === 'single' ? 'selected' : ''}>Senp</option>
            <option value="multi"  ${state.mode === 'multi'  ? 'selected' : ''}>Miltip</option>
            <option value="system" ${state.mode === 'system' ? 'selected' : ''}>Sistèm</option>
          </select>
          ${n ? '<button class="slip-clear" data-act="clear">Retire tout</button>' : ''}
        </div>

        <div class="slip-list">${n ? state.items.map(itemHTML).join('') : emptyHTML()}</div>

        ${n ? `
        <div class="slip-foot">
          <div class="slip-line"><span>${state.mode === 'single' ? 'Kòt mwayèn' : 'Kòt total'}</span><b>${tot.toFixed(2)}</b></div>
          <div class="stake-row">
            <input class="stake-input" type="text" inputmode="decimal" placeholder="Antre mize ou"
                   value="${state.stake}" data-el="stake" aria-label="Mize">
            <button class="btn btn-ghost" data-act="max">MAX</button>
          </div>
          <div class="quick-stakes">
            <button data-act="qs" data-v="100">100</button>
            <button data-act="qs" data-v="250">250</button>
            <button data-act="qs" data-v="500">500</button>
            <button data-act="qs" data-v="2500">2 500</button>
          </div>
          <div class="slip-line win"><span>Gany potansyèl</span><b>${fmt(pot)} G</b></div>

          ${state.mode === 'multi' ? `
          <div class="bonus-box">
            <span class="tagb">${bp ? bp + '% BONIS' : 'BONIS MILTIP'}</span>
            <p><b>Kòt minimòm ${MIN_ODD}</b> · <b>Mize minimòm ${MIN_STAKE} G</b><br>
               Ou ka jwenn jiska 20% bonis si ou ajoute plis evènman nan koupon an.</p>
            <div class="bonus-ladder">
              ${LADDER.map(l => `<span class="${bp === l.p ? 'is-on' : ''}">${l.p}%</span>`).join('')}
            </div>
          </div>` : ''}

          <div class="toggle-row">
            <i class="fa-solid fa-arrows-rotate lead"></i>
            <span>Aksepte chanjman kòt</span>
            <button class="switch ${state.acceptChanges ? 'is-on' : ''}" data-act="accept"
                    role="switch" aria-checked="${state.acceptChanges}" aria-label="Aksepte chanjman kòt"></button>
          </div>

          <button class="btn btn-gold btn-block btn-lg" data-act="place" ${canBet ? '' : 'disabled'}>
            <i class="fa-solid fa-bolt"></i> ${canBet ? 'PARYE KOUNYE A' : `Mize minimòm ${MIN_STAKE} G`}
          </button>
        </div>` : `
        <div class="slip-foot">
          <div class="toggle-row">
            <i class="fa-solid fa-gauge-high lead"></i>
            <span><b>QuickBet</b> — paryaj enstantane</span>
            <button class="switch ${state.quickBet ? 'is-on' : ''}" data-act="quick"
                    role="switch" aria-checked="${state.quickBet}" aria-label="QuickBet"></button>
          </div>
          <button class="btn btn-ghost btn-block btn-lg" disabled>PARYE KOUNYE A</button>
        </div>`}
      </div>`;
  }

  function emptyHTML() {
    return `<div class="slip-empty">
      <i class="fa-solid fa-receipt"></i>
      <p><b>Koupon ou vid.</b><br>
      Klike sou yon kòt pou ajoute yon seleksyon,<br>oswa aktive QuickBet pou parye nan yon sèl klik.</p>
    </div>`;
  }

  function itemHTML(i) {
    return `<div class="sel">
      <button class="sel-x" data-act="rm" data-key="${i.key}" aria-label="Retire seleksyon"><i class="fa-solid fa-xmark"></i></button>
      <div class="sel-lg">${i.league}</div>
      <div class="sel-match"><i class="fa-solid fa-futbol"></i>
        <span>${i.match}</span><span class="o">${i.odd.toFixed(2)}</span></div>
      <div class="sel-pick">${i.market} : <b>${i.pick}</b></div>
      <div class="sel-lg" style="margin-top:4px">${i.time}</div>
    </div>`;
  }

  /* ---------- Branchement des évènements ---------- */
  function bind(root, helpers) {
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const a = b.dataset.act;
      if (a === 'rm')      remove(b.dataset.key);
      else if (a === 'clear')  clear();
      else if (a === 'qs')     setStake(b.dataset.v);
      else if (a === 'max')    setStake('5000');
      else if (a === 'accept') { state.acceptChanges = !state.acceptChanges; commit(); }
      else if (a === 'quick')  { state.quickBet = !state.quickBet; commit();
                                 helpers.toast('info', 'QuickBet', state.quickBet ? 'Aktive — yon klik = yon paryaj.' : 'Dezaktive.'); }
      else if (a === 'place')  helpers.place(snapshot());
      else if (a === 'close')  helpers.closeSheet && helpers.closeSheet();
      else if (a === 'betcode'){ const v = root.querySelector('[data-el="betcode"]').value.trim();
                                 helpers.toast(v ? 'info' : 'err', 'Betcode',
                                   v ? `Rechèch kòd « ${v} »…` : 'Antre yon betcode anvan.'); }
      else if (a === 'fav')    helpers.toast('info', 'Ekip favori', 'Konekte pou anrejistre ekip ou yo.');
      else if (a === 'tab')    helpers.toast('info', 'Koupon', b.dataset.tab === 'slip' ? 'Koupon aktyèl.' : 'Konekte pou wè istorik ou.');
    });

    root.addEventListener('input', e => {
      if (e.target.dataset.el === 'stake') { state.stake = e.target.value; save(); softUpdate(root); }
    });
    root.addEventListener('change', e => {
      if (e.target.dataset.el === 'mode') setMode(e.target.value);
    });
  }

  // Met à jour les montants sans re-render (pour ne pas perdre le focus de l'input)
  function softUpdate(root) {
    const pot = root.querySelector('.slip-line.win b');
    if (pot) pot.textContent = fmt(potential()) + ' G';
    const btn = root.querySelector('[data-act="place"]');
    if (btn) {
      const ok = state.items.length && stakeNum() >= MIN_STAKE;
      btn.disabled = !ok;
      btn.innerHTML = ok ? '<i class="fa-solid fa-bolt"></i> PARYE KOUNYE A'
                         : `<i class="fa-solid fa-bolt"></i> Mize minimòm ${MIN_STAKE} G`;
    }
  }

  function snapshot() {
    return { items: state.items.slice(), mode: state.mode, stake: stakeNum(),
             odds: totalOdds(), bonus: bonusPct(), win: potential() };
  }

  load();
  return { state, toggle, remove, clear, setMode, setStake, has, count,
           render, bind, onChange, totalOdds, potential, bonusPct, fmt, snapshot };
})();
