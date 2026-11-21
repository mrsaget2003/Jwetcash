/* ==========================================================================
   JwètCash — Page Pwomosyon (promotions.html)
   ========================================================================== */
(function () {
  'use strict';
  const D = window.JC_DATA, IMG = window.JC_IMG;
  const root = document.getElementById('promoRoot');
  if (!root || !D) return;

  const FILTERS = [['all', 'Tout'], ['espo', 'Espò'], ['kazino', 'Kazino'], ['live', 'Kazino Live']];
  let cat = 'all';

  const card = p => `
    <article class="promo media grain wm-tile">
      ${IMG.img(IMG.tile(p.img), 560, 340, p.title)}
      <span class="wm-sig"><i class="fa-solid fa-bolt"></i>JwètCash</span>
      <div>
        <span class="badge badge-gold">${p.badge}</span>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <button class="btn btn-gold btn-sm" data-open="mDeposit">${p.cta}</button>
      </div>
    </article>`;

  function render() {
    const list = cat === 'all' ? D.promos : D.promos.filter(p => p.cat === cat);
    root.innerHTML = `
      <div class="chips-row" role="tablist">
        ${FILTERS.map(f => `<button class="chip ${cat === f[0] ? 'is-on' : ''}" data-pf="${f[0]}"
          role="tab" aria-selected="${cat === f[0]}">${f[1]}</button>`).join('')}
      </div>
      <p class="cat-count"><b>${list.length}</b> pwomosyon aktif</p>
      ${list.length ? `<div class="promo-grid stagger">${list.map(card).join('')}</div>`
        : `<div class="empty"><i class="fa-solid fa-gift"></i>
             <p>Pa gen pwomosyon nan kategori sa a kounye a.</p></div>`}
      <p class="note av-sec promo-legal"><i class="fa-solid fa-circle-info text-elec"></i>
        <span>Chak bonis gen pwòp kondisyon woulman li. Bonis yo rezève pou kont verifye, yon sèl pa moun,
        pa fwaye ak pa aparèy. JwètCash ka modifye oswa kanpe yon òf nenpòt lè.</span></p>`;
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-pf]'); if (!b) return;
    cat = b.dataset.pf; render();
  });
  render();
})();
