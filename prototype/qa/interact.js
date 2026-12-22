const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path');
const DIR = '/home/claude/jwetcash';

function boot(file) {
  const html = fs.readFileSync(path.join(DIR, file), 'utf8');
  const store = {};
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true,
    url: 'https://example.test/' + file,
    beforeParse(w) {
      w.matchMedia = q => ({ matches:false, media:q, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){} });
      w.scrollTo = () => {}; w.requestAnimationFrame = cb => setTimeout(cb, 0);
      w.HTMLElement.prototype.scrollBy = () => {};
      Object.defineProperty(w, 'localStorage', { value: {
        getItem: k => (k in store ? store[k] : null), setItem: (k,v) => store[k] = String(v),
        removeItem: k => delete store[k] } });
    }});
  const w = dom.window, d = w.document;
  [...d.querySelectorAll('script[src]')].forEach(s => {
    const p = path.join(DIR, s.getAttribute('src'));
    if (fs.existsSync(p)) w.eval(fs.readFileSync(p, 'utf8'));
  });
  return { w, d };
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
let fails = 0;
function chk(label, cond, extra) {
  console.log((cond ? '  OK  ' : '  !!  ') + label + (extra ? ' → ' + extra : ''));
  if (!cond) fails++;
}

console.log('\n=== sports.html : interactions ===');
{
  const { w, d } = boot('sports.html');
  const S = w.JCSlip;
  S.clear();

  // 1. Cliquer une cote remplit le coupon
  const odd = d.querySelector('.mt-row .odd-wide');
  const label = odd.dataset.title + ' / ' + odd.dataset.pick;
  click(w, odd);
  chk('Clic sur une cote ajoute au coupon', S.count() === 1, S.count() + ' seleksyon · ' + label);
  chk('Le bouton passe en sélectionné', d.querySelector('.mt-row .odd-wide').classList.contains('is-sel'));

  // 2. Un seul choix par match
  const odd2 = d.querySelectorAll('.mt-row .odd-wide')[1];
  click(w, odd2);
  chk('Un seul choix par match', S.count() === 1, 'reste ' + S.count());

  // 3. Deuxième match → multiple
  const other = [...d.querySelectorAll('.mt-row')][1].querySelector('.odd-wide');
  click(w, other);
  chk('Deuxième match ajouté', S.count() === 2);
  const odds = S.totalOdds();
  chk('Cote totale calculée', odds > 1, odds.toFixed(2));

  // 4. Mise + gain potentiel
  S.setStake('500');
  const win = S.potential();
  chk('Gain potentiel calculé', Math.abs(win - 500 * odds * (1 + S.bonusPct()/100)) < 0.01,
      Math.round(win) + ' G (bonis ' + S.bonusPct() + '%)');

  // 5. Détail du match
  const more = d.querySelector('.mt-more');
  click(w, more);
  const mk = d.querySelectorAll('#mkList .mk').length;
  chk('Détail match : groupes de marchés', mk >= 10, mk + ' marchés');
  chk('Détail match : en-tête score', !!d.querySelector('.md-score'));
  const detOdds = d.querySelectorAll('#mkList .odd-wide').length;
  chk('Détail match : cotes', detOdds >= 40, detOdds + ' cotes');

  // 6. Filtre par groupe de marchés
  const grp = [...d.querySelectorAll('[data-mgroup]')].find(b => b.dataset.mgroup === 'Gòl');
  click(w, grp);
  const vis = [...d.querySelectorAll('#mkList .mk')].filter(x => x.style.display !== 'none').length;
  chk('Filtre « Gòl »', vis > 0 && vis < mk, vis + '/' + mk + ' visibles');

  // 7. Repli d'un marché
  const head = d.querySelector('.mk-head');
  click(w, head);
  chk('Repli d’un marché', head.nextElementSibling.classList.contains('is-closed'));

  // 8. Retour à la liste
  click(w, d.querySelector('[data-close-match]'));
  chk('Retour à la liste', d.querySelectorAll('.mt-row').length > 50);
  chk('Sélections conservées', S.count() === 2);

  // 9. Filtre par compétition
  const lg = d.querySelector('[data-lgfilter]');
  click(w, lg);
  const bars = d.querySelectorAll('.lg-bar').length;
  chk('Filtre par compétition', bars === 1, bars + ' compétition affichée');

  // 10. Recherche
  const inp = d.querySelector('#sbSearch');
  inp.value = 'Arsenal';
  inp.dispatchEvent(new w.Event('input', { bubbles: true }));
  const before = d.querySelectorAll('.mt-row').length;
  // le debounce de 220 ms : on attend
  return new Promise(res => setTimeout(() => {
    const rows = [...d.querySelectorAll('.mt-row')];
    const allArsenal = rows.length > 0 && rows.every(r => r.textContent.includes('Arsenal'));
    chk('Recherche « Arsenal »', allArsenal, rows.length + ' match');

    console.log('\n=== live.html : interactions ===');
    const L = boot('live.html');
    const rows2 = L.d.querySelectorAll('.mt-row').length;
    chk('Matchs en direct', rows2 >= 20, rows2);
    chk('Chronos affichés', L.d.querySelectorAll('.lv-min').length === rows2);
    const o = L.d.querySelector('.odd-wide');
    click(L.w, o);
    chk('Cote live ajoutée au coupon', L.w.JCSlip.count() >= 1);
    chk('Onglet An Dirèk actif', L.d.querySelector('.ptab.is-on').textContent.includes('Dirèk'));

    console.log('\n=== index.html : navigation ===');
    const H = boot('index.html');
    const sportsLink = [...H.d.querySelectorAll('a')].find(a => a.getAttribute('href') === 'sports.html');
    chk('Lien vers sports.html présent', !!sportsLink);
    const liveLink = [...H.d.querySelectorAll('a')].find(a => a.getAttribute('href') === 'live.html');
    chk('Lien vers live.html présent', !!liveLink);
    chk('Onglet Accueil actif', ['#main','index.html'].includes(H.d.querySelector('.tabbar .tab.is-active').getAttribute('href')));

    console.log(fails ? '\n' + fails + ' échec(s).' : '\nTous les tests passent.');
    process.exit(fails ? 1 : 0);
  }, 400));
}
