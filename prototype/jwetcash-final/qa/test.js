const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path');
const DIR = '/home/claude/jwetcash';

function run(file) {
  const html = fs.readFileSync(path.join(DIR, file), 'utf8');
  const errs = [], store = {};
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true,
    url: 'https://example.test/' + file,
    beforeParse(w) {
      w.matchMedia = q => ({ matches:false, media:q, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){} });
      w.scrollTo = () => {}; w.requestAnimationFrame = cb => setTimeout(cb, 0);
      w.cancelAnimationFrame = () => {};
      w.HTMLElement.prototype.scrollBy = () => {};
      Object.defineProperty(w, 'localStorage', { value: { getItem: k => (k in store ? store[k] : null),
        setItem: (k,v)=>store[k]=String(v), removeItem:k=>delete store[k] } });
      w.onerror = m => errs.push('onerror: ' + m);
    }});
  const w = dom.window, d = w.document;
  [...d.querySelectorAll('script[src]')].forEach(sc => {
    const p = path.join(DIR, sc.getAttribute('src'));
    if (!fs.existsSync(p)) return;
    try { w.eval(fs.readFileSync(p, 'utf8')); } catch (e) { errs.push(sc.getAttribute('src') + ' → ' + e.message); }
  });
  return { w, d, errs };
}

let fails = 0;
function report(file, checks) {
  const { d, errs } = run(file);
  console.log('\n=== ' + file + ' ===');
  checks.forEach(([label, sel, min]) => {
    const n = d.querySelectorAll(sel).length;
    const ok = n >= min;
    if (!ok) fails++;
    console.log((ok ? '  OK  ' : '  !!  ') + label.padEnd(30) + String(n).padStart(4) + (ok ? '' : '  (≥ ' + min + ')'));
  });
  // liens morts
  const dead = [...d.querySelectorAll('a[href]')].map(a => a.getAttribute('href'))
    .filter(h => h && !h.startsWith('#') && !/^https?:/.test(h) && !fs.existsSync(path.join(DIR, h.split('#')[0])));
  if (dead.length) { fails++; console.log('  !!  liens morts: ' + [...new Set(dead)].join(', ')); }
  else console.log('  OK  aucun lien mort');
  // styles en ligne
  const inline = [...d.querySelectorAll('[style]')].filter(e => !/^(width|--g):/.test(e.getAttribute('style')));
  console.log((inline.length ? '  --  ' : '  OK  ') + 'styles en ligne'.padEnd(30) + String(inline.length).padStart(4));
  if (errs.length) { fails++; console.log('  ERREURS JS:'); errs.forEach(e => console.log('    - ' + e)); }
  else console.log('  OK  aucune erreur JS');
}

report('index.html', [['en-tête','.topbar',1],['nav','.mainnav .nav-item',8],['menus','.navmenu',4],
  ['tiroir','#drawer .dr',10],['rail','#rail button',8],['compte','#acct .acct-nav button',10],
  ['catégories','.cats .cat',6],['multiples','.multi',2],['jackpots','.jp',2],['betting games','.bgame',4],
  ['matchs','.mcard',8],['jeux','.game',40],['ligues','.league',6],['coupon','#slip .slip',1],
  ['onglets mobiles','.tabbar .tab',5],['modales','.overlay',4],['images','img[src*="unsplash"]',50]]);

report('sports.html', [['onglets','.ptab',5],['sidebar','.side [data-sport]',8],
  ['compétitions','.side-sub [data-lgfilter]',14],['barres','.lg-bar',10],['matchs','.mt-row',50],
  ['cotes','.odd-wide',300],['+marchés','.mt-more',50],['coupon','#slip .slip',1]]);

report('live.html', [['matchs live','.mt-row',20],['chronos','.lv-min',20],
  ['progression','.lv-bar',20],['cotes','.odd-wide',120],['coupon','#slip .slip',1]]);

report('casino.html', [['bandeau','.hero.band',1],['recherche','#casQ',1],['filtre fournisseur','#casProv',1],
  ['catégories','.chips-row [data-cat]',8],['vignettes','.game',24],['charger plus','[data-more]',1],
  ['images','img[src*="unsplash"]',24]]);

report('games.html', [['bandeau','.hero.band',1],['onglets jeux','[data-game]',6],['plateau','.gboard',1],
  ['panneau','.g-panel',1],['mises rapides','[data-stake]',4],['courbe crash','#cLine',1]]);

report('promotions.html', [['bandeau','.hero.band',1],['filtres','[data-pf]',4],['promos','.promo',8],
  ['images','img[src*="unsplash"]',8]]);

console.log(fails ? '\n' + fails + ' problème(s).' : '\nTout est vert.');
process.exit(fails ? 1 : 0);
