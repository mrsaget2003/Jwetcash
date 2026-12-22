/* ==========================================================================
   JwètCash — Données de démonstration
   Remplacer par les appels API réels (feed de cotes, catalogue jeux, etc.)
   ========================================================================== */
window.JC_DATA = (function () {

  const leagues = [
    { id: 'ucl',  name: 'Ligue des Champions', country: 'Europe',     icon: 'fa-futbol' },
    { id: 'epl',  name: 'Premier League',      country: 'Angletè',    icon: 'fa-crown' },
    { id: 'lal',  name: 'LaLiga',              country: 'Espay',      icon: 'fa-bolt' },
    { id: 'sea',  name: 'Serie A',             country: 'Itali',      icon: 'fa-shield-halved' },
    { id: 'lig1', name: 'Ligue 1',             country: 'Frans',      icon: 'fa-person-running' },
    { id: 'mls',  name: 'MLS',                 country: 'Etazini',    icon: 'fa-star' }
  ];

  const sports = [
    { id:'football',   name:'Foutbòl',      icon:'fa-futbol',          n:1674, live:38 },
    { id:'basketball', name:'Baskètbòl',    icon:'fa-basketball',      n:412,  live:14 },
    { id:'tennis',     name:'Tenis',        icon:'fa-table-tennis-paddle-ball', n:286, live:9 },
    { id:'volleyball', name:'Volebòl',      icon:'fa-volleyball',      n:134,  live:5 },
    { id:'baseball',   name:'Bezbòl',       icon:'fa-baseball',        n:98,   live:3 },
    { id:'boxing',     name:'Boks / MMA',   icon:'fa-hand-fist',       n:64,   live:1 },
    { id:'esports',    name:'E-Sport',      icon:'fa-gamepad',         n:212,  live:17 },
    { id:'cycling',    name:'Siklis',       icon:'fa-person-biking',   n:41,   live:0 },
    { id:'horse',      name:'Kous Chwal',   icon:'fa-horse-head',      n:55,   live:2 },
    { id:'cricket',    name:'Kriket',       icon:'fa-bowling-ball',    n:73,   live:4 }
  ];

  // Matchs en vedette / paris suggérés
  const matches = [
    { id:'m1', lg:'ucl',  home:'Bodø/Glimt',   away:'LASK Linz',    t:'24 nov. 12:45', live:false, o:[1.59,5.30,5.10], tr:['up',null,'down'] },
    { id:'m2', lg:'ucl',  home:'Galatasaray',  away:'Aston Villa',  t:'24 nov. 12:45', live:false, o:[2.69,4.00,2.54], tr:[null,'up',null] },
    { id:'m3', lg:'epl',  home:'Manchester C.',away:'Leeds United', t:'24 nov. 15:00', live:false, o:[1.27,7.30,11.0], tr:['down',null,null] },
    { id:'m4', lg:'lal',  home:'Atlético',     away:'Deportivo',    t:'24 nov. 15:00', live:false, o:[1.40,5.40,8.70], tr:[null,null,'up'] },
    { id:'m5', lg:'sea',  home:'Fiorentina',   away:'Frosinone',    t:'24 nov. 15:00', live:false, o:[2.79,3.85,2.52], tr:['up',null,null] },
    { id:'m6', lg:'lig1', home:'Lens',         away:'Lorient',      t:'24 nov. 15:00', live:false, o:[1.48,6.00,5.90], tr:[null,'down',null] },
    { id:'m7', lg:'mls',  home:'Seattle S.',   away:'Real Salt L.', t:'LIVE 53\'',     live:true,  sc:[1,0], o:[1.30,4.50,12.0], tr:['down','up',null] },
    { id:'m8', lg:'epl',  home:'Arsenal',      away:'Everton',      t:'LIVE 27\'',     live:true,  sc:[2,0], o:[1.14,8.20,21.0], tr:[null,null,'up'] }
  ];

  // Multiples du jour
  const multis = [
    { title:'Miltip #1', bonus:'EXPRESS +12%', legs:[
      { m:'Bayern Munich – Cologne',      p:'Rezilta match – Bayern Munich',  t:'20 nov. 14:30', o:1.08 },
      { m:'Athletic Bilbao – Espanyol',   p:'Rezilta match – Athletic Bilbao',t:'20 nov. 15:00', o:1.52 },
      { m:'Inter – Verona',               p:'Plis pase 1.5 gòl',              t:'20 nov. 17:00', o:1.21 },
      { m:'PSG – Nantes',                 p:'Rezilta match – PSG',            t:'20 nov. 19:00', o:1.14 },
      { m:'Seattle Sounders – Real S.L.', p:'Rezilta match – Seattle',        t:'19 nov. 22:00', o:1.30 }
    ]},
    { title:'Miltip #2', bonus:'EXPRESS +18%', legs:[
      { m:'Cercle Brugge – KVC Westerlo', p:'Rezilta match – Cercle Brugge',  t:'20 nov. 14:45', o:1.45 },
      { m:'Deportivo Cali – Millonarios', p:'Rezilta match – Deportivo Cali', t:'20 nov. 23:00', o:2.41 },
      { m:'Almere City – NAC Breda',      p:'Rezilta match – NAC Breda',      t:'20 nov. 14:00', o:2.16 },
      { m:'Benfica – Braga',              p:'Toude 2 ekip make gòl',          t:'20 nov. 20:15', o:1.72 },
      { m:'Ajax – Feyenoord',             p:'Plis pase 2.5 gòl',              t:'20 nov. 18:30', o:1.66 }
    ]}
  ];

  // Betting games (mis en avant)
  const bgames = [
    { id:'avyate',  name:'Avyatè',      desc:'Kach avan avyon an vole ale. Miltiplikatè san limit.',
      icon:'fa-jet-fighter-up', g:'linear-gradient(140deg,#0E7490,#0A1F44)', mult:'2.41', players:1842 },
    { id:'wou',     name:'Wou Chans',   desc:'Vire wou a, miltipliye mize ou jiska x500.',
      icon:'fa-dharmachakra',   g:'linear-gradient(140deg,#7C2D92,#0A1F44)', mult:'x50', players:926 },
    { id:'mine',    name:'Min Dyaman',  desc:'Louvri kazye yo, evite bonm yo, kach nenpòt lè.',
      icon:'fa-gem',            g:'linear-gradient(140deg,#166534,#0A1F44)', mult:'3.84', players:1204 },
    { id:'plinko',  name:'Plinko',      desc:'Lage boul la, gade kote li tonbe, ranmase gany ou.',
      icon:'fa-circle-nodes',   g:'linear-gradient(140deg,#B45309,#0A1F44)', mult:'x110', players:758 },
    { id:'dice',    name:'Dè Rapid',    desc:'Chwazi anwo oswa anba. Rezilta an mwens pase 1 segonn.',
      icon:'fa-dice',           g:'linear-gradient(140deg,#1D4ED8,#0A1F44)', mult:'1.98', players:1033 },
    { id:'keno',    name:'Keno 80',     desc:'Chwazi nimewo ou yo, tiraj chak 30 segonn.',
      icon:'fa-hashtag',        g:'linear-gradient(140deg,#0F766E,#0A1F44)', mult:'x80', players:641 },
    { id:'crash',   name:'Crash Infinity', desc:'Koub la ap monte. Kilè ou kanpe?',
      icon:'fa-chart-line',     g:'linear-gradient(140deg,#BE123C,#0A1F44)', mult:'8.12', players:2187 },
    { id:'balon',   name:'Premye Balon',desc:'Balon an ap monte. Pi wo li ale, pi gwo gany lan.',
      icon:'fa-cloud',          g:'linear-gradient(140deg,#9333EA,#0A1F44)', mult:'x240', players:512 }
  ];

  const pal = [
    'linear-gradient(145deg,#1D4ED8,#0A1F44)','linear-gradient(145deg,#7C2D92,#1A0B33)',
    'linear-gradient(145deg,#B45309,#3B1703)','linear-gradient(145deg,#0E7490,#062A33)',
    'linear-gradient(145deg,#BE123C,#3A0613)','linear-gradient(145deg,#166534,#042012)',
    'linear-gradient(145deg,#4338CA,#140C3D)','linear-gradient(145deg,#C2410C,#3A1304)',
    'linear-gradient(145deg,#0369A1,#032135)','linear-gradient(145deg,#A21CAF,#2E0733)',
    'linear-gradient(145deg,#15803D,#04210F)','linear-gradient(145deg,#7E22CE,#210A36)'
  ];
  const ic = ['fa-dice-d20','fa-gem','fa-crown','fa-clover','fa-fire','fa-bolt','fa-apple-whole',
    'fa-coins','fa-diamond','fa-star','fa-horse-head','fa-ghost','fa-dragon','fa-anchor',
    'fa-mountain-sun','fa-wand-sparkles','fa-skull','fa-feather','fa-sun','fa-moon'];

  function mkGames(prefix, names, provs) {
    return names.map((n, i) => ({
      id: prefix + i, name: n,
      prov: provs[i % provs.length],
      icon: ic[(i * 3 + prefix.length) % ic.length],
      g: pal[(i * 5 + prefix.length) % pal.length],
      tag: i === 0 ? 'HOT' : (i === 2 ? 'NOUVO' : null)
    }));
  }

  const slots = mkGames('s', ['Zòrèy Zòrèy','Dyaman Flash','Lò Ayiti','Koko Sik','Fwi Lokal',
    'Tanbou Chans','Vèvè Mistik','Wòch Lò','Kannaval 7','Papiyon Dore','Pye Kokoye','Bwa Kayiman'],
    ['Pragmatic','NetEnt','Play\'n GO','Evoplay']);

  const livecasino = mkGames('l', ['Woulèt Live','Blackjack VIP','Pokè Karayib','Wou Chans Live',
    'Baccarat Elit','Dragon Tiger','Super Sic Bo','Monopoli Live','Crazy Time','Lightning Dice'],
    ['Evolution','Creedroomz','Ezugi','Playtech']);

  const popular = mkGames('p', ['Je sou Lajan','Dyaman Flash','Yo Dragon','Boukan Dife','Chans Triple',
    'Zile Trezò','Kaptèn Lò','Mamba Vèt','Zetwal Nwa','Rara Bonè','Siklòn Lò','Mèt Kafou'],
    ['Pragmatic','Hacksaw','Spribe','Turbo Games']);

  const nouveau = mkGames('n', ['Jaden Secrè','Tanbou Mystik','Kajou Royal','Nèj Dore','Lanp Majik',
    'Pirat Ayisyen','Flanbo Nwa','Sèl Lanmè','Mango Lò','Zonbi Kach','Wanga Chans','Grenn Pwonmennen'],
    ['Evoplay','BGaming','Amusnet','3 Oaks']);

  const jackpots = [
    { title:'JwètCash Jackpot', mega:177481536, major:50332387, minor:301042, icon:'fa-fire' },
    { title:'Jackpot Paryaj Espòtif', mega:2087055, major:516177, minor:100160, icon:'fa-futbol' }
  ];

  const winners = [
    { u:'Ricardo J.', g:'Avyatè',     a:'48 250 G' }, { u:'Mirlande P.', g:'Miltip 7 match', a:'126 400 G' },
    { u:'Jhonny C.',  g:'Wou Chans',  a:'12 800 G' }, { u:'Stéphanie D.', g:'Dyaman Flash',  a:'89 100 G' },
    { u:'Wilner A.',  g:'Crash Inf.', a:'204 900 G' }, { u:'Nadège L.',  g:'Keno 80',       a:'7 450 G' },
    { u:'Patrick E.', g:'Woulèt Live',a:'31 200 G' }, { u:'Darline S.', g:'Paryaj Senp',   a:'15 600 G' }
  ];


  // Promotions (filtrables)
  const promos = [
    { id:'p1', cat:'espo',   badge:'BYENVENI',  img:0, title:'Bonis 100% jiska 10 000 G',
      desc:'Sou premye depo w. Mize minimòm 100 G, kòt minimòm 1.5, 3 fwa woulman.', cta:'Reklame li' },
    { id:'p2', cat:'espo',   badge:'MILTIP',    img:3, title:'Jiska 20% sou koupon miltip',
      desc:'Plis evènman ou ajoute nan koupon an, plis bonis lan monte — depi 2 jiska 10+ evènman.', cta:'Wè detay' },
    { id:'p3', cat:'kazino', badge:'KACH-BAK',  img:5, title:'10% kach-bak chak lendi',
      desc:'Sou pèt nèt ou yo nan kazino a pandan semèn nan, kredite otomatikman lendi maten.', cta:'Wè detay' },
    { id:'p4', cat:'espo',   badge:'GRATIS',    img:1, title:'Paryaj gratis sou 8 pi gwo lig yo',
      desc:'Parye sou Ligue des Champions, Premier League, LaLiga ak plis — epi jwenn yon paryaj gratis.', cta:'Patisipe' },
    { id:'p5', cat:'kazino', badge:'DEPO',      img:7, title:'15% bonis sou depo kazino chak jou',
      desc:'Rive jiska 20 000 G pa jou sou tout jwèt kazino ak jwèt rapid yo.', cta:'Reklame li' },
    { id:'p6', cat:'live',   badge:'LIVE',      img:9, title:'Asirans paryaj an dirèk',
      desc:'Si ekip ou a pèdi pa yon sèl gòl nan dènye 10 minit yo, nou remèt mize a.', cta:'Wè detay' },
    { id:'p7', cat:'kazino', badge:'TOUNWA',    img:11, title:'Tounwa kazino 100 000 G',
      desc:'Chak semèn, 500 jwè pataje 100 000 G. Jwe nenpòt slot pou antre nan klasman an.', cta:'Patisipe' },
    { id:'p8', cat:'live',   badge:'FIDELITE',  img:13, title:'Klib fidelite — rekonpans a vi',
      desc:'Chak paryaj ba w pwen. Pwen yo louvri kach-bak, retrè pi rapid ak kado espesyal.', cta:'Wè nivo yo' }
  ];

  // Historique de paris (démo)
  const bets = [
    { id:'B-48201', d:'19 nov. 2026', t:'Miltip · 4 evènman', s:'win',  stake:500,  ret:1840 },
    { id:'B-48119', d:'18 nov. 2026', t:'Senp · Arsenal – Everton', s:'lose', stake:1000, ret:0 },
    { id:'B-48033', d:'18 nov. 2026', t:'Senp · Avyatè x2.41', s:'win',  stake:250,  ret:602 },
    { id:'B-47988', d:'17 nov. 2026', t:'Miltip · 7 evènman', s:'open', stake:300,  ret:0 },
    { id:'B-47812', d:'16 nov. 2026', t:'Sistèm 2/4', s:'lose', stake:800,  ret:0 }
  ];

  // Messages (démo)
  const messages = [
    { t:'Bonis byenveni ou pare', d:'Jodi a', p:'Fè premye depo w epi n ap double li otomatikman.' },
    { t:'Verifye kont ou',        d:'19 nov.', p:'Voye yon pyès idantite pou w ka fè retrè.' },
    { t:'Nouvo jwèt : Premye Balon', d:'17 nov.', p:'Eseye nouvo jwèt rapid nou an ak miltiplikatè jiska x240.' }
  ];


  /* ---------- Catalogue de jeux complet (casino.html) ---------- */
  const PROVIDERS = ['Pragmatic Play','NetEnt','Play\'n GO','Evoplay','Hacksaw','Spribe','Turbo Games',
                     'BGaming','Amusnet','3 Oaks','Evolution','Creedroomz','Ezugi','Playtech'];
  const CATS = [
    { id:'all',     name:'Tout' },
    { id:'slots',   name:'Slots' },
    { id:'live',    name:'Kazino Live' },
    { id:'table',   name:'Jwèt tab' },
    { id:'crash',   name:'Crash & Rapid' },
    { id:'jackpot', name:'Jackpot' },
    { id:'buy',     name:'Achte bonis' },
    { id:'new',     name:'Nouvo' }
  ];

  const catalog = (function () {
    const src = [].concat(
      slots.map(g      => ({ ...g, cat:'slots' })),
      livecasino.map(g => ({ ...g, cat:'live' })),
      popular.map(g    => ({ ...g, cat:'slots' })),
      nouveau.map(g    => ({ ...g, cat:'new' })),
      bgames.map(g     => ({ id:'bg'+g.id, name:g.name, prov:'JwètCash', icon:g.icon, g:g.g, cat:'crash', tag:'HOT' }))
    );
    const extraNames = ['Woulèt Ayiti','Blackjack Klasik','Bakara Dore','Sic Bo Rapid','Pokè 3 Kat',
      'Dyaman Jackpot','Mega Lò','Chans Total','Bal Kanaval','Kabrit Chans','Zwazo Lò','Tanbou Dife',
      'Lanmè Blé','Soley Leve','Peyizaj Nò','Kafe Nwa','Jaden Kreyòl','Ti Zwezo','Flè Mango','Rasin Lò'];
    const extraCats = ['table','table','table','table','table','jackpot','jackpot','jackpot','buy','buy',
                       'buy','slots','slots','slots','slots','slots','slots','slots','slots','jackpot'];
    const pal = ['linear-gradient(145deg,#1D4ED8,#0A1F44)','linear-gradient(145deg,#7C2D92,#1A0B33)',
      'linear-gradient(145deg,#B45309,#3B1703)','linear-gradient(145deg,#0E7490,#062A33)',
      'linear-gradient(145deg,#BE123C,#3A0613)','linear-gradient(145deg,#166534,#042012)'];
    const ic = ['fa-dice-d20','fa-gem','fa-crown','fa-clover','fa-fire','fa-bolt','fa-coins','fa-diamond',
      'fa-star','fa-dragon','fa-anchor','fa-sun'];
    extraNames.forEach((n, i) => src.push({
      id: 'x' + i, name: n, prov: PROVIDERS[i % PROVIDERS.length], cat: extraCats[i],
      icon: ic[i % ic.length], g: pal[i % pal.length], tag: i % 7 === 0 ? 'NOUVO' : null
    }));
    // Déduplication par nom + RTP indicatif stable
    const seen = new Set();
    return src.filter(g => (seen.has(g.name) ? false : seen.add(g.name)))
      .map((g, i) => ({ ...g, idx: i, rtp: (94 + ((i * 37) % 55) / 10).toFixed(2) }));
  })();

  return { leagues, sports, matches, multis, bgames, PROVIDERS, CATS, catalog, slots, livecasino, popular, nouveau, jackpots, winners, promos, bets, messages };
})();
