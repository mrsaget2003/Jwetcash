const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path');
const DIR = '/home/claude/jwetcash';
const html = fs.readFileSync(path.join(DIR, 'sports.html'), 'utf8');
const store = {};
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true,
  url: 'https://example.test/sports.html',
  beforeParse(w) {
    w.matchMedia = q => ({ matches:false, media:q, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){} });
    w.scrollTo = () => {}; w.requestAnimationFrame = cb => setTimeout(cb, 0);
    w.HTMLElement.prototype.scrollBy = () => {};
    Object.defineProperty(w, 'localStorage', { value: { getItem: k => store[k] ?? null, setItem: (k,v)=>store[k]=String(v), removeItem:k=>delete store[k] } });
    w.onerror = m => console.log('ONERROR', m);
  }});
const w = dom.window, d = w.document;
[...d.querySelectorAll('script[src]')].forEach(s => {
  const p = path.join(DIR, s.getAttribute('src'));
  if (fs.existsSync(p)) { try { w.eval(fs.readFileSync(p,'utf8')); } catch(e){ console.log('ERR',s.src,e.message);} }
});
console.log('rows avant:', d.querySelectorAll('.mt-row').length);
console.log('sbMain présent:', !!d.querySelector('#sbMain'));
const odd = d.querySelector('.mt-row .odd-wide');
console.log('odd:', odd && odd.dataset.key);
odd.dispatchEvent(new w.MouseEvent('click', {bubbles:true, cancelable:true}));
console.log('slip count:', w.JCSlip.count());
console.log('rows après:', d.querySelectorAll('.mt-row').length);
console.log('sbMain innerHTML len:', d.querySelector('#sbMain') ? d.querySelector('#sbMain').innerHTML.length : 'absent');
console.log('sbRoot innerHTML len:', d.querySelector('#sbRoot').innerHTML.length);
console.log('sbRoot start:', d.querySelector('#sbRoot').innerHTML.slice(0,200));
console.log('--- sbMain content ---');
console.log(d.querySelector('#sbMain').innerHTML);
console.log('--- state via empty? ---');
process.exit(0);
