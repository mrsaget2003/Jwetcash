/* ==========================================================================
   JwètCash — Jwèt rapid jouables (games.html)
   Avyatè · Wou Chans · Min Dyaman · Dè Rapid · Keno 80 · Plinko
   Solde de démonstration local. Aucun argent réel n'est engagé.
   ========================================================================== */
(function () {
  'use strict';
  const D = window.JC_DATA, IMG = window.JC_IMG;
  const root = document.getElementById('gamesRoot');
  if (!root) return;

  const $  = (s, r) => (r || root).querySelector(s);
  const $$ = (s, r) => Array.from((r || root).querySelectorAll(s));
  const toast = (...a) => window.jcToast && window.jcToast(...a);
  const money = n => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n) + ' G';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Portefeuille de démonstration ---------- */
  const W = window.JC_WALLET, L = window.JC_LIMITS, RNG = window.JC_RNG;
  const rnd = () => RNG.float();
  function paintBal() { $$('[data-bal]').forEach(e => e.textContent = money(W.get())); }

  /* ---------- Historique partagé ---------- */
  const hist = [];
  function pushHist(v) {
    hist.unshift(Number.isFinite(v) ? v : 0);
    if (hist.length > 14) hist.pop();
    paintHist();
  }

  const GAMES = [
    { id:'crash',  name:'Avyatè',      icon:'fa-jet-fighter-up', img:'avyate' },
    { id:'wheel',  name:'Wou Chans',   icon:'fa-dharmachakra',   img:'wou' },
    { id:'mines',  name:'Min Dyaman',  icon:'fa-gem',            img:'mine' },
    { id:'dice',   name:'Dè Rapid',    icon:'fa-dice',           img:'dice' },
    { id:'keno',   name:'Keno 80',     icon:'fa-hashtag',        img:'keno' },
    { id:'plinko', name:'Plinko',      icon:'fa-circle-nodes',   img:'plinko' }
  ];
  let cur = GAMES.find(g => g.id === location.hash.replace('#', '')) || GAMES[0];
  let stake = 100, busy = false, cleanup = null;

  /* ================= GABARIT ================= */
  function shellHTML() {
    return `
      <div class="g-tabs" role="tablist">
        ${GAMES.map(g => `<button class="chip ${g.id === cur.id ? 'is-on' : ''}" data-game="${g.id}"
          role="tab" aria-selected="${g.id === cur.id}"><i class="fa-solid ${g.icon}"></i> ${g.name}</button>`).join('')}
      </div>
      <div class="gw">
        <div>
          <div class="gboard media grain wm-tile" id="gBoard">
            ${IMG.img(IMG.ID.bgames[cur.img], 900, 500, cur.name, '', true)}
            <span class="wm-mark">JwètCash</span>
            <div class="gboard-in" id="gStage"></div>
          </div>
          <p class="hint rg-note"><i class="fa-solid fa-shield-halved"></i>
            Mòd demo · rezilta jenere ak yon RNG kriptografik nan navigatè a · retou teyorik (RTP) 92–97 %. Pa gen lajan reyèl angaje.</p>
        </div>
        <aside class="g-panel">
          <div class="g-row"><span>Solde demo</span><b class="text-gold" data-bal>0 G</b></div>
          <div class="field"><label for="gStake">Mize (G)</label>
            <input class="inp" id="gStake" inputmode="decimal" value="${stake}"></div>
          <div class="quick-stakes">
            <button data-stake="50">50</button><button data-stake="100">100</button>
            <button data-stake="250">250</button><button data-stake="500">500</button>
          </div>
          <div id="gControls"></div>
          <h4 class="av-h">Dènye rezilta</h4>
          <div class="g-hist" id="gHist"></div>
          <button class="btn btn-ghost btn-block btn-sm" data-reset-bal>
            <i class="fa-solid fa-rotate-left"></i> Remèt solde demo a</button>
        </aside>
      </div>`;
  }

  function paintHist() {
    const h = $('#gHist'); if (!h) return;
    h.innerHTML = hist.map(x => {
      const c = x >= 5 ? 'g-hi' : x >= 2 ? 'g-mid' : 'g-lo';
      return `<span class="${c}">${x.toFixed(2)}×</span>`;
    }).join('');
  }

  function mount() {
    if (cleanup) { cleanup(); cleanup = null; }
    busy = false;                      // un jeu quitté ne doit jamais bloquer le suivant
    root.innerHTML = shellHTML();
    paintBal();
    (RENDER[cur.id] || RENDER.crash)();
    paintHist();
  }

  function bet() {
    const v = window.JC_UTIL.round2(window.JC_UTIL.parse(stake));
    if (v < L.GAME_MIN) { toast('err', 'Mize twò piti', `Mize minimòm se ${L.GAME_MIN} G.`); return 0; }
    if (v > L.GAME_MAX) { toast('err', 'Mize twò wo', `Mize maksimòm se ${money(L.GAME_MAX)}.`); return 0; }
    if (!W.debit(v)) { toast('err', 'Solde ensifizan', 'Remèt solde demo a oswa diminye mize a.'); return 0; }
    return v;
  }
  function win(v, mult) {
    const g = Number.isFinite(v * mult) ? Math.min(v * mult, L.MAX_WIN) : 0;
    return W.credit(g);
  }

  /* ================= AVYATÈ (crash) ================= */
  const RENDER = {};
  RENDER.crash = function () {
    const stage = $('#gStage');
    stage.innerHTML = `
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="cg" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stop-color="#38BDF8"/><stop offset="1" stop-color="#FFC300"/></linearGradient>
          <linearGradient id="cf" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="rgba(255,195,0,.35)"/><stop offset="1" stop-color="rgba(255,195,0,0)"/></linearGradient>
        </defs>
        <path id="cArea" d="" fill="url(#cf)"></path>
        <path id="cLine" d="" fill="none" stroke="url(#cg)" stroke-width="3" stroke-linecap="round"></path>
        <circle id="cDot" r="5" fill="#FFC300" cx="0" cy="200"></circle>
      </svg>
      <div class="g-overlay">
        <div><div class="g-mult" id="cMult">1.00×</div>
        <div class="g-state" id="cState">Pare pou dekole</div></div>
      </div>`;
    $('#gControls').innerHTML = `
      <button class="btn btn-gold btn-block btn-lg" id="cGo"><i class="fa-solid fa-rocket"></i> Mize ak dekole</button>
      <p class="hint g-note">Kach avan avyon an vole ale. Pi ta ou kach, pi gwo gany lan.</p>`;

    let raf = null, t0 = 0, mult = 1, crashAt = 1, live = false, placed = 0;
    const line = $('#cLine'), area = $('#cArea'), dot = $('#cDot'),
          lab = $('#cMult'), st = $('#cState'), go = $('#cGo');

    function curve(m) {
      const pts = []; const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        const x = p * 400;
        const y = 200 - Math.min(190, (Math.pow(m, p) - 1) / Math.max(.001, m - 1) * 170 * Math.min(1, (m - 1) / 3 + .25));
        pts.push([x, y]);
      }
      const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      line.setAttribute('d', d);
      area.setAttribute('d', d + ' L400 200 L0 200 Z');
      const last = pts[pts.length - 1];
      dot.setAttribute('cx', last[0]); dot.setAttribute('cy', last[1]);
    }
    function reset() {
      live = false; mult = 1; lab.textContent = '1.00×'; lab.classList.remove('crashed');
      st.textContent = 'Pare pou dekole'; curve(1);
      go.disabled = false; go.innerHTML = '<i class="fa-solid fa-rocket"></i> Mize ak dekole';
      busy = false;
    }
    function tick(ts) {
      ts = ts || (window.performance && performance.now()) || Date.now();
      if (!t0) t0 = ts;
      const el = (ts - t0) / 1000;
      mult = +(Math.pow(1.065, el * 10)).toFixed(2);
      lab.textContent = mult.toFixed(2) + '×';
      curve(mult);
      if (mult >= crashAt) {
        live = false; cancelAnimationFrame(raf);
        lab.textContent = crashAt.toFixed(2) + '×'; lab.classList.add('crashed');
        st.textContent = 'Avyon an vole ale!';
        pushHist(crashAt);
        toast('err', 'Pèdi', `Avyon an vole ale nan ${crashAt.toFixed(2)}×.`);
        setTimeout(reset, 2200);
        return;
      }
      go.innerHTML = `<i class="fa-solid fa-hand"></i> Kach ${money(placed * mult)}`;
      raf = requestAnimationFrame(tick);
    }
    go.addEventListener('click', () => {
      if (live) {
        live = false; cancelAnimationFrame(raf);
        const g = win(placed, mult);
        st.textContent = 'Ou kach nan ' + mult.toFixed(2) + '×';
        pushHist(mult);
        toast('ok', 'Kach reyisi', `Ou genyen ${money(g)} nan ${mult.toFixed(2)}×.`);
        setTimeout(reset, 1600);
        return;
      }
      placed = bet(); if (!placed) return;
      busy = true;
      // P(crash ≥ m) = 0.97 / m  →  RTP 97 % quel que soit le moment du cash-out
      crashAt = Math.max(1, Math.floor(97 / (1 - rnd())) / 100);
      if (crashAt > 10000) crashAt = 10000;
      live = true; t0 = 0; lab.classList.remove('crashed'); st.textContent = 'An vòl…';
      raf = requestAnimationFrame(tick);
    });
    reset();
    cleanup = () => cancelAnimationFrame(raf);
  };

  /* ================= WOU CHANS ================= */
  RENDER.wheel = function () {
    const SEG = [1.5, 0, 1.2, 2, 0, 1.2, 0, 4, 0, 1.5, 0, 0]; // RTP 95 %
    const COL = ['#1D4ED8', '#12325E', '#38BDF8', '#FFC300', '#12325E', '#1D4ED8', '#38BDF8', '#FF5E5B',
                 '#12325E', '#38BDF8', '#1D4ED8', '#12325E'];
    const n = SEG.length, a = 360 / n;
    const arc = i => {
      const s = (i * a - 90) * Math.PI / 180, e = ((i + 1) * a - 90) * Math.PI / 180;
      const x1 = 100 + 96 * Math.cos(s), y1 = 100 + 96 * Math.sin(s);
      const x2 = 100 + 96 * Math.cos(e), y2 = 100 + 96 * Math.sin(e);
      return `M100 100 L${x1.toFixed(1)} ${y1.toFixed(1)} A96 96 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
    };
    $('#gStage').innerHTML = `
      <div class="wheel-wrap">
        <i class="fa-solid fa-caret-down wheel-pin" aria-hidden="true"></i>
        <svg class="wheel" id="wSvg" viewBox="0 0 200 200" role="img" aria-label="Wou chans">
          ${SEG.map((v, i) => `<path d="${arc(i)}" fill="${COL[i]}" stroke="rgba(255,255,255,.12)"/>`).join('')}
          ${SEG.map((v, i) => {
            const ang = (i * a + a / 2 - 90) * Math.PI / 180;
            const x = 100 + 68 * Math.cos(ang), y = 100 + 68 * Math.sin(ang);
            return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle"
              font-family="Poppins,sans-serif" font-size="13" font-weight="800"
              fill="${i === 3 ? '#0A1F44' : '#fff'}">${v ? v + '×' : '—'}</text>`;
          }).join('')}
          <circle cx="100" cy="100" r="18" fill="#0A1F44" stroke="#FFC300" stroke-width="2"/>
        </svg>
      </div>`;
    $('#gControls').innerHTML = `
      <button class="btn btn-gold btn-block btn-lg" id="wGo"><i class="fa-solid fa-rotate"></i> Vire wou a</button>
      <p class="hint g-note">Miltiplikatè: 1.2× · 1.5× · 2× · 4×. Segman « — » pa peye. RTP 95 %.</p>`;
    const svg = $('#wSvg'), go = $('#wGo');
    let rot = 0;
    go.addEventListener('click', () => {
      if (busy) return;
      const v = bet(); if (!v) return;
      busy = true; go.disabled = true;
      const idx = RNG.int(n);
      rot += 360 * 5 + (360 - (idx * a + a / 2));
      svg.style.transform = `rotate(${rot}deg)`;
      setTimeout(() => {
        const m = SEG[idx];
        if (m) { const g = win(v, m); toast('ok', 'Ou genyen!', `${m}× — ${money(g)}`); }
        else toast('err', 'Pa chans', 'Segman sa a pa peye. Eseye ankò.');
        pushHist(m);
        busy = false; go.disabled = false;
      }, 4300);
    });
    cleanup = () => { busy = false; };
  };

  /* ================= MIN DYAMAN ================= */
  RENDER.mines = function () {
    const N = 25, BOMBS = 3;
    let bombs = new Set(), found = 0, placed = 0, running = false;
    // Multiplicateur équitable : 0.97 / P(survivre à `found` clics)  →  RTP 97 % constant
    const mult = () => { let m = 0.97; for (let i = 0; i < found; i++) m *= (N - i) / (N - BOMBS - i);
                         return found ? Math.floor(m * 100) / 100 : 1; };

    $('#gStage').innerHTML = `<div class="mines" id="mGrid" role="grid" aria-label="Griy min"></div>`;
    function paint() {
      $('#mGrid').innerHTML = Array.from({ length: N }, (_, i) =>
        `<button class="mine" data-i="${i}" ${running ? '' : 'disabled'} aria-label="Kazye ${i + 1}">
           <i class="fa-solid fa-gem"></i></button>`).join('');
    }
    function controls() {
      $('#gControls').innerHTML = running
        ? `<button class="btn btn-gold btn-block btn-lg" id="mCash">
             <i class="fa-solid fa-hand"></i> Kach ${money(placed * mult())} (${mult()}×)</button>
           <p class="hint g-note">${found} dyaman jwenn · ${BOMBS} bonm kache.</p>`
        : `<button class="btn btn-gold btn-block btn-lg" id="mGo"><i class="fa-solid fa-play"></i> Kòmanse</button>
           <p class="hint g-note">25 kazye, ${BOMBS} bonm. Chak dyaman monte miltiplikatè a. RTP 97 %.</p>`;
    }
    function start() {
      placed = bet(); if (!placed) return;
      bombs = new Set(RNG.sample(N, BOMBS));
      found = 0; running = true; paint(); controls();
    }
    function stop(reveal) {
      running = false;
      $$('.mine').forEach(b => {
        b.disabled = true;
        if (reveal && bombs.has(+b.dataset.i)) { b.classList.add('boom'); b.innerHTML = '<i class="fa-solid fa-bomb"></i>'; }
      });
      controls();
    }
    root.addEventListener('click', onClick);
    function onClick(e) {
      if (e.target.closest('#mGo')) { start(); return; }
      if (e.target.closest('#mCash')) {
        const m = mult(); const g = win(placed, m);
        toast('ok', 'Kach reyisi', `${m}× — ${money(g)}`); pushHist(m); stop(true); return;
      }
      const c = e.target.closest('.mine'); if (!c || !running || c.disabled) return;
      const i = +c.dataset.i;
      if (bombs.has(i)) {
        c.classList.add('boom'); c.innerHTML = '<i class="fa-solid fa-bomb"></i>';
        toast('err', 'Bonm!', 'Ou pèdi mize a. Eseye ankò.');
        pushHist(0); stop(true); return;
      }
      c.classList.add('gem'); c.disabled = true; found++;
      if (found >= N - BOMBS) { const g = win(placed, mult()); toast('ok', 'Pafè!', `Tout dyaman jwenn — ${money(g)}`); pushHist(mult()); stop(true); return; }
      controls();
    }
    paint(); controls();
    cleanup = () => root.removeEventListener('click', onClick);
  };

  /* ================= DÈ RAPID ================= */
  RENDER.dice = function () {
    $('#gStage').innerHTML = `
      <div>
        <div class="dice-face"><div class="die" id="d1">?</div><div class="die" id="d2">?</div></div>
        <div class="g-state" id="dState">Chwazi yon paryaj</div>
      </div>`;
    $('#gControls').innerHTML = `
      <div class="stack-sm">
        <button class="btn btn-ghost btn-block" data-pick="under">Mwens pase 7 <span class="row-end text-gold">2.30×</span></button>
        <button class="btn btn-ghost btn-block" data-pick="seven">Egzakteman 7 <span class="row-end text-gold">5.75×</span></button>
        <button class="btn btn-ghost btn-block" data-pick="over">Plis pase 7 <span class="row-end text-gold">2.30×</span></button>
      </div>
      <p class="hint g-note">De dè, sòm 2 a 12. Rezilta enstantane. RTP 95.8 %.</p>`;
    function onClick(e) {
      const p = e.target.closest('[data-pick]'); if (!p || busy) return;
      const v = bet(); if (!v) return;
      busy = true;
      const a = 1 + RNG.int(6), b = 1 + RNG.int(6), s = a + b;
      const e1 = $('#d1'), e2 = $('#d2');
      e1.classList.add('roll'); e2.classList.add('roll');
      setTimeout(() => {
        e1.textContent = a; e2.textContent = b;
        e1.classList.remove('roll'); e2.classList.remove('roll');
        const k = p.dataset.pick;
        const ok = (k === 'under' && s < 7) || (k === 'over' && s > 7) || (k === 'seven' && s === 7);
        const m = ok ? (k === 'seven' ? 5.75 : 2.3) : 0;
        $('#dState').textContent = 'Sòm: ' + s;
        if (ok) { const g = win(v, m); toast('ok', 'Ou genyen!', `Sòm ${s} — ${money(g)}`); }
        else toast('err', 'Pèdi', `Sòm ${s}. Eseye ankò.`);
        pushHist(m); busy = false;
      }, 620);
    }
    root.addEventListener('click', onClick);
    cleanup = () => root.removeEventListener('click', onClick);
  };

  /* ================= KENO 80 ================= */
  RENDER.keno = function () {
    const picks = new Set();
    // Table par nombre de numéros choisis (loi hypergéométrique 20/80) — RTP 92–95 %
    const PAYS = {
      1: { 1: 3.8 }, 2: { 1: 1.4, 2: 6.4 }, 3: { 2: 4.1, 3: 26 }, 4: { 2: 2, 3: 7.4, 4: 61 },
      5: { 3: 5.5, 4: 25, 5: 270 }, 6: { 3: 2.9, 4: 9.9, 5: 59, 6: 750 },
      7: { 4: 7.7, 5: 32, 6: 230, 7: 3590 }, 8: { 4: 4.3, 5: 14, 6: 74, 7: 630, 8: 11470 },
      9: { 5: 11, 6: 46, 7: 280, 8: 2900, 9: 60980 },
      10: { 5: 6.6, 6: 22, 7: 100, 8: 760, 9: 9140, 10: 224280 }
    };
    const payLine = () => picks.size ? Object.entries(PAYS[picks.size]).map(([h, m]) => `${h} frape ${m}×`).join(' · ') : '';
    $('#gStage').innerHTML = `<div class="keno-grid" id="kGrid" role="grid" aria-label="Griy keno"></div>`;
    function paint() {
      $('#kGrid').innerHTML = Array.from({ length: 80 }, (_, i) =>
        `<button class="keno ${picks.has(i + 1) ? 'pick' : ''}" data-k="${i + 1}"
          aria-pressed="${picks.has(i + 1)}">${i + 1}</button>`).join('');
      controls();
    }
    function controls() {
      $('#gControls').innerHTML = `
        <div class="g-row"><span>Nimewo chwazi</span><b>${picks.size} / 10</b></div>
        <button class="btn btn-gold btn-block btn-lg" id="kGo" ${picks.size ? '' : 'disabled'}>
          <i class="fa-solid fa-play"></i> Tire 20 nimewo</button>
        <button class="btn btn-ghost btn-block btn-sm" id="kRand">
          <i class="fa-solid fa-shuffle"></i> Chwazi pou mwen</button>
        <p class="hint g-note">${picks.size ? 'Peman : ' + payLine() : 'Chwazi jiska 10 nimewo. Plis ou frape, pi gwo gany lan.'}</p>`;
    }
    function onClick(e) {
      const k = e.target.closest('[data-k]');
      if (k) {
        const v = +k.dataset.k;
        if (picks.has(v)) picks.delete(v);
        else if (picks.size < 10) picks.add(v);
        else { toast('info', 'Limit', '10 nimewo maksimòm.'); return; }
        paint(); return;
      }
      if (e.target.closest('#kRand')) {
        picks.clear(); RNG.sample(80, 10).forEach(x => picks.add(x + 1));
        paint(); return;
      }
      if (e.target.closest('#kGo')) {
        if (busy || !picks.size) return;
        const v = bet(); if (!v) return;
        busy = true;
        const draw = new Set(RNG.sample(80, 20).map(x => x + 1));
        $$('.keno').forEach(b => b.classList.remove('hit'));
        [...draw].forEach((num, i) => setTimeout(() => {
          const el = $(`[data-k="${num}"]`); if (el) el.classList.add('hit');
          if (i === 19) finish(v, draw);
        }, i * 60));
      }
    }
    function finish(v, draw) {
      const hits = [...picks].filter(p => draw.has(p)).length;
      const m = (PAYS[picks.size] || {})[hits] || 0;
      if (m) { const g = win(v, m); toast('ok', `${hits} frape!`, `${m}× — ${money(g)}`); }
      else toast('err', `${hits} frape`, 'Pa gen gany fwa sa a.');
      pushHist(m); busy = false;
    }
    root.addEventListener('click', onClick);
    paint();
    cleanup = () => root.removeEventListener('click', onClick);
  };

  /* ================= PLINKO ================= */
  RENDER.plinko = function () {
    const SLOTS = [10, 2.5, 1.2, 0.8, 0.4, 0.8, 1.2, 2.5, 10]; // RTP 95.6 %
    const ROWS = 8;
    let pegs = '';
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c <= r; c++) {
        const x = 150 + (c - r / 2) * 30, y = 28 + r * 24;
        pegs += `<circle cx="${x}" cy="${y}" r="3.2" fill="rgba(255,255,255,.35)"/>`;
      }
    }
    $('#gStage').innerHTML = `
      <div class="plinko-wrap">
        <svg viewBox="0 0 300 300" role="img" aria-label="Plato plinko">
          ${pegs}
          <circle id="pBall" cx="150" cy="12" r="6" fill="#FFC300" opacity="0"/>
          ${SLOTS.map((m, i) => {
            const w = 300 / SLOTS.length, x = i * w;
            const col = m >= 2.5 ? '#FFC300' : m >= 1 ? '#1D4ED8' : '#FF5E5B';
            return `<rect x="${x + 1}" y="246" width="${w - 2}" height="26" rx="5" fill="${col}" opacity=".85"/>
              <text x="${x + w / 2}" y="263" text-anchor="middle" font-family="Poppins,sans-serif"
                font-size="10" font-weight="800" fill="${m >= 2.5 ? '#0A1F44' : '#fff'}">${m}×</text>`;
          }).join('')}
        </svg>
      </div>`;
    $('#gControls').innerHTML = `
      <button class="btn btn-gold btn-block btn-lg" id="pGo"><i class="fa-solid fa-circle-down"></i> Lage boul la</button>
      <p class="hint g-note">8 ranje zepeng. Bò yo peye 10×, mitan an peye mwens. RTP 95.6 %.</p>`;
    function onClick(e) {
      if (!e.target.closest('#pGo') || busy) return;
      const v = bet(); if (!v) return;
      busy = true;
      const ball = $('#pBall'); let col = 0;
      const path = [];
      for (let r = 0; r < ROWS; r++) { col += rnd() < .5 ? 0 : 1; path.push(col); }
      const slot = clamp(path[ROWS - 1], 0, SLOTS.length - 1);
      ball.setAttribute('opacity', '1');
      let step = 0;
      const timer = setInterval(() => {
        if (step >= ROWS) {
          clearInterval(timer);
          const w = 300 / SLOTS.length;
          ball.setAttribute('cx', (slot * w + w / 2).toFixed(1));
          ball.setAttribute('cy', '258');
          const m = SLOTS[slot];
          setTimeout(() => {
            if (m >= 1) { const g = win(v, m); toast('ok', 'Boul la tonbe', `${m}× — ${money(g)}`); }
            else { win(v, m); toast('info', 'Boul la tonbe', `${m}× — ou rekipere ${money(v * m)}`); }
            pushHist(m); ball.setAttribute('opacity', '0'); ball.setAttribute('cx', '150'); ball.setAttribute('cy', '12');
            busy = false;
          }, 420);
          return;
        }
        const c = path[step], x = 150 + (c - step / 2) * 30, y = 28 + step * 24;
        ball.setAttribute('cx', x.toFixed(1)); ball.setAttribute('cy', y.toFixed(1));
        step++;
      }, 130);
    }
    root.addEventListener('click', onClick);
    cleanup = () => root.removeEventListener('click', onClick);
  };

  /* ================= ÉVÉNEMENTS GLOBAUX ================= */
  root.addEventListener('click', e => {
    const g = e.target.closest('[data-game]');
    if (g) { cur = GAMES.find(x => x.id === g.dataset.game) || cur;
             history.replaceState(null, '', '#' + cur.id); mount(); return; }
    const s = e.target.closest('[data-stake]');
    if (s) { stake = +s.dataset.stake; const i = $('#gStake'); if (i) i.value = stake; return; }
    if (e.target.closest('[data-reset-bal]')) { W.reset(); toast('ok', 'Solde demo', 'Remèt a 5 000 G.'); return; }
  });
  root.addEventListener('input', e => { if (e.target.id === 'gStake') stake = e.target.value; });

  mount();
})();
