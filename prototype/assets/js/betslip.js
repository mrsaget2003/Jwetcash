/* ==========================================================================
   JwètCash — Moteur du coupon de paris
   Gère : sélections, modes (Senp / Miltip / Sistèm), mise, cote totale,
          bonus accumulateur, revalidation des cotes, limites, solde démo,
          enregistrement du pari, historique et betcodes.
   État persisté dans localStorage ("jc_slip").

   Règles :
   - Senp    : une mise par sélection   → mise totale = mise × n
   - Miltip  : une seule mise           → gain = mise × Π cotes × (1 + bonus)
   - Sistèm  : toutes les combinaisons de (n-1) parmi n (n ≥ 3), mise par
               combinaison → mise totale = mise × n ; gain affiché = maximum
   ========================================================================== */
window.JCSlip = (function () {
  'use strict';

  const KEY = 'jc_slip';
  const LIM = window.JC_LIMITS, W = window.JC_WALLET, BETS = window.JC_BETS;
  const { round2, parse, esc } = window.JC_UTIL;
  const LADDER = [
    { n: 2, p: 5 }, { n: 3, p: 7 }, { n: 4, p: 10 },
    { n: 6, p: 12 }, { n: 8, p: 15 }, { n: 10, p: 20 }
  ];
  const MIN_ODD = LIM.MIN_ODD;
  const MIN_STAKE = LIM.SPORT_MIN;
  const MAX_STAKE = LIM.SPORT_MAX;

  let state = {
    items: [],          // { key, matchId, league, match, pick, market, odd, time }
    mode: 'multi',      // single | multi | system
    stake: '',
    acceptChanges: true,
    quickBet: false
  };
  let view = 'slip';    // slip | open | hist (non persisté)

  /* ---------- Persistance ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && Array.isArray(s.items)) {
          state.items = s.items.filter(i => i && i.key && Number.isFinite(+i.odd) && +i.odd > 1)
                               .map(i => Object.assign({}, i, { odd: +i.odd }));
        }
        if (['single', 'multi', 'system'].includes(s.mode)) state.mode = s.mode;
        state.stake = String(s.stake == null ? '' : s.stake).slice(0, 12);
        state.acceptChanges = s.acceptChanges !== false;
        state.quickBet = !!s.quickBet;
      }
    } catch (e) { /* stockage indisponible — on continue en mémoire */ }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- Calculs ---------- */
  const fmt = n => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(round2(n));
  const prod = list => list.reduce((p, i) => p * i.odd, 1);

  function combos(arr, k) {
    const out = [];
    (function go(start, acc) {
      if (acc.length === k) { out.push(acc.slice()); return; }
      for (let i = start; i < arr.length; i++) { acc.push(arr[i]); go(i + 1, acc); acc.pop(); }
    })(0, []);
    return out;
  }
  /** Lignes de pari : chaque ligne = liste de sélections jouées ensemble. */
  function lines() {
    const it = state.items;
    if (!it.length) return [];
    if (state.mode === 'single') return it.map(i => [i]);
    if (state.mode === 'system') return it.length >= 3 ? combos(it, it.length - 1) : [];
    return [it];
  }
  function systemLabel() { const n = state.items.length; return n >= 3 ? `${n - 1}/${n}` : ''; }

  function totalOdds() {
    if (!state.items.length) return 0;
    if (state.mode === 'multi') return prod(state.items);
    // Senp / Sistèm : somme des cotes des lignes = gain max pour 1 G par ligne
    return lines().reduce((s, l) => s + prod(l), 0);
  }

  function bonusPct() {
    if (state.mode !== 'multi') return 0;
    const eligible = state.items.filter(i => i.odd >= MIN_ODD).length;
    let p = 0;
    LADDER.forEach(l => { if (eligible >= l.n) p = l.p; });
    return p;
  }

  function stakeNum() { return round2(parse(state.stake)); }
  function totalStake() { return round2(stakeNum() * lines().length); }

  function potentialRaw() {
    const s = stakeNum(), ls = lines();
    if (!s || !ls.length) return 0;
    const base = ls.reduce((t, l) => t + s * prod(l), 0);
    return round2(base * (1 + bonusPct() / 100));
  }
  function potential() { return Math.min(potentialRaw(), LIM.MAX_WIN); }

  /** Raison pour laquelle on ne peut pas parier (ou '' si OK). */
  function blocker() {
    const n = state.items.length, s = stakeNum(), tot = totalStake();
    if (!n) return 'Ajoute yon seleksyon';
    if (state.mode === 'system' && n < 3) return 'Sistèm bezwen 3 seleksyon';
    if (!s) return 'Antre mize ou';
    if (tot < MIN_STAKE) return `Mize minimòm ${MIN_STAKE} G`;
    if (tot > MAX_STAKE) return `Mize maksimòm ${fmt(MAX_STAKE)} G`;
    if (tot > W.get()) return 'Solde ensifizan';
    return '';
  }

  /* ---------- Mutations ---------- */
  function toggle(sel) {
    const odd = +sel.odd;
    if (!sel || !sel.key || !(odd > 1)) return false;
    const i = state.items.findIndex(x => x.key === sel.key);
    if (i > -1) { state.items.splice(i, 1); }
    else {
      // un seul choix par match
      const same = state.items.findIndex(x => x.matchId === sel.matchId);
      if (same > -1) state.items.splice(same, 1);
      state.items.push(Object.assign({}, sel, { odd }));
    }
    view = 'slip';
    commit();
    return state.items.some(x => x.key === sel.key);
  }
  function remove(key) {
    state.items = state.items.filter(x => x.key !== key);
    commit();
  }
  function clear() { state.items = []; state.stake = ''; commit(); }
  function setMode(m) { if (['single', 'multi', 'system'].includes(m)) { state.mode = m; commit(); } }
  function setStake(v) { state.stake = String(v); commit(); }
  function has(key) { return state.items.some(x => x.key === key); }
  function count() { return state.items.length; }
  function load_(items) {
    state.items = []; items.forEach(i => toggle(i)); view = 'slip'; commit();
  }

  const listeners = [];
  function onChange(fn) { listeners.push(fn); }
  function commit() { save(); listeners.forEach(f => f(state)); }

  /* ---------- Placement ----------
     lookup(key) → cote actuelle (ou null si le marché n'existe plus).
     En production : remplacé par un appel serveur qui revalide tout. */
  function place(lookup) {
    // 1. Revalidation des cotes
    const changed = [], gone = [];
    state.items.forEach(i => {
      const cur = lookup ? lookup(i.key) : i.odd;
      if (cur == null) return;                    // marché hors écran : on garde la cote du coupon
      if (!(cur > 1)) { gone.push(i); return; }
      if (Math.abs(cur - i.odd) >= 0.005) changed.push([i, cur]);
    });
    if (gone.length) {
      state.items = state.items.filter(i => !gone.includes(i)); commit();
      return { ok: false, title: 'Mache fèmen', msg: `${gone.length} seleksyon pa disponib ankò. Verifye koupon an.` };
    }
    if (changed.length) {
      changed.forEach(([i, cur]) => { i.odd = cur; });
      commit();
      if (!state.acceptChanges) {
        return { ok: false, title: 'Kòt chanje', msg: `${changed.length} kòt chanje. Verifye nouvo gany lan epi konfime ankò.` };
      }
    }
    // 2. Règles
    const why = blocker();
    if (why) return { ok: false, title: 'Paryaj refize', msg: why + '.' };
    // 3. Débit + enregistrement
    const stake = totalStake();
    if (!W.debit(stake)) return { ok: false, title: 'Solde ensifizan', msg: 'Remèt solde demo a oswa diminye mize a.' };
    const bet = BETS.add({
      kind: 'sport', mode: state.mode, system: systemLabel(),
      items: state.items.map(i => ({ key: i.key, league: i.league, match: i.match, pick: i.pick,
                                     market: i.market, odd: i.odd, time: i.time })),
      unit: stakeNum(), stake, lines: lines().length,
      odds: round2(totalOdds()), bonus: bonusPct(), win: potential(), capped: potentialRaw() > LIM.MAX_WIN
    });
    state.items = []; state.stake = ''; commit();
    return { ok: true, bet, repriced: changed.length };
  }

  /** QuickBet : pari simple immédiat sur une sélection, sans toucher au coupon. */
  function quick(sel, lookup) {
    const keep = { items: state.items, mode: state.mode, stake: state.stake };
    const unit = stakeNum() >= MIN_STAKE ? state.stake : String(MIN_STAKE);
    state.items = [Object.assign({}, sel, { odd: +sel.odd })]; state.mode = 'single'; state.stake = unit;
    const r = place(lookup);
    state.items = keep.items.filter(i => i.key !== sel.key); state.mode = keep.mode; state.stake = keep.stake;
    commit();
    return r;
  }

  /* ---------- Rendu ---------- */
  function render(root) {
    if (!root) return;
    const n = state.items.length;
    const bp = bonusPct();
    const why = blocker();
    const nl = lines().length;
    const tab = (id, ic, title, badge) => `<button class="slip-tab ${view === id ? 'is-on' : ''}" data-act="tab" data-tab="${id}"
        role="tab" aria-selected="${view === id}" title="${title}" aria-label="${title}">
        <i class="fa-solid ${ic}"></i>${badge ? `<span class="ct">${badge}</span>` : ''}</button>`;
    const openCt = BETS.all().filter(b => b.status === 'open').length;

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
          <input type="text" placeholder="Jwenn Betcode" aria-label="Betcode" data-el="betcode" maxlength="12" autocapitalize="characters">
          <button data-act="betcode" aria-label="Chèche betcode"><i class="fa-solid fa-magnifying-glass"></i></button>
        </div>

        <div class="slip-tabs" role="tablist">
          ${tab('slip', 'fa-receipt', 'Koupon', n)}
          ${tab('open', 'fa-clock-rotate-left', 'Paryaj ouvè', openCt)}
          ${tab('hist', 'fa-list-check', 'Istorik', 0)}
        </div>

        ${view === 'slip' ? slipHTML(n, bp, why, nl) : betsHTML(view)}
      </div>`;
  }

  function slipHTML(n, bp, why, nl) {
    const tot = totalOdds(), pot = potential(), capped = potentialRaw() > LIM.MAX_WIN;
    const unitLbl = state.mode === 'multi' ? 'Mize' : state.mode === 'single' ? 'Mize pa seleksyon' : 'Mize pa konbinezon';
    return `
        <div class="slip-mode">
          <i class="fa-solid fa-sliders text-elec"></i>
          <select data-el="mode" aria-label="Mòd paryaj">
            <option value="single" ${state.mode === 'single' ? 'selected' : ''}>Senp</option>
            <option value="multi"  ${state.mode === 'multi'  ? 'selected' : ''}>Miltip</option>
            <option value="system" ${state.mode === 'system' ? 'selected' : ''}>Sistèm${systemLabel() ? ' ' + systemLabel() : ''}</option>
          </select>
          ${n ? '<button class="slip-clear" data-act="clear">Retire tout</button>' : ''}
        </div>

        <div class="slip-list">${n ? state.items.map(itemHTML).join('') : emptyHTML()}</div>

        ${n ? `
        <div class="slip-foot">
          ${state.mode === 'multi'
            ? `<div class="slip-line"><span>Kòt total</span><b>${tot.toFixed(2)}</b></div>`
            : `<div class="slip-line"><span>${state.mode === 'single' ? 'Paryaj senp' : 'Konbinezon'}</span><b>${nl}</b></div>`}
          <div class="stake-row">
            <input class="stake-input" type="text" inputmode="decimal" placeholder="${unitLbl}"
                   value="${esc(state.stake)}" data-el="stake" aria-label="${unitLbl}" maxlength="10">
            <button class="btn btn-ghost" data-act="max">MAX</button>
          </div>
          <div class="quick-stakes">
            <button data-act="qs" data-v="100">100</button>
            <button data-act="qs" data-v="250">250</button>
            <button data-act="qs" data-v="500">500</button>
            <button data-act="qs" data-v="2500">2 500</button>
          </div>
          <div class="slip-line"><span>Mize total</span><b data-el="total">${fmt(totalStake())} G</b></div>
          <div class="slip-line win"><span>${state.mode === 'multi' ? 'Gany potansyèl' : 'Gany maksimòm'}</span><b data-el="win">${fmt(pot)} G</b></div>
          <p class="hint" data-el="cap" ${capped ? '' : 'hidden'}>Gany plafone a ${fmt(LIM.MAX_WIN)} G pa paryaj.</p>
          <div class="slip-line"><span>Solde demo</span><b data-bal>${W.fmt(W.get())}</b></div>

          ${state.mode === 'multi' ? `
          <div class="bonus-box">
            <span class="tagb">${bp ? bp + '% BONIS' : 'BONIS MILTIP'}</span>
            <p><b>Kòt minimòm ${MIN_ODD}</b> · <b>Mize minimòm ${MIN_STAKE} G</b><br>
               Ou ka jwenn jiska 20% bonis si ou ajoute plis evènman nan koupon an.</p>
            <div class="bonus-ladder">
              ${LADDER.map(l => `<span class="${bp === l.p ? 'is-on' : ''}">${l.p}%</span>`).join('')}
            </div>
          </div>` : state.mode === 'system' ? `
          <p class="hint">Sistèm ${systemLabel() || '(n-1)/n'} : tout konbinezon ${n >= 3 ? n - 1 : 'n-1'} seleksyon. Ou genyen menm si yon seleksyon pèdi.</p>` : ''}

          <div class="toggle-row">
            <i class="fa-solid fa-arrows-rotate lead"></i>
            <span>Aksepte chanjman kòt</span>
            <button class="switch ${state.acceptChanges ? 'is-on' : ''}" data-act="accept"
                    role="switch" aria-checked="${state.acceptChanges}" aria-label="Aksepte chanjman kòt"></button>
          </div>

          <button class="btn btn-gold btn-block btn-lg" data-act="place" ${why ? 'disabled' : ''}>
            <i class="fa-solid fa-bolt"></i> ${why ? esc(why) : 'PARYE KOUNYE A'}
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
        </div>`}`;
  }

  function betsHTML(which) {
    const list = BETS.all().filter(b => which === 'hist' || b.status === 'open');
    if (!list.length) {
      return `<div class="slip-list"><div class="slip-empty"><i class="fa-solid fa-clock-rotate-left"></i>
        <p><b>${which === 'open' ? 'Pa gen paryaj ouvè.' : 'Istorik ou vid.'}</b><br>Paryaj ou fè yo ap parèt la a.</p></div></div>`;
    }
    const MODE = { single: 'Senp', multi: 'Miltip', system: 'Sistèm' };
    const date = ts => new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(ts);
    return `<div class="slip-list">${list.map(b => `
      <div class="sel">
        <div class="sel-lg">${esc(b.id)} · ${date(b.ts)} · ${esc(MODE[b.mode] || b.mode)} ${esc(b.system || '')}</div>
        ${(b.items || []).map(i => `<div class="sel-match"><i class="fa-solid fa-futbol"></i>
          <span>${esc(i.match)}</span><span class="o">${(+i.odd).toFixed(2)}</span></div>
          <div class="sel-pick">${esc(i.market)} : <b>${esc(i.pick)}</b></div>`).join('')}
        <div class="slip-line"><span>Mize</span><b>${fmt(b.stake)} G</b></div>
        <div class="slip-line win"><span>Gany potansyèl</span><b>${fmt(b.win)} G</b></div>
        <div class="sel-lg">${b.status === 'open' ? 'Ap tann rezilta' : esc(b.status)}</div>
      </div>`).join('')}</div>`;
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
      <button class="sel-x" data-act="rm" data-key="${esc(i.key)}" aria-label="Retire seleksyon"><i class="fa-solid fa-xmark"></i></button>
      <div class="sel-lg">${esc(i.league)}</div>
      <div class="sel-match"><i class="fa-solid fa-futbol"></i>
        <span>${esc(i.match)}</span><span class="o">${i.odd.toFixed(2)}</span></div>
      <div class="sel-pick">${esc(i.market)} : <b>${esc(i.pick)}</b></div>
      <div class="sel-lg" style="margin-top:4px">${esc(i.time)}</div>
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
      else if (a === 'max') {
        const nl = Math.max(1, lines().length);
        setStake(String(Math.max(0, Math.floor(Math.min(W.get(), MAX_STAKE) / nl))));
      }
      else if (a === 'accept') { state.acceptChanges = !state.acceptChanges; commit(); }
      else if (a === 'quick')  { state.quickBet = !state.quickBet; commit();
                                 helpers.toast('info', 'QuickBet', state.quickBet ? 'Aktive — yon klik = yon paryaj.' : 'Dezaktive.'); }
      else if (a === 'place')  helpers.place(snapshot());
      else if (a === 'close')  helpers.closeSheet && helpers.closeSheet();
      else if (a === 'betcode'){
        const v = root.querySelector('[data-el="betcode"]').value.trim();
        if (!v) { helpers.toast('err', 'Betcode', 'Antre yon betcode anvan.'); return; }
        const items = BETS.loadCode(v);
        if (!items) { helpers.toast('err', 'Betcode', `Kòd « ${v} » pa jwenn.`); return; }
        load_(items); helpers.toast('ok', 'Betcode', `${items.length} seleksyon chaje nan koupon an.`);
      }
      else if (a === 'fav')    helpers.toast('info', 'Ekip favori', 'Konekte pou anrejistre ekip ou yo.');
      else if (a === 'tab')    { view = b.dataset.tab; render(root); }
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
    const set = (sel, t) => { const el = root.querySelector(sel); if (el) el.textContent = t; };
    set('[data-el="win"]', fmt(potential()) + ' G');
    set('[data-el="total"]', fmt(totalStake()) + ' G');
    const cap = root.querySelector('[data-el="cap"]');
    if (cap) cap.hidden = !(potentialRaw() > LIM.MAX_WIN);
    const btn = root.querySelector('[data-act="place"]');
    if (btn) {
      const why = blocker();
      btn.disabled = !!why;
      btn.innerHTML = '<i class="fa-solid fa-bolt"></i> ' + (why ? esc(why) : 'PARYE KOUNYE A');
    }
  }

  function snapshot() {
    return { items: state.items.slice(), mode: state.mode, stake: totalStake(),
             odds: totalOdds(), bonus: bonusPct(), win: potential() };
  }

  load();
  W.onChange(() => listeners.forEach(f => f(state)));
  return { state, toggle, remove, clear, setMode, setStake, has, count, place, quick, lines, totalStake,
           render, bind, onChange, totalOdds, potential, bonusPct, fmt, snapshot, blocker,
           load: load_, systemLabel };
})();
