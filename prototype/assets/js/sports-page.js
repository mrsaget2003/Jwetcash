/* ==========================================================================
   JwètCash — Pages Paryaj Espò (pré-match) et An Dirèk
   Sidebar compétitions · liste de matchs multi-colonnes · détail des marchés
   ========================================================================== */
(function () {
  'use strict';
  const SB = window.JC_SB, S = window.JCSlip, T = window.JC_I18N;
  const root = document.getElementById('sbRoot');
  if (!root || !SB) return;

  const MODE = root.dataset.mode || 'pre';          // 'pre' | 'live'
  const ALL  = MODE === 'live' ? SB.LIVE : SB.PRE;
  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/"/g, '&quot;');
  const sh  = n => n.replace(/[^A-Za-zÀ-ÿ ]/g, '').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const toast = (...a) => window.jcToast && window.jcToast(...a);

  let state = { league: null, sport: 'football', q: '', detail: null, fav: new Set() };
  try { state.fav = new Set(JSON.parse(localStorage.getItem('jc_fav') || '[]')); } catch (e) {}
  const saveFav = () => { try { localStorage.setItem('jc_fav', JSON.stringify([...state.fav])); } catch (e) {} };

  /* ================= SIDEBAR ================= */
  function sidebar() {
    const liveN = SB.LIVE.length, preN = SB.PRE.length;
    return `
    <aside class="side-col sticky-col">
      <div class="side">
        <div class="side-search">
          <div class="inp-ic">
            <input class="inp" id="sbSearch" type="search" placeholder="Chèche konpetisyon oswa ekip" aria-label="Chèche">
            <i class="fa-solid fa-magnifying-glass"></i>
          </div>
        </div>
        <div class="side-toggle">
          <button class="${MODE === 'live' ? 'is-on' : ''}" onclick="location.href='live.html'">AN DIRÈK (${liveN})</button>
          <button class="${MODE === 'pre' ? 'is-on' : ''}" onclick="location.href='sports.html'">PREMATCH (${preN})</button>
        </div>

        <div class="side-item" data-quick="next"><i class="fa-solid fa-clock lead"></i> Pwochen match
          <i class="fa-solid fa-chevron-right caret"></i></div>
        <div class="side-item" data-quick="popular"><i class="fa-solid fa-fire lead"></i> Match popilè
          <i class="fa-solid fa-chevron-right caret"></i></div>
        <div class="side-item" data-quick="boosted"><i class="fa-solid fa-bolt lead"></i> Kòt ogmante
          <i class="fa-solid fa-chevron-right caret"></i></div>
        <div class="side-item" data-quick="fav"><i class="fa-solid fa-heart lead fav"></i> Ekip favori
          <span class="n">${state.fav.size}</span></div>

        ${SB.SPORTS.map((sp, i) => `
          <div class="side-item ${i === 0 ? 'is-open' : ''}" data-acc data-sport="${sp.id}" role="button"
               tabindex="0" aria-expanded="${i === 0}">
            <i class="fa-solid ${sp.icon} lead"></i> ${sp.name}
            <span class="n">${MODE === 'live' ? sp.live : sp.n}</span>
            <i class="fa-solid fa-chevron-down caret"></i>
          </div>
          <div class="side-sub ${i === 0 ? 'is-open' : ''}">
            ${i === 0 ? SB.REGIONS.map(rg => `
              <a href="#" class="region" data-region="${rg.id}"><i class="fa-solid fa-earth-americas"></i>${rg.name}
                 <span class="n">${rg.n}</span></a>
              ${rg.leagues.map(lg => `<a href="#" class="lg" data-lgfilter="${lg.id}">
                 ${lg.name}<span class="n">${lg.n}</span></a>`).join('')}
            `).join('') : '<a href="#" class="text-3">Pa gen done demo pou espò sa a</a>'}
          </div>`).join('')}
      </div>
    </aside>`;
  }

  /* ================= LISTE DES MATCHS ================= */
  function oddBtn(m, g, gi, i) {
    const key = `${m.id}-${gi}-${i}`;
    const label = g.cols[i];
    const val = g.o[i];
    return `<button class="odd-wide ${g.tr[i] || ''} ${S.has(key) ? 'is-sel' : ''}"
      data-odd data-key="${key}" data-match="${m.id}"
      data-league="${esc(m.region)} • ${esc(m.lgName)}" data-title="${esc(m.home)} – ${esc(m.away)}"
      data-pick="${esc(label)}" data-market="${esc(g.label)}" data-time="${m.day} ${m.time}" data-value="${val}"
      aria-label="${esc(m.home)} ${esc(m.away)} ${esc(g.label)} ${esc(label)} ${val}">
      <small>${label}</small><b class="mono">${val.toFixed(2)}</b></button>`;
  }

  function row(m) {
    const fav = state.fav.has(m.id);
    return `<div class="mt-row" data-mid="${m.id}">
      <div class="mt-when">
        ${m.live ? `<span class="lv-min">${m.min}'</span>` : `<b>${m.time}</b>${m.day}`}
      </div>
      <div class="mt-teams">
        <div class="tm"><span class="sh">${sh(m.home)}</span><span class="nm">${m.home}</span>
          ${m.score ? `<span class="sc">${m.score[0]}</span>` : ''}</div>
        <div class="tm"><span class="sh">${sh(m.away)}</span><span class="nm">${m.away}</span>
          ${m.score ? `<span class="sc">${m.score[1]}</span>` : ''}</div>
        <div class="mt-meta">
          <button data-fav="${m.id}" aria-label="Ajoute nan favori" title="Favori">
            <i class="fa-${fav ? 'solid' : 'regular'} fa-star ${fav ? 'star-on' : ''}"></i></button>
          <button data-stats="${m.id}" aria-label="Estatistik" title="Estatistik"><i class="fa-solid fa-chart-simple"></i></button>
          <button data-tv="${m.id}" aria-label="Gade an dirèk" title="Dirèk"><i class="fa-solid fa-tv"></i></button>
          ${m.live && m.stats ? `<span>· ${m.stats.sh} tiraj · ${m.stats.co} kòne</span>` : ''}
        </div>
        ${m.live ? `<div class="lv-bar"><i style="width:${Math.min(100, m.min / 90 * 100)}%"></i></div>` : ''}
      </div>
      <div class="mt-grp mt-g1 cols-3">
        ${m.g1.o.map((_, i) => oddBtn(m, m.g1, 1, i)).join('')}</div>
      <div class="mt-grp mt-g2 cols-2">
        ${m.g2.o.map((_, i) => oddBtn(m, m.g2, 2, i)).join('')}</div>
      <div class="mt-grp mt-g3 cols-2">
        ${m.g3.o.map((_, i) => oddBtn(m, m.g3, 3, i)).join('')}</div>
      <button class="mt-more" data-open-match="${m.id}">
        <span>+${m.nMarkets}</span><i class="fa-solid fa-chevron-right"></i></button>
    </div>`;
  }

  function headRow() {
    return `<div class="mt-head">
      <div></div><div></div>
      <div class="grp"><small>GAYAN</small><div class="cols cols-3">
        <span>V1</span><span>X</span><span>V2</span></div></div>
      <div class="grp mt-g2"><small>ANDIKAP</small><div class="cols cols-2">
        <span>AKÈY</span><span>AYÈ</span></div></div>
      <div class="grp mt-g3"><small>TOTAL</small><div class="cols cols-2">
        <span>PLIS</span><span>MWENS</span></div></div>
      <div></div>
    </div>`;
  }

  function list() {
    let ms = ALL.slice();
    if (state.league) ms = ms.filter(m => m.lg === state.league);
    if (state.q) {
      const q = state.q.toLowerCase();
      ms = ms.filter(m => (m.home + ' ' + m.away + ' ' + m.lgName).toLowerCase().includes(q));
    }
    if (!ms.length) return `<div class="empty"><i class="fa-solid fa-futbol"></i>
      <p>Pa gen match ki koresponn.<br>Eseye yon lòt rechèch oswa yon lòt konpetisyon.</p>
      <button class="btn btn-ghost" data-reset>Montre tout match yo</button></div>`;

    // Regroupement par compétition
    const by = {};
    ms.forEach(m => { (by[m.lg] = by[m.lg] || []).push(m); });

    return Object.keys(by).map(lg => {
      const g = by[lg], f = g[0];
      const favLg = state.fav.has('lg:' + lg);
      return `<div class="lg-bar">
          <button class="star ${favLg ? 'is-on' : ''}" data-fav="lg:${lg}" aria-label="Favori konpetisyon">
            <i class="fa-${favLg ? 'solid' : 'regular'} fa-star"></i></button>
          <i class="fa-solid fa-futbol text-elec"></i>
          <div><b>${f.lgName}</b> <span class="cty">· ${f.region}</span></div>
          <div class="right"><span>${g.length} match</span></div>
        </div>
        <div class="mt">${headRow()}${g.map(row).join('')}</div>`;
    }).join('');
  }

  /* ================= DÉTAIL D'UN MATCH ================= */
  function detail(id) {
    const m = ALL.find(x => x.id === id); if (!m) return '';
    const mk = SB.markets(m);
    const groups = [...new Set(mk.map(x => x.g))];
    return `
    <div class="md-head media grain wm-tile mesh-a">
      <span class="wm-mark">JC</span>
      <div class="md-top">
        <button class="back" data-close-match><i class="fa-solid fa-chevron-left"></i> Retounen</button>
        <span>· ${m.region} • ${m.lgName}</span>
        <span class="when">${m.live ? `<span class="lv-min">${m.min}'</span>` : m.day + ' ' + m.time}</span>
      </div>
      <div class="md-score">
        <div class="md-team"><span class="sh">${sh(m.home)}</span><b>${m.home}</b></div>
        <div class="md-vs">${m.score ? m.score[0] + ' – ' + m.score[1] : 'VS'}
          <small>${m.live ? 'An dirèk' : m.time}</small></div>
        <div class="md-team"><span class="sh">${sh(m.away)}</span><b>${m.away}</b></div>
      </div>
      ${m.live && m.stats ? `<div class="lv-stats center">
        <span>Tiraj <b>${m.stats.sh}</b></span><span>Kòne <b>${m.stats.co}</b></span>
        <span>Kat <b>${m.stats.ca}</b></span></div>` : ''}
    </div>

    <div class="md-tabs">
      <button class="chip is-on" data-mgroup="all">Tout (${mk.length})</button>
      ${groups.map(g => `<button class="chip" data-mgroup="${g}">${g}</button>`).join('')}
    </div>

    <div id="mkList">${mk.map((x, i) => mkBlock(m, x, i)).join('')}</div>`;
  }

  function mkBlock(m, x, i) {
    return `<div class="mk" data-group="${x.g}">
      <div class="mk-head" data-mk role="button" tabindex="0" aria-expanded="true">
        <i class="fa-solid fa-chevron-down c"></i> ${x.n}
        <span class="n">${x.items.length} opsyon</span>
      </div>
      <div class="mk-body mk-${x.cols}">
        ${x.items.map((it, j) => {
          const key = `${m.id}-mk${i}-${j}`;
          return `<button class="odd-wide ${S.has(key) ? 'is-sel' : ''}" data-odd data-key="${key}"
            data-match="${m.id}" data-league="${esc(m.region)} • ${esc(m.lgName)}"
            data-title="${esc(m.home)} – ${esc(m.away)}" data-pick="${esc(it[0])}" data-market="${esc(x.n)}"
            data-time="${m.day} ${m.time}" data-value="${it[1]}">
            <small>${it[0]}</small><b class="mono">${it[1].toFixed(2)}</b></button>`;
        }).join('')}
      </div>
    </div>`;
  }

  /* ================= RENDU ================= */
  function render() {
    root.innerHTML = `
      <div class="ptabs">
        <a class="ptab ${MODE === 'pre' ? 'is-on' : ''}" href="sports.html"><i class="fa-solid fa-calendar-day"></i> Pre-Match</a>
        <a class="ptab ${MODE === 'live' ? 'is-on' : ''}" href="live.html"><i class="fa-solid fa-circle-dot"></i> An Dirèk
          <span class="badge badge-live">${SB.LIVE.length}</span></a>
        <button class="ptab" data-soon="Rezilta"><i class="fa-solid fa-square-poll-vertical"></i> Rezilta</button>
        <button class="ptab" data-soon="Kalandriye"><i class="fa-solid fa-calendar-days"></i> Kalandriye</button>
        <button class="ptab" data-soon="Tounwa Espò"><i class="fa-solid fa-trophy"></i> Tounwa Espò</button>
      </div>
      <div class="layout layout-3">
        ${sidebar()}
        <div id="sbMain">${state.detail ? detail(state.detail) : list()}</div>
        <aside class="slip-col sticky-col" id="slipCol"><div id="slip"></div></aside>
      </div>`;
    document.dispatchEvent(new CustomEvent('jc:sbrender'));
  }

  function renderMain() {
    const main = $('#sbMain'); if (!main) return;
    main.innerHTML = state.detail ? detail(state.detail) : list();
    document.dispatchEvent(new CustomEvent('jc:sbrender'));
  }

  /* ================= INTERACTIONS ================= */
  root.addEventListener('click', e => {
    const open = e.target.closest('[data-open-match]');
    if (open) { state.detail = open.dataset.openMatch; renderMain(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (e.target.closest('[data-close-match]')) { state.detail = null; renderMain(); return; }

    const lg = e.target.closest('[data-lgfilter]');
    if (lg) { e.preventDefault(); state.league = lg.dataset.lgfilter; state.detail = null; renderMain();
      toast('info', 'Konpetisyon', lg.textContent.trim().replace(/\s+\d+$/, '')); return; }

    const reset = e.target.closest('[data-reset]');
    if (reset) { state.league = null; state.q = null; state.q = ''; renderMain(); return; }

    const fav = e.target.closest('[data-fav]');
    if (fav) {
      const id = fav.dataset.fav;
      state.fav.has(id) ? state.fav.delete(id) : state.fav.add(id);
      saveFav(); renderMain();
      toast('ok', 'Favori', state.fav.has(id) ? 'Ajoute nan favori ou.' : 'Retire nan favori ou.');
      return;
    }
    const q = e.target.closest('[data-quick]');
    if (q) {
      const k = q.dataset.quick;
      if (k === 'fav') { toast('info', 'Ekip favori', state.fav.size ? state.fav.size + ' favori anrejistre.' : 'Ou poko gen favori — klike sou yon zetwal.'); }
      else { state.league = null; state.detail = null; renderMain();
             toast('info', 'Filtè', { next:'Pwochen match yo', popular:'Match popilè yo', boosted:'Kòt ogmante yo' }[k]); }
      return;
    }
    const st = e.target.closest('[data-stats]');
    if (st) { toast('info', 'Estatistik', 'Widget estatistik la konekte ak founisè done ou an.'); return; }
    const tv = e.target.closest('[data-tv]');
    if (tv) { toast('info', 'Dirèk', 'Difizyon an disponib pou kont ki gen yon balans.'); return; }
    const soon = e.target.closest('[data-soon]');
    if (soon) { toast('info', soon.dataset.soon, 'Seksyon sa a ap vini nan pwochen tounen an.'); return; }

    const mk = e.target.closest('[data-mk]');
    if (mk) {
      mk.classList.toggle('is-closed');
      mk.setAttribute('aria-expanded', !mk.classList.contains('is-closed'));
      mk.nextElementSibling.classList.toggle('is-closed');
      return;
    }
    const grp = e.target.closest('[data-mgroup]');
    if (grp) {
      $$('[data-mgroup]', root).forEach(b => b.classList.toggle('is-on', b === grp));
      const g = grp.dataset.mgroup;
      $$('#mkList .mk').forEach(b => b.style.display = (g === 'all' || b.dataset.group === g) ? '' : 'none');
      return;
    }
  });

  root.addEventListener('input', e => {
    if (e.target.id !== 'sbSearch') return;
    clearTimeout(root._t);
    root._t = setTimeout(() => { state.q = e.target.value; state.league = null; state.detail = null; renderMain(); }, 220);
  });

  /* ================= COTES VIVANTES (page en direct) ================= */
  if (MODE === 'live') {
    setInterval(() => {
      if (document.hidden) return;
      const btns = $$('#sbMain .odd-wide');   // les cotes déjà au coupon bougent aussi → revalidées au placement
      if (!btns.length) return;
      for (let k = 0; k < 3; k++) {
        const b = btns[Math.floor(Math.random() * btns.length)];
        const cur = parseFloat(b.dataset.value);
        const nv = Math.max(1.05, +(cur + (Math.random() - .5) * 0.22).toFixed(2));
        b.dataset.value = nv;
        b.querySelector('b').textContent = nv.toFixed(2);
        b.classList.remove('up', 'down');
        b.classList.add(nv > cur ? 'up' : 'down', 'flash');
        setTimeout(() => b.classList.remove('flash'), 900);
      }
    }, 3200);
    // Chronomètre
    setInterval(() => {
      if (document.hidden) return;
      SB.LIVE.forEach(m => { if (m.min < 90) m.min++; });
      $$('#sbMain .mt-row').forEach(r => {
        const m = SB.LIVE.find(x => x.id === r.dataset.mid); if (!m) return;
        const el = r.querySelector('.lv-min'); if (el) el.textContent = m.min + "'";
        const bar = r.querySelector('.lv-bar i'); if (bar) bar.style.width = Math.min(100, m.min / 90 * 100) + '%';
      });
    }, 15000);
  }

  render();
})();
