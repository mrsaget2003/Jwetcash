const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path');
const DIR = '/home/claude/jwetcash';
function boot(file) {
  const store = {};
  const dom = new JSDOM(fs.readFileSync(path.join(DIR, file), 'utf8'), {
    runScripts:'dangerously', pretendToBeVisual:true, url:'https://e.test/'+file,
    beforeParse(w){ w.matchMedia=q=>({matches:false,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
      w.scrollTo=()=>{};w.requestAnimationFrame=cb=>setTimeout(cb,16);w.cancelAnimationFrame=id=>clearTimeout(id);
      w.HTMLElement.prototype.scrollBy=()=>{};
      Object.defineProperty(w,'localStorage',{value:{getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]}});}});
  const w=dom.window,d=w.document;
  [...d.querySelectorAll('script[src]')].forEach(s=>{const p=path.join(DIR,s.getAttribute('src'));
    if(fs.existsSync(p)) w.eval(fs.readFileSync(p,'utf8'));});
  return {w,d};
}
const click=(w,el)=>el&&el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;
const chk=(l,c,x)=>{console.log((c?'  OK  ':'  !!  ')+l+(x?' → '+x:''));if(!c)fails++;};
const bal=w=>parseFloat(w.localStorage.getItem('jc_demo_bal')||'5000');

(async () => {
  console.log('\n=== casino.html ===');
  { const {w,d}=boot('casino.html');
    const n0=d.querySelectorAll('.game').length;
    chk('Grille initiale', n0===24, n0+' vignettes');
    click(w, d.querySelector('[data-more]'));
    chk('Charger plus', d.querySelectorAll('.game').length>n0, d.querySelectorAll('.game').length);
    const live=[...d.querySelectorAll('[data-cat]')].find(b=>b.dataset.cat==='live');
    click(w, live);
    const provs=[...d.querySelectorAll('.game')].length;
    chk('Filtre catégorie « Kazino Live »', provs>0 && provs<=10, provs+' jeux');
    const sel=d.querySelector('#casProv'); sel.value='Evolution';
    sel.dispatchEvent(new w.Event('change',{bubbles:true}));
    chk('Filtre fournisseur', d.querySelector('.cat-count').textContent.includes('Evolution'));
    const q=d.querySelector('#casQ'); q.value='zzzz'; q.dispatchEvent(new w.Event('input',{bubbles:true}));
    await wait(350);
    chk('Recherche sans résultat → état vide', !!d.querySelector('.empty'));
    click(w, d.querySelector('[data-cas-reset]'));
    chk('Réinitialisation', d.querySelectorAll('.game').length===24);
  }

  console.log('\n=== games.html ===');
  { const {w,d}=boot('games.html');
    chk('Avyatè chargé par défaut', !!d.querySelector('#cGo'));
    const b0=bal(w);
    click(w, d.querySelector('#cGo'));                       // mise
    await wait(400);
    chk('Mise débitée', bal(w) === b0-100, b0+' → '+bal(w));
    chk('Multiplicateur monte', parseFloat(d.querySelector('#cMult').textContent) >= 1);
    click(w, d.querySelector('#cGo'));                       // cash out
    await wait(100);
    chk('Cash-out crédite', bal(w) > b0-100, bal(w)+' G');
    chk('Historique rempli', d.querySelectorAll('#gHist span').length >= 1);

    // Mines
    click(w, [...d.querySelectorAll('[data-game]')].find(b=>b.dataset.game==='mines'));
    chk('Min Dyaman monté', d.querySelectorAll('.mine').length===25);
    click(w, d.querySelector('#mGo'));
    chk('Partie démarrée', !d.querySelector('.mine').disabled);
    let revealed=0;
    for (const c of [...d.querySelectorAll('.mine')]) { if (c.disabled) continue; click(w,c); revealed++;
      if (d.querySelector('.mine.boom') || revealed>4) break; }
    chk('Cases révélées', revealed>0, revealed+' clics');

    // Dés
    click(w, [...d.querySelectorAll('[data-game]')].find(b=>b.dataset.game==='dice'));
    chk('Dè Rapid monté', d.querySelectorAll('[data-pick]').length===3);
    const b2=bal(w);
    click(w, d.querySelector('[data-pick="over"]'));
    await wait(800);
    chk('Dés lancés', d.querySelector('#dState').textContent.includes('Sòm'), d.querySelector('#dState').textContent);
    chk('Solde modifié', bal(w)!==b2);

    // Keno
    click(w, [...d.querySelectorAll('[data-game]')].find(b=>b.dataset.game==='keno'));
    chk('Keno monté', d.querySelectorAll('.keno').length===80);
    click(w, d.querySelector('#kRand'));
    chk('Sélection aléatoire', d.querySelectorAll('.keno.pick').length===10);

    // Roue
    click(w, [...d.querySelectorAll('[data-game]')].find(b=>b.dataset.game==='wheel'));
    chk('Wou Chans monté', !!d.querySelector('#wSvg'));
    click(w, d.querySelector('#wGo'));
    chk('Roue lancée', d.querySelector('#wGo').disabled);

    // Plinko
    click(w, [...d.querySelectorAll('[data-game]')].find(b=>b.dataset.game==='plinko'));
    chk('Plinko monté', !!d.querySelector('#pBall'));
    const b3=bal(w);
    click(w, d.querySelector('#pGo'));
    await wait(1700);
    chk('Bille tombée + solde réglé', bal(w)!==b3, bal(w)+' G');
  }

  console.log('\n=== promotions.html ===');
  { const {w,d}=boot('promotions.html');
    const all=d.querySelectorAll('.promo').length;
    click(w, [...d.querySelectorAll('[data-pf]')].find(b=>b.dataset.pf==='kazino'));
    const kaz=d.querySelectorAll('.promo').length;
    chk('Filtre « Kazino »', kaz>0 && kaz<all, kaz+'/'+all);
  }

  console.log(fails ? '\n'+fails+' échec(s).' : '\nTous les tests passent.');
  process.exit(fails?1:0);
})();
