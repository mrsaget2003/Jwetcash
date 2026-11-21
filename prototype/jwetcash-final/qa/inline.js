const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path');
const DIR = '/home/claude/jwetcash';
const html = fs.readFileSync(path.join(DIR, 'casino.html'), 'utf8');
const store = {};
const dom = new JSDOM(html, { runScripts:'dangerously', pretendToBeVisual:true, url:'https://e.test/casino.html',
  beforeParse(w){ w.matchMedia=q=>({matches:false,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
    w.scrollTo=()=>{};w.requestAnimationFrame=cb=>setTimeout(cb,0);w.cancelAnimationFrame=()=>{};
    w.HTMLElement.prototype.scrollBy=()=>{};
    Object.defineProperty(w,'localStorage',{value:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]}});}});
const w=dom.window,d=w.document;
[...d.querySelectorAll('script[src]')].forEach(s=>{const p=path.join(DIR,s.getAttribute('src'));
  if(fs.existsSync(p)) w.eval(fs.readFileSync(p,'utf8'));});
const c={};
[...d.querySelectorAll('[style]')].forEach(e=>{const v=e.getAttribute('style');c[v]=(c[v]||0)+1;});
Object.entries(c).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>console.log(String(v).padStart(4),k.slice(0,90)));
process.exit(0);
