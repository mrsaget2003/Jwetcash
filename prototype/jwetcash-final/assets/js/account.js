/* ==========================================================================
   JwètCash — Panneau compte, rail de raccourcis, promotions
   ========================================================================== */
(function () {
  'use strict';
  const D = window.JC_DATA, IMG = window.JC_IMG, T = window.JC_I18N;
  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const money = n => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' G';
  const toast = (...a) => window.jcToast && window.jcToast(...a);

  /* ================= RAIL ================= */
  const rail = $('#rail'), railBtn = $('#railBtn');
  function setRail(v) {
    rail?.classList.toggle('is-open', v);
    railBtn?.setAttribute('aria-expanded', v);
  }
  railBtn?.addEventListener('click', e => {
    e.stopPropagation();
    setRail(!rail.classList.contains('is-open'));
  });
  document.addEventListener('click', e => {
    if (rail?.classList.contains('is-open') && !e.target.closest('#rail') && !e.target.closest('#railBtn')) setRail(false);
  });

  /* ================= PANNEAU COMPTE ================= */
  const acct = $('#acct'), body = $('#acctBody'), title = $('#acctTitle');
  const scrim = $('#scrim');
  let lastFocus = null;

  function openAcct(section) {
    if (!acct) return;
    lastFocus = document.activeElement;
    acct.classList.add('is-open');
    acct.setAttribute('aria-hidden', 'false');
    scrim?.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    show(section || 'profile');
    setRail(false);
  }
  function closeAcct() {
    if (!acct) return;
    acct.classList.remove('is-open', 'show-side');
    acct.setAttribute('aria-hidden', 'true');
    scrim?.classList.remove('is-open');
    document.body.style.overflow = '';
    lastFocus?.focus?.();
  }
  window.jcOpenAccount = openAcct;

  $('#acctBtn')?.addEventListener('click', () => openAcct('profile'));
  $('#acctBtnM')?.addEventListener('click', e => { e.preventDefault(); openAcct('profile'); });
  $('#acctClose')?.addEventListener('click', closeAcct);
  $('#acctBack')?.addEventListener('click', () => acct.classList.add('show-side'));
  scrim?.addEventListener('click', () => { if (acct?.classList.contains('is-open')) closeAcct(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && acct?.classList.contains('is-open')) closeAcct();
  });

  // Tous les déclencheurs data-acct (rail, menu latéral, liens)
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-acct]'); if (!b) return;
    e.preventDefault();
    if (!acct.classList.contains('is-open')) openAcct(b.dataset.acct);
    else show(b.dataset.acct);
  });

  const TITLES = {
    profile:'Pwofil mwen', wallet:'Paramèt balans', withdraw:'Fè yon retrè', bonus:'Bonis yo',
    bets:'Istorik paryaj', history:'Istorik paryaj', msg:'Mesaj', notif:'Notifikasyon',
    fav:'Ekip favori', loyalty:'Pwen fidelite', responsible:'Jwe responsab', settings:'Paramèt',
    logout:'Dekonekte'
  };

  function show(k) {
    if (!body) return;
    acct.classList.remove('show-side');
    title.textContent = TITLES[k] || 'Kont mwen';
    $$('.acct-nav>button').forEach(b => b.classList.toggle('is-on', b.dataset.acct === k));
    body.innerHTML = (VIEW[k] || VIEW.profile)();
    body.scrollTop = 0;
    T.apply(body);
  }

  const VIEW = {
    profile: () => `
      <p class="note av-sec"><i class="fa-solid fa-circle-info text-elec"></i>
        <span>Elijib pou bonis : <b class="text-gold">Wi</b></span></p>
      <form data-demo="profile">
        <div class="field-2">
          <div class="field"><label for="pfF">Prenon *</label>
            <input class="inp" id="pfF" autocomplete="given-name" placeholder="Prenon ou" required></div>
          <div class="field"><label for="pfL">Non fanmi *</label>
            <input class="inp" id="pfL" autocomplete="family-name" placeholder="Non fanmi ou" required></div>
        </div>
        <div class="field-2">
          <div class="field"><label for="pfU">Non itilizatè</label>
            <input class="inp" id="pfU" autocomplete="username" placeholder="Non itilizatè"></div>
          <div class="field"><label for="pfE">E-mail *</label>
            <input class="inp" id="pfE" type="email" autocomplete="email" placeholder="imel@egzanp.ht" required></div>
        </div>
        <div class="field-2">
          <div class="field"><label for="pfD">Dat ou fèt *</label>
            <input class="inp" id="pfD" type="date" required></div>
          <div class="field"><label for="pfS">Sèks *</label>
            <select class="inp" id="pfS"><option value="">Chwazi sèks</option>
              <option>Fi</option><option>Gason</option><option>Pa presize</option></select></div>
        </div>
        <div class="field-2">
          <div class="field"><label for="pfC">Peyi *</label>
            <select class="inp" id="pfC"><option selected>Ayiti</option><option>Repiblik Dominikèn</option>
              <option>Etazini</option><option>Kanada</option><option>Frans</option></select></div>
          <div class="field"><label for="pfT">Vil *</label>
            <input class="inp" id="pfT" autocomplete="address-level2" placeholder="Pòtoprens"></div>
        </div>
        <div class="field"><label for="pfA">Adrès</label>
          <input class="inp" id="pfA" autocomplete="street-address" placeholder="Ri ak nimewo"></div>
        <div class="field"><label for="pfP">Nimewo mobil *</label>
          <input class="inp" id="pfP" type="tel" inputmode="tel" autocomplete="tel" placeholder="+509 0000 0000" required></div>
        <div class="form-actions">
          <button class="btn btn-gold" type="submit" data-label="Anrejistre chanjman yo">Anrejistre chanjman yo</button>
          <button class="btn btn-ghost" type="button" data-acct="settings">Chanje modpas</button>
        </div>
        <p class="hint rg-note"><i class="fa-solid fa-lock"></i> Chanjman yo bezwen apwobasyon anvan yo aktive.</p>
      </form>`,

    wallet: () => `
      <div class="chips-row">
        <button class="chip is-on" data-choice="wtab">Depo</button>
        <button class="chip" data-choice="wtab" data-acct="withdraw">Retrè</button>
        <button class="chip" data-choice="wtab" data-acct="bets">Tranzaksyon</button>
      </div>
      <section class="card card-pad av-sec">
        <h4 class="av-h">Metòd ki disponib</h4>
        <div class="pick-grid">
          <button class="chip is-on" data-choice="pm"><i class="fa-solid fa-mobile-screen"></i> MonCash</button>
          <button class="chip" data-choice="pm"><i class="fa-solid fa-mobile-screen-button"></i> NatCash</button>
          <button class="chip" data-choice="pm"><i class="fa-brands fa-cc-visa"></i> Kat bankè</button>
          <button class="chip" data-choice="pm"><i class="fa-brands fa-bitcoin"></i> Kripto</button>
        </div>
      </section>
      <button class="btn btn-gold btn-block btn-lg" data-open="mDeposit">
        <i class="fa-solid fa-arrow-down"></i> Kontinye depo a</button>`,

    withdraw: () => `
      <form data-demo="withdraw">
        <div class="field"><label for="wdA">Montan pou retire (G)</label>
          <div class="field-ic"><i class="fa-solid fa-coins"></i>
            <input class="inp has-ic" id="wdA" inputmode="decimal" placeholder="1000" required></div>
          <p class="hint">Retrè minimòm 500 G · maksimòm 100 000 G pa jou · trete nan 24 è.</p></div>
        <div class="field"><label for="wdM">Metòd</label>
          <select class="inp" id="wdM"><option>MonCash</option><option>NatCash</option>
            <option>Transfè bank</option><option>Kripto (USDT)</option></select></div>
        <div class="field"><label for="wdN">Nimewo kont / telefòn</label>
          <input class="inp" id="wdN" inputmode="tel" placeholder="+509 0000 0000" required></div>
        <p class="note note-warn av-sec"><i class="fa-solid fa-triangle-exclamation"></i>
          <span>Kont ou dwe verifye anvan premye retrè a.</span></p>
        <button class="btn btn-gold btn-block btn-lg" type="submit" data-label="Mande retrè a">Mande retrè a</button>
      </form>`,

    bonus: () => `
      <div class="promo-grid promo-modal">${D.promos.slice(0, 4).map(promoCard).join('')}</div>
      <p class="hint rg-note"><i class="fa-solid fa-circle-info"></i>
        Chak bonis gen pwòp kondisyon woulman li. Li tèm yo anvan ou reklame.</p>`,

    bets: () => betsView(),
    history: () => betsView(),

    msg: () => `<div class="stack">${D.messages.map(m => `
      <article class="card msg-card">
        <div class="hd"><i class="fa-regular fa-envelope text-elec"></i><b>${m.t}</b><time>${m.d}</time></div>
        <p>${m.p}</p>
      </article>`).join('')}</div>`,

    notif: () => `<div class="stack">
      <article class="card msg-card"><div class="hd"><i class="fa-solid fa-gift text-gold"></i>
        <b>Bonis byenveni 100%</b><time>2 min</time></div>
        <p>Fè premye depo w epi double li otomatikman.</p></article>
      <article class="card msg-card"><div class="hd"><i class="fa-solid fa-futbol text-elec"></i>
        <b>Match ou a kòmanse</b><time>18 min</time></div>
        <p>Bodø/Glimt – LASK Linz ap jwe kounye a.</p></article>
      <article class="card msg-card"><div class="hd"><i class="fa-solid fa-trophy text-gold"></i>
        <b>Jackpot Mega monte</b><time>1 è</time></div>
        <p>Li depase 177 milyon goud.</p></article>
    </div>`,

    fav: () => `
      <div class="empty">
        <i class="fa-regular fa-star"></i>
        <p>Ou poko gen ekip favori.<br>Klike sou zetwal la bò kote yon match pou swiv ekip ou yo.</p>
        <a class="btn btn-gold" href="sports.html">Wè match yo</a>
      </div>`,

    loyalty: () => `
      <section class="hero-card media grain wm-tile mesh-gold av-sec">
        <span class="badge badge-gold">BWONZ</span>
        <h4>420 pwen fidelite</h4>
        <p class="hint">580 pwen ankò pou rive nivo <b class="text-gold">Ajan</b>.</p>
        <div class="tier-bar"><i style="width:42%"></i></div>
      </section>
      <h4 class="av-h">Nivo yo</h4>
      <div class="tier-list">
        <div class="tier-row"><i class="fa-solid fa-medal i-bronze"></i>
          <div><b>Bwonz</b><p class="hint">0–999 pwen · kach-bak 2%</p></div>
          <span class="badge badge-gold">AKTYÈL</span></div>
        <div class="tier-row"><i class="fa-solid fa-medal i-silver"></i>
          <div><b>Ajan</b><p class="hint">1 000–4 999 pwen · kach-bak 5% · retrè pi rapid</p></div></div>
        <div class="tier-row"><i class="fa-solid fa-medal i-gold"></i>
          <div><b>Lò</b><p class="hint">5 000+ pwen · kach-bak 10% · manadjè dedye</p></div></div>
      </div>`,

    responsible: () => `
      <p class="hint av-sec">Jwèt la dwe rete yon amizman. Mete limit ou kounye a — yo aplike imedyatman
        epi yo pran 24 è pou yo ka monte.</p>
      <form data-demo="limits">
        <div class="field"><label for="lmD">Limit depo pa jou (G)</label>
          <input class="inp" id="lmD" inputmode="decimal" placeholder="5000"></div>
        <div class="field"><label for="lmP">Limit pèt pa semèn (G)</label>
          <input class="inp" id="lmP" inputmode="decimal" placeholder="10000"></div>
        <div class="field"><label for="lmT">Limit tan sesyon</label>
          <select class="inp" id="lmT"><option>Pa gen limit</option><option>30 minit</option>
            <option>1 è</option><option>2 è</option><option>4 è</option></select></div>
        <div class="toggle-row"><i class="fa-solid fa-clock lead"></i><span>Rapèl chak è pandan sesyon an</span>
          <button type="button" class="switch is-on" data-toggle role="switch" aria-checked="true" aria-label="Rapèl"></button></div>
        <button class="btn btn-gold btn-block" type="submit" data-label="Anrejistre limit yo">Anrejistre limit yo</button>
      </form>
      <div class="divider">Pran yon poz</div>
      <div class="stack-sm">
        <button class="btn btn-ghost btn-block" data-timeout="24 è">Time-out 24 è</button>
        <button class="btn btn-ghost btn-block" data-timeout="7 jou">Time-out 7 jou</button>
        <button class="btn btn-ghost btn-block" data-timeout="30 jou">Time-out 30 jou</button>
        <button class="btn btn-coral btn-block" data-timeout="otoèksklizyon">Oto-èksklizyon</button>
      </div>
      <p class="hint rg-note"><i class="fa-solid fa-heart"></i>
        Si jwèt la sispann yon amizman pou ou, pale ak yon moun ou fè konfyans oswa kontakte sipò nou an — nou la 24/7.</p>`,

    settings: () => `
      <section class="av-sec">
        <h4 class="av-h">Sekirite</h4>
        <form data-demo="password">
          <div class="field"><label for="stO">Ansyen modpas</label>
            <div class="field-ic"><i class="fa-solid fa-lock"></i>
              <input class="inp has-ic" id="stO" type="password" autocomplete="current-password" required>
              <i class="eye fa-solid fa-eye" role="button" tabindex="0" aria-label="Montre modpas la"></i></div></div>
          <div class="field"><label for="stN">Nouvo modpas</label>
            <div class="field-ic"><i class="fa-solid fa-lock"></i>
              <input class="inp has-ic" id="stN" type="password" autocomplete="new-password" minlength="8" required>
              <i class="eye fa-solid fa-eye" role="button" tabindex="0" aria-label="Montre modpas la"></i></div></div>
          <button class="btn btn-gold" type="submit" data-label="Chanje modpas la">Chanje modpas la</button>
        </form>
      </section>
      <section class="av-sec">
        <h4 class="av-h">Preferans</h4>
        <div class="toggle-row"><i class="fa-solid fa-envelope lead"></i><span>Resevwa òf pa imèl</span>
          <button class="switch is-on" data-toggle role="switch" aria-checked="true" aria-label="Imèl"></button></div>
        <div class="toggle-row"><i class="fa-solid fa-comment-sms lead"></i><span>Resevwa òf pa SMS</span>
          <button class="switch is-on" data-toggle role="switch" aria-checked="true" aria-label="SMS"></button></div>
        <div class="toggle-row"><i class="fa-solid fa-bolt lead"></i><span>QuickBet pa defo</span>
          <button class="switch" data-toggle role="switch" aria-checked="false" aria-label="QuickBet"></button></div>
        <div class="toggle-row"><i class="fa-solid fa-arrows-rotate lead"></i><span>Aksepte chanjman kòt otomatikman</span>
          <button class="switch is-on" data-toggle role="switch" aria-checked="true" aria-label="Kòt"></button></div>
      </section>
      <section>
        <h4 class="av-h">Lang</h4>
        <div class="chips-row">
          <button class="chip" data-lang="ht">Kreyòl</button><button class="chip" data-lang="fr">Français</button>
          <button class="chip" data-lang="en">English</button><button class="chip" data-lang="es">Español</button>
        </div>
      </section>`,

    logout: () => `
      <div class="empty">
        <i class="fa-solid fa-right-from-bracket"></i>
        <p>Ou vle dekonekte sou aparèy sa a?</p>
        <div class="form-actions center">
          <button class="btn btn-ghost" data-acct="profile">Anile</button>
          <button class="btn btn-coral" id="doLogout">Dekonekte</button>
        </div>
      </div>`
  };

  function betsView() {
    const ST = { win: ['st-win', 'Genyen'], lose: ['st-lose', 'Pèdi'], open: ['st-open', 'Ouvè'] };
    return `
      <div class="chips-row">
        <button class="chip is-on" data-choice="btab" data-bets="all">Tout</button>
        <button class="chip" data-choice="btab" data-bets="open">Ouvè</button>
        <button class="chip" data-choice="btab" data-bets="win">Genyen</button>
        <button class="chip" data-choice="btab" data-bets="lose">Pèdi</button>
      </div>
      <table class="tbl"><thead><tr>
        <th>Paryaj</th><th>Dat</th><th class="t-right">Mize</th><th class="t-right">Rezilta</th>
      </tr></thead><tbody id="betsBody">
        ${D.bets.map(b => `<tr data-st="${b.s}">
          <td><b>${b.t}</b><div class="hint mono">${b.id}</div></td>
          <td class="text-3">${b.d}</td>
          <td class="t-right mono">${money(b.stake)}</td>
          <td class="t-right"><span class="st ${ST[b.s][0]}">${ST[b.s][1]}</span>
            <div class="mono hint">${b.ret ? '+' + money(b.ret) : '—'}</div></td>
        </tr>`).join('')}
      </tbody></table>`;
  }

  // Filtre de l'historique
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-bets]'); if (!b) return;
    const f = b.dataset.bets;
    $$('#betsBody tr').forEach(r => r.style.display = (f === 'all' || r.dataset.st === f) ? '' : 'none');
  });
  // Time-out
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-timeout]'); if (!b) return;
    toast('ok', 'Time-out', `Demann pou ${b.dataset.timeout} voye. Sipò a ap konfime l.`);
  });
  document.addEventListener('click', e => {
    if (e.target.closest('#doLogout')) { closeAcct(); toast('info', 'Dekonekte', 'Ou dekonekte sou aparèy sa a.'); }
  });

  /* ================= PROMOTIONS ================= */
  function promoCard(p) {
    return `<article class="promo media grain wm-tile">
      ${IMG.img(IMG.tile(p.img), 480, 300, p.title)}
      <span class="wm-sig"><i class="fa-solid fa-bolt"></i>JwètCash</span>
      <div><span class="badge badge-gold">${p.badge}</span>
        <h4>${p.title}</h4><p>${p.desc}</p>
        <button class="btn btn-gold btn-sm" data-open="mDeposit">${p.cta}</button></div>
    </article>`;
  }
  // Les promotions ont désormais leur page dédiée (promotions.html) ;
  // promoCard reste utilisé par la vue « Bonis yo » du compte.

  /* ================= SÉLECTEUR DE LANGUE (drapeaux) ================= */
  function paintLangPanel() {
    const p = $('#langPanel'); if (!p) return;
    p.innerHTML = '<div class="hd">Lang / Langue</div>' +
      ['ht', 'fr', 'en', 'es'].map(l =>
        `<button data-lang="${l}" class="${T.get() === l ? 'is-on' : ''}" role="menuitem">
           ${T.flag(l)} ${T.label[l]}
           ${T.get() === l ? '<i class="fa-solid fa-check tick"></i>' : ''}
         </button>`).join('');
    const sf = $('#langFlag'); if (sf) sf.innerHTML = T.flag(T.get());
    const ss = $('#langShort'); if (ss) ss.textContent = T.short[T.get()];
  }
  paintLangPanel();
  document.addEventListener('jc:lang', () => { paintLangPanel(); if (acct?.classList.contains('is-open')) show($('.acct-nav>button.is-on')?.dataset.acct || 'profile'); });

  /* ================= MENUS DE NAV ================= */
  const coarse = window.matchMedia('(hover: none)').matches;

  // Les menus sont en position fixe : on les place sous leur déclencheur
  function placeMenu(m) {
    const trigger = m.querySelector('.nav-item');
    const menu = m.querySelector('.navmenu');
    if (!trigger || !menu) return;
    const r = trigger.getBoundingClientRect();
    menu.style.top = r.bottom + 'px';
    const w = menu.offsetWidth || 214;
    const alignRight = m.hasAttribute('data-align-right');
    let left = alignRight ? r.right - w : r.left;
    left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
    menu.style.left = left + 'px';
  }
  $$('.has-menu').forEach(m => {
    m.addEventListener('mouseenter', () => placeMenu(m));
    m.addEventListener('focusin', () => { placeMenu(m); m.classList.add('is-open'); });
    m.addEventListener('focusout', e => { if (!m.contains(e.relatedTarget)) m.classList.remove('is-open'); });
  });
  let navTick = false;
  const reposition = () => {
    if (navTick) return; navTick = true;
    requestAnimationFrame(() => {
      $$('.has-menu').forEach(placeMenu); navTick = false;
    });
  };
  window.addEventListener('scroll', reposition, { passive: true });
  window.addEventListener('resize', reposition);
  $('.mainnav-inner')?.addEventListener('scroll', reposition, { passive: true });
  reposition();
  $$('.has-menu').forEach(m => {
    const trigger = m.querySelector('.nav-item');
    if (!trigger || !m.querySelector('.navmenu')) return;
    trigger.setAttribute('aria-haspopup', 'true');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', e => {
      if (!coarse && !trigger.querySelector('.caret')) return;
      // Au tactile : le premier appui ouvre le menu, le second suit le lien
      if (coarse && !m.classList.contains('is-open')) {
        e.preventDefault();
        placeMenu(m);
        $$('.has-menu.is-open').forEach(x => { if (x !== m) { x.classList.remove('is-open'); x.querySelector('.nav-item')?.setAttribute('aria-expanded', 'false'); } });
        m.classList.add('is-open'); trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.has-menu')) {
      $$('.has-menu.is-open').forEach(m => { m.classList.remove('is-open'); m.querySelector('.nav-item')?.setAttribute('aria-expanded', 'false'); });
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') $$('.has-menu.is-open').forEach(m => m.classList.remove('is-open'));
  });

})();
