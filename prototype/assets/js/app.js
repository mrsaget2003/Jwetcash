/* ==========================================================================
   JwètCash — Application
   Navigation, tiroir, carrousel, rendu des sections (avec médias + filigrane),
   coupon, modales, recherche, langues, notifications, toasts.
   ========================================================================== */
(function () {
  'use strict';
  const D = window.JC_DATA, S = window.JCSlip, IMG = window.JC_IMG, T = window.JC_I18N;
  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const fmt = n => new Intl.NumberFormat('fr-FR').format(n);
  const WM  = '<span class="wm-sig"><i class="fa-solid fa-bolt"></i>JwètCash</span>';

  /* ================= TOASTS ================= */
  const toastWrap = $('#toasts');
  function toast(type, title, msg, ms) {
    if (!toastWrap) return;
    const ic = { ok: 'fa-circle-check', err: 'fa-circle-exclamation', info: 'fa-circle-info' }[type] || 'fa-circle-info';
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.setAttribute('role', 'status');
    el.innerHTML = `<i class="fa-solid ${ic}"></i><div><b>${title}</b><span>${msg}</span></div>`;
    toastWrap.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 280); }, ms || 3600);
  }
  window.jcToast = toast;

  /* ================= HORLOGE ================= */
  const clock = $('#clock');
  if (clock) {
    const tick = () => {
      const d = new Date();
      clock.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()]
        .map(v => String(v).padStart(2, '0')).join(':');
    };
    tick(); setInterval(tick, 1000);
  }

  /* ================= LANGUE ================= */
  function paintLang() {
    const s = $('#langShort'); if (s) s.textContent = T.short[T.get()];
    $$('[data-lang]').forEach(b => b.classList.toggle('is-on', b.dataset.lang === T.get()));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-lang]'); if (!b) return;
    e.preventDefault();
    T.set(b.dataset.lang); paintLang(); closeDropdowns();
    const msg = { ht: 'Lang lan chanje.', fr: 'Langue changée.', en: 'Language changed.', es: 'Idioma cambiado.' };
    toast('ok', T.label[T.get()], msg[T.get()] || msg.ht);
    renderAll();
  });
  document.addEventListener('jc:lang', paintLang);

  /* ================= MENUS DÉROULANTS ================= */
  function closeDropdowns(except) {
    $$('.dropdown.is-open').forEach(d => { if (d !== except) d.classList.remove('is-open'); });
  }
  document.addEventListener('click', e => {
    const trg = e.target.closest('[data-dropdown]');
    if (trg) {
      const d = trg.closest('.dropdown');
      const open = !d.classList.contains('is-open');
      closeDropdowns(d); d.classList.toggle('is-open', open);
      trg.setAttribute('aria-expanded', open);
      e.stopPropagation(); return;
    }
    if (!e.target.closest('.dropdown-panel')) closeDropdowns();
  });

  /* ================= TIROIR MOBILE ================= */
  const drawer = $('#drawer'), scrim = $('#scrim');
  function openDrawer(v) {
    drawer.classList.toggle('is-open', v);
    scrim.classList.toggle('is-open', v);
    document.body.style.overflow = v ? 'hidden' : '';
    $('#burger')?.setAttribute('aria-expanded', v);
  }
  $('#burger')?.addEventListener('click', () => openDrawer(true));
  $('#drawerClose')?.addEventListener('click', () => openDrawer(false));
  scrim?.addEventListener('click', () => { openDrawer(false); closeSheet(); });
  // Le panneau compte gère son propre voile (voir account.js)

  /* ================= MODALES ================= */
  let lastFocus = null;
  function openModal(id) {
    const m = $('#' + id); if (!m) return;
    lastFocus = document.activeElement;
    m.classList.add('is-open'); document.body.style.overflow = 'hidden';
    setTimeout(() => m.querySelector('input,button,select')?.focus(), 90);
  }
  function closeModal(m) {
    if (!m) return;
    m.classList.remove('is-open'); document.body.style.overflow = '';
    lastFocus?.focus?.();
  }
  window.jcOpenModal = openModal;
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); openModal(o.dataset.open); if (drawer?.classList.contains('is-open')) openDrawer(false); return; }
    const c = e.target.closest('[data-close]');
    if (c) { closeModal(c.closest('.overlay')); return; }
    if (e.target.classList.contains('overlay')) closeModal(e.target);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      $$('.overlay.is-open').forEach(closeModal);
      if (drawer?.classList.contains('is-open')) openDrawer(false);
      closeDropdowns(); closeSheet();
    }
  });
  // Piège de focus dans les modales ouvertes
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const m = $('.overlay.is-open .modal'); if (!m) return;
    const f = $$('a[href],button:not([disabled]),input,select,textarea', m).filter(el => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // Onglets Konekte / Enskri
  $$('[data-mtab]').forEach(b => b.addEventListener('click', () => {
    const wrap = b.closest('.modal');
    $$('[data-mtab]', wrap).forEach(x => x.classList.toggle('is-on', x === b));
    $$('[data-mpane]', wrap).forEach(p => p.classList.toggle('hide', p.dataset.mpane !== b.dataset.mtab));
    $('.modal-head h3', wrap).textContent = b.dataset.mtab === 'login' ? T.t('cta.login') : T.t('cta.createacct');
  }));

  // Afficher / masquer le mot de passe
  document.addEventListener('click', e => {
    const eye = e.target.closest('.eye'); if (!eye) return;
    const inp = eye.parentElement.querySelector('input');
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    eye.className = 'eye fa-solid ' + (show ? 'fa-eye-slash' : 'fa-eye');
    eye.setAttribute('aria-label', show ? 'Kache modpas la' : 'Montre modpas la');
  });

  // Sélecteurs à choix unique (méthodes de paiement, etc.)
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-choice]'); if (!c) return;
    $$(`[data-choice="${c.dataset.choice}"]`).forEach(x => x.classList.toggle('is-on', x === c));
  });
  // Interrupteurs génériques
  document.addEventListener('click', e => {
    const sw = e.target.closest('.switch[data-toggle]'); if (!sw) return;
    const on = !sw.classList.contains('is-on');
    sw.classList.toggle('is-on', on); sw.setAttribute('aria-checked', on);
  });
  // Puces de montant → remplissent le champ voisin
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-fill]'); if (!q) return;
    const inp = $('#' + q.dataset.fill);
    if (inp) { inp.value = q.textContent.replace(/\s/g, ''); inp.dispatchEvent(new Event('input')); }
  });

  /* Règles métier des formulaires (mode démo, à reprendre côté serveur).
     Renvoie un message d'erreur, ou '' si l'action est acceptée et appliquée. */
  const W = window.JC_WALLET, U = window.JC_UTIL;
  const day = () => new Date().toISOString().slice(0, 10);
  const daily = k => { try { const o = JSON.parse(localStorage.getItem(k) || '{}'); return o.d === day() ? +o.s || 0 : 0; } catch (x) { return 0; } };
  const addDaily = (k, v) => { try { localStorage.setItem(k, JSON.stringify({ d: day(), s: daily(k) + v })); } catch (x) {} };
  const userLimits = () => { try { return JSON.parse(localStorage.getItem('jc_limits') || '{}') || {}; } catch (x) { return {}; } };
  const HT_PHONE = /^(\+?509)?\s?[2-5]\d{3}\s?\d{4}$/;
  const val = (f, id) => { const el = f.querySelector('#' + id); return el ? el.value.trim() : ''; };
  function applyForm(kind, f) {
    if (kind === 'deposit') {
      const a = U.parse(val(f, 'dpA')), lim = +userLimits().dep || 0;
      if (a < 100) return 'Depo minimòm : 100 G.';
      if (a > 250000) return 'Depo maksimòm : 250 000 G.';
      if (lim && daily('jc_dep') + a > lim) return `Limit depo ou a se ${W.fmt(lim)} pa jou (deja ${W.fmt(daily('jc_dep'))}).`;
      addDaily('jc_dep', a); W.credit(a); return '';
    }
    if (kind === 'withdraw') {
      const a = U.parse(val(f, 'wdA'));
      if (a < 500) return 'Retrè minimòm : 500 G.';
      if (daily('jc_wd') + a > 100000) return 'Maksimòm 100 000 G pa jou.';
      if (a > W.get()) return 'Solde ensifizan.';
      if (!HT_PHONE.test(val(f, 'wdN')) && !/^[\w-]{6,}$/.test(val(f, 'wdN'))) return 'Nimewo kont oswa telefòn pa valid.';
      if (localStorage.getItem('jc_kyc') !== 'ok') return 'Kont ou dwe verifye (KYC) anvan premye retrè a.';
      W.debit(a); addDaily('jc_wd', a); return '';
    }
    if (kind === 'limits') {
      const d = U.parse(val(f, 'lmD')), p = U.parse(val(f, 'lmP'));
      if (val(f, 'lmD') && d < 100) return 'Limit depo a dwe omwen 100 G.';
      if (val(f, 'lmP') && p < 100) return 'Limit pèt la dwe omwen 100 G.';
      const cur = userLimits(), next = { dep: d || 0, loss: p || 0, time: val(f, 'lmT') };
      // Baisser une limite : immédiat. La monter : effective dans 24 h (règle annoncée).
      if (cur.dep && next.dep > cur.dep) { next.pendingDep = next.dep; next.dep = cur.dep; next.at = Date.now() + 864e5; }
      try { localStorage.setItem('jc_limits', JSON.stringify(next)); } catch (x) {}
      return '';
    }
    if (kind === 'register') {
      if (!HT_PHONE.test(val(f, 'rgT'))) return 'Nimewo telefòn ayisyen pa valid (+509 XXXX XXXX).';
      if (val(f, 'rgP').length < 8) return 'Modpas la dwe gen 8 karaktè minimòm.';
      return '';
    }
    if (kind === 'betcode') {
      const items = window.JC_BETS.loadCode(val(f, 'bcI'));
      if (!items) return 'Betcode sa a pa jwenn.';
      S.load(items); return '';
    }
    return '';
  }

  // Soumissions de démonstration
  document.addEventListener('submit', e => {
    const f = e.target.closest('form[data-demo]'); if (!f) return;
    e.preventDefault();
    const kind = f.dataset.demo;
    const err = applyForm(kind, f);
    if (err) { toast('err', 'Pa valid', err, 5000); return; }
    const btn = f.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> …'; }
    setTimeout(() => {
      if (btn) { btn.disabled = false; btn.innerHTML = btn.dataset.label || 'OK'; }
      closeModal(f.closest('.overlay'));
      const msg = {
        login:    ['Byenveni!',    'Koneksyon demo — konekte bak-end ou an pou otantifikasyon reyèl.'],
        register: ['Kont kreye',   'Enskripsyon demo — pwochen etap : verifikasyon nimewo pa SMS.'],
        deposit:  ['Depo demo',    'Montan an ajoute nan solde demo a. An pwodiksyon : redireksyon vè founisè peman an.'],
        withdraw: ['Retrè mande',  'Demann retrè a nan tretman — jiska 24 è.'],
        profile:  ['Pwofil ajou',  'Chanjman yo anrejistre.'],
        password: ['Modpas chanje','Sèvi ak nouvo modpas la pwochen fwa ou konekte.'],
        limits:   ['Limit anrejistre','Limit yo aplike imedyatman.'],
        betcode:  ['Betcode chaje','Koupon an chaje nan panèl paryaj ou.']
      }[kind] || ['OK', 'Aksyon demo.'];
      toast('ok', msg[0], msg[1]);
    }, 900);
  });

  /* ================= RECHERCHE ================= */
  const searchBox = $('#searchResults');
  function searchAll(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    const out = [];
    D.matches.forEach(m => {
      if ((m.home + ' ' + m.away).toLowerCase().includes(q))
        out.push({ i: 'fa-futbol', t: `${m.home} – ${m.away}`, k: 'Match', go: '#sec-suggested' });
    });
    [].concat(D.bgames, D.slots, D.livecasino, D.popular, D.nouveau).forEach(g => {
      if (g.name.toLowerCase().includes(q)) out.push({ i: 'fa-gamepad', t: g.name, k: 'Jwèt', go: '#sec-popular', play: g.name });
    });
    D.leagues.forEach(l => {
      if (l.name.toLowerCase().includes(q)) out.push({ i: 'fa-trophy', t: l.name, k: 'Konpetisyon', go: '#sec-leagues' });
    });
    return out.slice(0, 8);
  }
  function wireSearch(input) {
    if (!input) return;
    let tmr;
    input.addEventListener('input', () => {
      clearTimeout(tmr);
      tmr = setTimeout(() => {
        const r = searchAll(input.value);
        if (!searchBox) return;
        searchBox.innerHTML = r.length
          ? r.map(x => `<div class="sresult" data-go="${x.go}" ${x.play ? `data-play="${x.play}"` : ''}>
              <i class="fa-solid ${x.i}"></i><span>${x.t}</span><span class="k">${x.k}</span></div>`).join('')
          : (input.value.trim() ? '<div class="slip-panel"><i class="fa-solid fa-magnifying-glass"></i><p>Pa gen rezilta.</p></div>' : '');
      }, 180);
    });
  }
  wireSearch($('#searchInput')); wireSearch($('#searchInputM'));

  /* ================= CARROUSEL HÉROS ================= */
  (function hero() {
    const track = $('#heroTrack'); if (!track) return;
    const slides = $$('.hero-slide', track);
    const dots = $('#heroDots'), cnt = $('#heroCount');
    let i = 0, timer;
    dots.innerHTML = slides.map((_, k) => `<button aria-label="Slide ${k + 1}"></button>`).join('');
    const dotEls = $$('button', dots);
    function go(k) {
      i = (k + slides.length) % slides.length;
      track.style.transform = `translateX(-${i * 100}%)`;
      slides.forEach((s, n) => s.classList.toggle('is-on', n === i));
      dotEls.forEach((d, n) => d.classList.toggle('is-on', n === i));
      if (cnt) cnt.textContent = `${i + 1} / ${slides.length}`;
    }
    dotEls.forEach((d, k) => d.addEventListener('click', () => { go(k); restart(); }));
    $('#heroPrev')?.addEventListener('click', () => { go(i - 1); restart(); });
    $('#heroNext')?.addEventListener('click', () => { go(i + 1); restart(); });
    function restart() {
      clearInterval(timer);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => go(i + 1), 7000);
    }
    let x0 = null, y0 = null;
    track.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    track.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) { go(i + (dx < 0 ? 1 : -1)); restart(); }
      x0 = null;
    }, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(timer) : restart());
    go(0); restart();
  })();

  /* ================= JACKPOTS ================= */
  function renderJackpots() {
    const w = $('#jackpots'); if (!w) return;
    w.innerHTML = D.jackpots.map((j, k) => `
      <div class="jp media grain wm-tile">
        ${IMG.img(IMG.ID.jackpot[k], 700, 300, '')}
        <span class="wm-mark">JC</span>
        <h3><i class="fa-solid ${j.icon}"></i> ${j.title}</h3>
        <div class="jp-mega">
          <i class="fa-solid fa-trophy ic"></i>
          <div><small>MEGA</small><b class="mono" data-jp="${k}-mega">G ${fmt(j.mega)}</b></div>
        </div>
        <div class="jp-sub">
          <div><i class="fa-solid fa-medal"></i><div><small>MAJOR</small><b class="mono" data-jp="${k}-major">G ${fmt(j.major)}</b></div></div>
          <div><i class="fa-solid fa-award"></i><div><small>MINOR</small><b class="mono" data-jp="${k}-minor">G ${fmt(j.minor)}</b></div></div>
        </div>
      </div>`).join('');
  }
  // Montants d'illustration (mode démo) : en production, lus depuis le serveur.
  setInterval(() => {
    const w = $('#jackpots'); if (!w || document.hidden) return;
    D.jackpots.forEach((j, k) => {
      j.mega += window.JC_RNG.int(900) + 120;
      j.major += window.JC_RNG.int(240) + 30;
      j.minor += window.JC_RNG.int(40) + 4;
      ['mega', 'major', 'minor'].forEach(t => {
        const el = w.querySelector(`[data-jp="${k}-${t}"]`);
        if (el) el.textContent = 'G ' + fmt(j[t]);
      });
    });
  }, 2800);

  /* ================= MULTIPLES DU JOUR ================= */
  function renderMultis() {
    const w = $('#multis'); if (!w) return;
    w.innerHTML = D.multis.map((m, k) => {
      const tot = m.legs.reduce((p, l) => p * l.o, 1);
      return `<div class="card multi">
        <div class="multi-head">
          <i class="fa-solid fa-layer-group text-gold"></i>
          <h3>${m.title}</h3><span class="badge badge-gold">${m.bonus}</span>
        </div>
        <div class="multi-legs">
          ${m.legs.map(l => `<div class="leg">
            <div><div class="leg-match"><i class="fa-solid fa-futbol"></i>${l.m}</div>
              <div class="leg-pick">${l.p}</div></div>
            <div class="leg-right"><div class="leg-time">${l.t}</div>
              <div class="leg-odd">${l.o.toFixed(2)}</div></div>
          </div>`).join('')}
        </div>
        <div class="multi-foot">
          <div class="multi-tot"><span>${m.legs.length} evènman</span><b class="mono">${tot.toFixed(2)}</b></div>
          <div class="stake-row">
            <input class="stake-input" type="text" inputmode="decimal" placeholder="${T.t('slip.stake')}"
                   data-mstake="${k}" aria-label="Mize miltip ${k + 1}">
            <button class="btn btn-ghost" data-mmax="${k}">MAX</button>
          </div>
          <div class="win-row"><span>${T.t('slip.win')}</span><b class="mono" data-mwin="${k}">0 G</b></div>
          <div class="multi-btns">
            <button class="btn btn-primary btn-sm" data-mcode="${k}"><i class="fa-solid fa-barcode"></i> Betcode</button>
            <button class="btn btn-gold btn-sm" data-mplay="${k}"><i class="fa-solid fa-bolt"></i> ${T.t('cta.betnow')}</button>
          </div>
        </div>
      </div>`;
    }).join('');
  }
  function updMulti(k, w) {
    const inp = w.querySelector(`[data-mstake="${k}"]`);
    const tot = D.multis[k].legs.reduce((p, l) => p * l.o, 1);
    const v = window.JC_UTIL.parse(inp.value);
    w.querySelector(`[data-mwin="${k}"]`).textContent =
      new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(Math.min(v * tot, window.JC_LIMITS.MAX_WIN)) + ' G';
  }
  document.addEventListener('input', e => {
    if (e.target.dataset && e.target.dataset.mstake !== undefined) updMulti(e.target.dataset.mstake, $('#multis'));
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-mmax],[data-mcode],[data-mplay]'); if (!b) return;
    const w = $('#multis');
    if (b.dataset.mmax !== undefined) { w.querySelector(`[data-mstake="${b.dataset.mmax}"]`).value = String(Math.floor(Math.min(window.JC_WALLET.get(), window.JC_LIMITS.SPORT_MAX))); updMulti(b.dataset.mmax, w); }
    if (b.dataset.mcode !== undefined) {
      const mm = D.multis[b.dataset.mcode];
      const code = window.JC_BETS.saveCode(mm.legs.map((l, n) => ({
        key: 'multi' + b.dataset.mcode + '-' + n, matchId: 'mm' + b.dataset.mcode + n,
        league: mm.title, match: l.m, pick: l.p, market: 'Miltip jounen an', odd: l.o, time: l.t })));
      navigator.clipboard?.writeText(code).catch(() => {});
      toast('ok', 'Betcode jenere', `Kòd : ${code} — kopye. Antre l nan « Jwenn Betcode » pou chaje koupon an.`);
    }
    if (b.dataset.mplay !== undefined) {
      const m = D.multis[b.dataset.mplay];
      S.clear();
      m.legs.forEach((l, n) => S.toggle({
        key: 'multi' + b.dataset.mplay + '-' + n, matchId: 'mm' + b.dataset.mplay + n,
        league: m.title, match: l.m, pick: l.p, market: 'Miltip jounen an', odd: l.o, time: l.t
      }));
      S.setMode('multi');
      const ms = $('#multis') && $('#multis').querySelector(`[data-mstake="${b.dataset.mplay}"]`);
      if (ms && ms.value.trim()) S.setStake(ms.value.trim());
      toast('ok', 'Koupon ranpli', `${m.legs.length} seleksyon ajoute nan koupon ou.`);
      openSheetIfMobile();
    }
  });

  /* ================= CARTES DE MATCH ================= */
  const LBL = ['1', 'X', '2'];
  function matchCard(m) {
    const lg = D.leagues.find(l => l.id === m.lg) || { name: '—', country: '' };
    return `<article class="mcard">
      <div class="mcard-top">
        <span class="lg"><i class="fa-solid ${lg.icon} text-elec"></i> ${lg.country} • ${lg.name}</span>
        <span class="tm">${m.live ? '<span class="badge badge-live">LIVE</span>' : m.t}</span>
      </div>
      <div class="mcard-body">
        <div class="team"><span class="sh">${m.home.slice(0, 2).toUpperCase()}</span>${m.home}
          ${m.sc ? `<span class="sc">${m.sc[0]}</span>` : ''}</div>
        <div class="team"><span class="sh">${m.away.slice(0, 2).toUpperCase()}</span>${m.away}
          ${m.sc ? `<span class="sc">${m.sc[1]}</span>` : ''}</div>
      </div>
      <div class="odds">
        ${m.o.map((o, i) => `<button class="odd ${m.tr[i] || ''} ${S.has(m.id + '-' + i) ? 'is-sel' : ''}"
            data-odd data-key="${m.id}-${i}" data-match="${m.id}"
            data-league="${lg.country} • ${lg.name}" data-title="${m.home} – ${m.away}"
            data-pick="${LBL[i]}" data-market="Rezilta match" data-time="${m.t}" data-value="${o}"
            aria-label="${m.home} contre ${m.away} — ${LBL[i]} à ${o.toFixed(2)}">
          <small>${LBL[i]}</small><b class="mono">${o.toFixed(2)}</b></button>`).join('')}
      </div>
    </article>`;
  }
  function renderMatches() {
    const a = $('#sec-suggested'), b = $('#sec-live');
    if (a) a.innerHTML = D.matches.filter(m => !m.live).map(matchCard).join('');
    if (b) b.innerHTML = D.matches.filter(m => m.live).concat(D.matches.filter(m => !m.live).slice(0, 4)).map(matchCard).join('');
  }

  /* ================= LIGUES ================= */
  function renderLeagues() {
    const w = $('#sec-leagues'); if (!w) return;
    w.innerHTML = D.leagues.map((l, i) => `<a class="league media" href="#sec-suggested" data-go="#sec-suggested">
      ${IMG.img(IMG.ID.leagues[i % IMG.ID.leagues.length], 260, 150, l.name)}
      <i class="fa-solid ${l.icon}"></i><span>${l.name}</span></a>`).join('');
  }

  /* ================= BETTING GAMES ================= */
  function renderBGames() {
    const w = $('#bgames'); if (!w) return;
    w.innerHTML = D.bgames.slice(0, 4).map(g => `
      <article class="bgame media grain wm-tile" style="--g:${g.g}">
        ${IMG.img(IMG.ID.bgames[g.id], 620, 340, g.name)}
        <span class="wm-mark">JC</span>
        <div>
          <div class="bgame-top"><i class="fa-solid ${g.icon}"></i>
            <div><h3>${g.name}</h3><p>${g.desc}</p></div></div>
          <div class="bgame-stat">
            <div class="bgame-mult" data-mult="${g.id}">${g.mult}<small>${/^x/.test(g.mult) ? '' : '×'}</small></div>
            <div class="bgame-live"><b>${fmt(g.players)}</b>jwè (demo)</div>
          </div>
        </div>
        <button class="btn btn-gold btn-block" data-play="${g.name}" data-gameid="${g.id}">
          <i class="fa-solid fa-play"></i> ${T.t('cta.playnow')}</button>
      </article>`).join('');
  }
  setInterval(() => {
    const w = $('#bgames'); if (!w || document.hidden) return;
    D.bgames.slice(0, 4).forEach(g => {
      const el = w.querySelector(`[data-mult="${g.id}"]`);
      if (!el || /^x/.test(g.mult)) return;
      el.innerHTML = (1 + Math.random() * 9).toFixed(2) + '<small>×</small>';
    });
  }, 2400);

  /* ================= GRILLES DE JEUX ================= */
  function gameTile(g, i) {
    return `<a class="game media" style="--g:${g.g}" href="#" data-play="${g.name}" data-gameid="${g.id}"
       aria-label="${g.name} — ${g.prov}">
      ${IMG.img(IMG.tile(i + g.id.length), 320, 240, g.name)}
      <span class="game-prov">${g.prov}</span>
      ${g.tag ? `<span class="game-tag badge ${g.tag === 'HOT' ? 'badge-coral' : 'badge-elec'}">${g.tag}</span>` : ''}
      <i class="fa-solid ${g.icon} game-ic"></i>
      <span class="game-name">${g.name}</span>
      ${WM}
      <span class="game-play"><span><i class="fa-solid fa-play"></i></span></span>
    </a>`;
  }
  function renderGames() {
    const map = { '#sec-slots': D.slots, '#sec-livecasino': D.livecasino, '#sec-popular': D.popular, '#sec-new': D.nouveau };
    Object.entries(map).forEach(([sel, list]) => {
      const w = $(sel); if (w) w.innerHTML = list.map(gameTile).join('');
    });
  }

  /* ================= CATÉGORIES (images) ================= */
  function renderCats() {
    const w = $('#cats'); if (!w) return;
    const items = [
      { k: 'live',       img: 'live',       ic: 'fa-tower-broadcast', go: '#sec-live',       live: true },
      { k: 'sports',     img: 'sports',     ic: 'fa-futbol',          go: '#sec-suggested' },
      { k: 'casino',     img: 'casino',     ic: 'fa-dice',            go: '#sec-slots' },
      { k: 'livecasino', img: 'livecasino', ic: 'fa-video',           go: '#sec-livecasino' },
      { k: 'games',      img: 'games',      ic: 'fa-gamepad',         go: '#betting-games' },
      { k: 'virtual',    img: 'virtual',    ic: 'fa-robot',           go: '#sec-leagues' }
    ];
    w.innerHTML = items.map(c => `<a class="cat media ${c.live ? 'c-live' : ''}" href="${c.go}" data-go="${c.go}">
      ${IMG.img(IMG.ID.cats[c.img], 340, 170, '')}
      <b data-i18n="cat.${c.k}">${T.t('cat.' + c.k)}</b>${c.live ? '<span class="lv">LIVE</span>' : ''}
      <i class="fa-solid ${c.ic}"></i></a>`).join('');
  }

  /* ================= BANDEAU GAGNANTS ================= */
  function renderTicker() {
    const t = $('#ticker'); if (!t) return;
    const line = D.winners.map(w => `<span><i class="fa-solid fa-trophy text-gold"></i> <b>${w.u}</b> genyen <b>${w.a}</b> sou ${w.g}</span>`).join('');
    t.innerHTML = `<span class="demo-tag">Egzanp demo</span><div class="ticker-track">${line}${line}</div>`;
  }

  /* ================= COUPON ================= */
  const slipRoot = $('#slip'), slipCol = $('#slipCol');
  function paintSlip() {
    if (slipRoot) S.render(slipRoot);
    const n = S.count();
    $$('[data-slipcount]').forEach(el => { el.textContent = n; el.style.display = n ? '' : 'none'; });
    $$('[data-odd]').forEach(b => b.classList.toggle('is-sel', S.has(b.dataset.key)));
  }
  if (slipRoot) {
    S.bind(slipRoot, {
      toast,
      closeSheet: () => closeSheet(),
      place() {
        const r = S.place(currentOdd);
        if (!r.ok) { toast('err', r.title, r.msg, 5000); return; }
        const b = r.bet;
        toast('ok', 'Paryaj anrejistre',
          `${b.id} · ${b.items.length} seleksyon · mize ${S.fmt(b.stake)} G · gany potansyèl ${S.fmt(b.win)} G`
          + (r.repriced ? ' · kòt mete ajou' : ''), 6000);
        closeSheet();
      }
    });
    S.onChange(paintSlip);
  }

  /** Cote actuellement affichée pour une sélection (null si hors écran). */
  function currentOdd(key) {
    const el = document.querySelector(`[data-odd][data-key="${CSS.escape(key)}"]`);
    return el ? parseFloat(el.dataset.value) : null;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-odd]'); if (!b) return;
    e.preventDefault();
    const sel = {
      key: b.dataset.key, matchId: b.dataset.match, league: b.dataset.league,
      match: b.dataset.title, pick: b.dataset.pick, market: b.dataset.market,
      odd: parseFloat(b.dataset.value), time: b.dataset.time
    };
    if (S.state.quickBet && !S.has(sel.key)) {
      const r = S.quick(sel, currentOdd);
      if (r.ok) toast('ok', 'QuickBet', `${r.bet.id} · ${sel.match} (${sel.pick}) · mize ${S.fmt(r.bet.stake)} G`);
      else toast('err', r.title, r.msg);
      return;
    }
    if (S.toggle(sel)) openSheetIfMobile();
  });

  function openSheetIfMobile() { if (window.innerWidth <= 1180) openSheet(); }
  function openSheet() {
    if (!slipCol) return;
    slipCol.classList.add('mobile-open'); slipCol.style.display = 'block';
    scrim.classList.add('is-open'); document.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    if (!slipCol) return;
    slipCol.classList.remove('mobile-open');
    if (window.innerWidth <= 1180) slipCol.style.display = '';
    scrim.classList.remove('is-open'); document.body.style.overflow = '';
  }
  $('#slipFab')?.addEventListener('click', () => {
    if (!slipCol) { location.href = 'sports.html'; return; }   // pages sans coupon (multi-pages)
    slipCol.classList.contains('mobile-open') ? closeSheet() : openSheet();
  });

  /* ================= ACCORDÉONS ================= */
  document.addEventListener('click', e => {
    const h = e.target.closest('[data-acc]'); if (!h) return;
    h.classList.toggle('is-open');
    h.setAttribute('aria-expanded', h.classList.contains('is-open'));
    const p = h.nextElementSibling;
    if (p && p.classList.contains('side-sub')) p.classList.toggle('is-open');
  });

  /* ================= DÉFILEURS ================= */
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-scroll]'); if (!btn) return;
    const box = $('#' + btn.dataset.scroll);
    if (box) box.scrollBy({ left: (btn.dataset.dir === 'next' ? 1 : -1) * box.clientWidth * .8, behavior: 'smooth' });
  });

  /* ================= LANCEMENT DE JEU ================= */
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-play]'); if (!g) return;
    e.preventDefault();
    const name = g.dataset.play;
    const id = g.dataset.gameid || '';
    const meta = D.bgames.find(x => x.id === id);
    $('#gameTitle').textContent = name;
    $('#gameDesc').textContent = meta ? meta.desc : 'Jwèt la pral louvri nan mòd demo. Konekte agregatè jwèt ou an pou mòd lajan reyèl.';
    const stage = $('#gameStage');
    stage.style.setProperty('--g', meta ? meta.g : 'linear-gradient(145deg,#1D4ED8,#0A1F44)');
    stage.innerHTML = `${IMG.img(meta ? IMG.ID.bgames[id] : IMG.tile(name.length), 760, 420, name, '', true)}
      <span class="wm-mark">JwètCash</span>
      <div class="gstage-in"><i class="fa-solid ${meta ? meta.icon : 'fa-gamepad'}"></i>
        <b>${name}</b><span>Mòd demo · RNG kriptografik</span></div>`;
    openModal('mGame');
  });

  /* ================= NAVIGATION INTERNE + SCROLL-SPY ================= */
  function goTo(hash) {
    const el = document.querySelector(hash); if (!el) return false;
    const off = (window.innerWidth > 880 ? 58 : 8);
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' });
    return true;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-go]');
    if (a) {
      const h = a.dataset.go;
      if (h && h.startsWith('#') && goTo(h)) {
        e.preventDefault();
        if (drawer?.classList.contains('is-open')) openDrawer(false);
        const sp = e.target.closest('.sresult');
        if (sp && sp.dataset.play) setTimeout(() => toast('info', sp.dataset.play, 'Jwèt jwenn nan katalòg la.'), 350);
      }
      return;
    }
    const link = e.target.closest('a[href^="#"]:not([data-open]):not([href="#"])');
    if (link) { if (goTo(link.getAttribute('href'))) { e.preventDefault(); if (drawer?.classList.contains('is-open')) openDrawer(false); } }
  });

  const spyMap = [
    ['#betting-games', 'games'], ['#sec-suggested', 'sports'], ['#sec-live', 'live'],
    ['#sec-slots', 'casino'], ['#sec-livecasino', 'livecasino']
  ];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const hit = spyMap.find(m => en.target.id === m[0].slice(1));
        if (!hit) return;
        $$('[data-navkey]').forEach(n => n.classList.toggle('is-current', n.dataset.navkey === hit[1]));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spyMap.forEach(m => { const el = document.querySelector(m[0]); if (el) io.observe(el); });
  }

  /* ================= RETOUR EN HAUT ================= */
  const top = $('#toTop');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { top?.classList.toggle('show', window.scrollY > 600); ticking = false; });
  }, { passive: true });
  top?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ================= CONSENTEMENT ================= */
  const consent = $('#consent');
  try { if (!localStorage.getItem('jc_consent')) consent?.classList.add('show'); } catch (e) {}
  $$('[data-consent]').forEach(b => b.addEventListener('click', () => {
    try { localStorage.setItem('jc_consent', b.dataset.consent); } catch (e) {}
    consent?.classList.remove('show');
  }));

  // Les pages sportsbook redessinent leur contenu : on resynchronise le coupon
  document.addEventListener('jc:sbrender', paintSlip);

  /* ================= RENDU ================= */
  function renderAll() {
    renderCats(); renderJackpots(); renderMultis(); renderMatches(); renderLeagues();
    renderBGames(); renderGames(); renderTicker(); paintSlip();
    T.apply();
  }
  T.apply(); paintLang(); renderAll();
})();
