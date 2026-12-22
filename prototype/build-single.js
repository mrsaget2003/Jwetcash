#!/usr/bin/env node
/* Assemble prototype/jwetcash.html : un seul fichier autonome (CSS, polices
   Font Awesome, JS et 6 vues). Usage : node prototype/build-single.js        */
const fs = require('fs'), path = require('path');
const R = (...p) => path.join(__dirname, ...p);
const read = f => fs.readFileSync(R(f), 'utf8');

const ROUTE = { index: 'home', sports: 'sports', live: 'live', casino: 'casino', games: 'games', promotions: 'promos' };

/* ---- 1. CSS : JwètCash + Font Awesome (polices en base64) ---- */
const FA = 'assets/vendor/fontawesome';
let faCss = read(FA + '/css/all.min.css').replace(/url\(\.\.\/webfonts\/([\w-]+\.woff2)\)/g, (m, f) =>
  fs.existsSync(R(FA, 'webfonts', f))
    ? 'url(data:font/woff2;base64,' + fs.readFileSync(R(FA, 'webfonts', f)).toString('base64') + ')'
    : 'url(about:blank)')
  .replace(/,\s*url\([^)]*\.ttf\)\s*format\("truetype"\)/g, '')
  .replace(/@font-face\{[^}]*about:blank[^}]*\}/g, '');   // police absente : règle retirée
// Polices texte auto-hébergées (aucun appel à Google Fonts avant consentement)
const FONTS = 'assets/vendor/fonts';
const fontCss = read(FONTS + '/fonts.css').replace(/url\(([\w-]+\.woff2)\)/g, (m, f) =>
  'url(data:font/woff2;base64,' + fs.readFileSync(R(FONTS, f)).toString('base64') + ')');
const css = fontCss + '\n' + faCss + '\n' + read('assets/css/jwetcash.css');

/* ---- 2. Vues : <main> de chaque page ---- */
const SEARCH_RE = /\s*<div class="searchbar m-only hide">[\s\S]*?<\/div>\s*<div id="searchResults"[^>]*><\/div>/;
let searchBlock = '';
const views = Object.keys(ROUTE).map(file => {
  const html = read(file + '.html');
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1].trim();
  let main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
  const m = main.match(SEARCH_RE);
  if (m && !searchBlock) searchBlock = m[0].trim();
  main = main.replace(SEARCH_RE, '');
  if (file === 'live') main = main.replace('id="sbRoot"', 'id="sbRootLive"');
  const name = ROUTE[file];
  return `<main class="page" data-view="${name}" data-title="${title.replace(/"/g, '&quot;')}" hidden>${main}</main>`;
});
const home = read('index.html');
const head = {
  desc: home.match(/<meta name="description"[^>]*>/)[0],
  title: 'JwètCash — Paryaj Espò, Kazino Anliy ak Jwèt Rapid'
};

/* ---- 3. JS : liens .html -> routes #/vue ---- */
const route = src => src.replace(/\b(index|sports|live|casino|games|promotions)\.html(?:#([\w-]+))?/g,
  (m, f, a) => '#/' + ROUTE[f] + (a && f !== 'index' ? '/' + a : a ? '/' + a : ''));
const lib = f => route(read('assets/js/' + f));

let shell = lib('shell.js');
// Dans un seul fichier, les liens vers les sections de l'accueil sont toujours des ancres ;
// le routeur bascule vers l'accueil au besoin.
shell = shell.replace(/home \? `href="#\$\{a\}" data-go="#\$\{a\}"` : `href="[^`]*`/, '`href="#${a}" data-go="#${a}"`');
if (shell.includes('index.html#') || !shell.includes('`href="#${a}" data-go="#${a}"`)')) throw new Error('shell.resolve non transformé');

const casino = lib('casino-page.js')
  .replace("location.hash.replace('#', '')", "(window.JC_ROUTE && JC_ROUTE.arg)")
  .replace("'#' + state.cat", "'#/casino/' + state.cat");
const games = lib('games-page.js')
  .replace("location.hash.replace('#', '')", "(window.JC_ROUTE && JC_ROUTE.arg)")
  .replace("'#' + cur.id", "'#/games/' + cur.id");
if (casino.includes("location.hash") || games.includes("location.hash")) throw new Error('hash non transformé');
const pages = { casino, games, promos: lib('promos-page.js'), sports: lib('sports-page.js') };
Object.values(pages).forEach(t => { if (/<\/script/i.test(t)) throw new Error('</script dans un script de page'); });

const core = ['i18n', 'images', 'data', 'sportsbook', 'wallet', 'betslip'].map(n => lib(n + '.js'))
  .concat([shell, lib('app.js').replace('function goTo(hash) {', "function goTo(hash) {\n    if (hash.startsWith('#/')) return false;"), lib('account.js'), read('assets/js/router.js')]);
core.forEach(t => { if (/<\/script/i.test(t)) throw new Error('</script dans un script'); });

const out = `<!DOCTYPE html>
<html lang="ht">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0A1F44">
<meta name="color-scheme" content="dark">
<title>${head.title}</title>
${head.desc}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; font-src data:; img-src data: https://images.unsplash.com; connect-src 'none'; form-action 'none'; base-uri 'none'">
<meta name="referrer" content="no-referrer">
<link rel="preconnect" href="https://images.unsplash.com" crossorigin>
<link rel="dns-prefetch" href="https://images.unsplash.com">
<style>
${css}
.jc-search{padding-bottom:0}
.slip-dock>.slip-col:not(.mobile-open){display:none}
</style>
</head>
<body data-page="home">

<a href="#jc-view" class="sr">Ale dirèk nan kontni an</a>

<div id="jc-header"></div>

<div class="page jc-search">
  ${searchBlock}
</div>

${views.join('\n\n')}

<div id="jc-footer"></div>

${core.map(t => '<script>\n' + t + '\n</script>').join('\n')}
${Object.entries(pages).map(([k, t]) => `<script type="text/plain" data-jc-page="${k}">\n${t}\n</script>`).join('\n')}
</body>
</html>
`;
fs.writeFileSync(R('jwetcash.html'), out);
console.log('jwetcash.html', (Buffer.byteLength(out) / 1024).toFixed(0) + ' Ko');
