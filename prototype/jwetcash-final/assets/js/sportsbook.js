/* ==========================================================================
   JwètCash — Sportsbook : données, liste pré-match / en direct, détail match
   Les cotes et les matchs sont générés de façon déterministe (graine fixe)
   pour que la démo soit stable : à remplacer par votre flux de cotes.
   ========================================================================== */
window.JC_SB = (function () {
  'use strict';

  /* ---------- Générateur pseudo-aléatoire déterministe ---------- */
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const round2 = n => Math.round(n * 100) / 100;

  /* ---------- Référentiel ---------- */
  const SPORTS = [
    { id:'football', name:'Foutbòl',    icon:'fa-futbol',   n:1674, live:38 },
    { id:'basket',   name:'Baskètbòl',  icon:'fa-basketball', n:412, live:14 },
    { id:'tennis',   name:'Tenis',      icon:'fa-table-tennis-paddle-ball', n:286, live:9 },
    { id:'volley',   name:'Volebòl',    icon:'fa-volleyball', n:134, live:5 },
    { id:'esports',  name:'E-Sport',    icon:'fa-gamepad',   n:212, live:17 },
    { id:'boxing',   name:'Boks / MMA', icon:'fa-hand-fist', n:64,  live:1 },
    { id:'baseball', name:'Bezbòl',     icon:'fa-baseball',  n:98,  live:3 },
    { id:'horse',    name:'Kous Chwal', icon:'fa-horse-head',n:55,  live:2 }
  ];

  const REGIONS = [
    { id:'eu', name:'Europe', n:62, leagues:[
      { id:'ucl',  name:'Ligue des Champions', n:18, teams:['Bodø/Glimt','LASK Linz','Galatasaray','Aston Villa','Benfica','Inter','Real Madrid','Bayern Munich','PSV','Celtic','Porto','Feyenoord'] },
      { id:'uel',  name:'Ligue Europa', n:14, teams:['AS Roma','Ajax','Lyon','Rangers','Betis','Fenerbahçe','Braga','Anderlecht'] },
      { id:'ucfl', name:'Conference League', n:9, teams:['Fiorentina','Gent','Legia','Olimpija','Djurgården','Rapid Wien'] }
    ]},
    { id:'en', name:'Angletè', n:24, leagues:[
      { id:'epl', name:'Premier League', n:20, teams:['Manchester City','Leeds United','Arsenal','Everton','Liverpool','Chelsea','Tottenham','Newcastle','Brighton','Aston Villa'] },
      { id:'ech', name:'Championship', n:16, teams:['Leicester','Southampton','Norwich','Hull City','Watford','Middlesbrough'] },
      { id:'efa', name:'FA Cup', n:8, teams:['Fulham','Brentford','Luton','Wolves'] }
    ]},
    { id:'es', name:'Espay', n:18, leagues:[
      { id:'lal', name:'LaLiga', n:20, teams:['Atlético','Deportivo','Barcelona','Sevilla','Valencia','Villarreal','Athletic Bilbao','Espanyol','Girona','Osasuna'] },
      { id:'cdr', name:'Copa del Rey', n:6, teams:['Getafe','Celta Vigo','Mallorca','Cádiz'] }
    ]},
    { id:'it', name:'Itali', n:15, leagues:[
      { id:'sea', name:'Serie A', n:20, teams:['Juventus','Napoli','Lazio','Torino','Bologna','Verona','Udinese','Monza'] },
      { id:'cop', name:'Coppa Italia', n:5, teams:['Genoa','Empoli','Lecce','Salernitana'] }
    ]},
    { id:'fr', name:'Frans', n:12, leagues:[
      { id:'l1',  name:'Ligue 1', n:18, teams:['PSG','Lens','Lorient','Monaco','Marseille','Nice','Rennes','Nantes'] },
      { id:'cdf', name:'Coupe de France', n:6, teams:['Toulouse','Reims','Brest','Angers'] }
    ]},
    { id:'am', name:'Amerik', n:11, leagues:[
      { id:'mls', name:'MLS', n:14, teams:['Seattle Sounders','Real Salt Lake','Inter Miami','LA Galaxy','Atlanta United','Austin FC'] },
      { id:'lib', name:'Copa Libertadores', n:9, teams:['Deportivo Cali','Millonarios','Flamengo','Boca Juniors','River Plate','Palmeiras'] }
    ]}
  ];

  /* ---------- Génération des matchs ---------- */
  const DAYS = ['Jodi a', 'Demen', '22.11.2026', '23.11.2026', '24.11.2026'];

  function makeMatch(r, lg, region, i, live) {
    const t = lg.teams;
    const a = t[(i * 2) % t.length];
    const b = t[(i * 2 + 1) % t.length] === a ? t[(i * 2 + 2) % t.length] : t[(i * 2 + 1) % t.length];
    const base = 1.15 + r() * 3.2;
    const o1 = round2(base);
    const oX = round2(2.6 + r() * 3.4);
    const o2 = round2(Math.max(1.12, 7.6 - base + r() * 2));
    const hcLine = pick(r, ['-1.5', '-0.5', '+0.5', '+1.5', '-2.5']);
    const totLine = pick(r, ['1.5', '2.5', '3.5']);
    const trend = () => { const v = r(); return v > .86 ? 'up' : v < .12 ? 'down' : ''; };
    const hh = 12 + Math.floor(r() * 10), mm = pick(r, ['00', '15', '30', '45']);
    return {
      id: lg.id + '-' + i,
      lg: lg.id, lgName: lg.name, region: region.name,
      home: a, away: b,
      day: live ? 'Live' : DAYS[i % DAYS.length],
      time: String(hh).padStart(2, '0') + ':' + mm,
      live: !!live,
      min: live ? 1 + Math.floor(r() * 88) : 0,
      score: live ? [Math.floor(r() * 4), Math.floor(r() * 3)] : null,
      g1: { label: 'GAYAN', cols: ['V1', 'X', 'V2'], o: [o1, oX, o2], tr: [trend(), trend(), trend()] },
      g2: { label: 'ANDIKAP', cols: [hcLine, hcLine.startsWith('-') ? '+' + hcLine.slice(1) : '-' + hcLine.slice(1)],
            o: [round2(1.5 + r() * 1.3), round2(1.5 + r() * 1.3)], tr: [trend(), trend()] },
      g3: { label: 'TOTAL', cols: ['O ' + totLine, 'U ' + totLine],
            o: [round2(1.55 + r() * 0.9), round2(1.55 + r() * 0.9)], tr: [trend(), trend()] },
      nMarkets: 180 + Math.floor(r() * 260),
      stats: live ? { sh: Math.floor(r() * 14), co: Math.floor(r() * 9), ca: Math.floor(r() * 5) } : null
    };
  }

  function build(live) {
    const r = rng(live ? 97531 : 24680);
    const out = [];
    REGIONS.forEach(region => region.leagues.forEach(lg => {
      const count = live ? (r() > .35 ? 2 : 1) : 3 + Math.floor(r() * 3);
      for (let i = 0; i < count; i++) out.push(makeMatch(r, lg, region, i + (live ? 50 : 0), live));
    }));
    return out;
  }

  const PRE = build(false);
  const LIVE = build(true);

  /* ---------- Marchés détaillés ---------- */
  function markets(m) {
    const r = rng(m.id.split('').reduce((a, c) => a + c.charCodeAt(0), 7));
    const o = () => round2(1.2 + r() * 4.5);
    return [
      { g:'Prensipal', n:'Rezilta match', cols:3, items:[['1', m.g1.o[0]], ['X', m.g1.o[1]], ['2', m.g1.o[2]]] },
      { g:'Prensipal', n:'Doub chans', cols:3, items:[['1X', o()], ['12', o()], ['X2', o()]] },
      { g:'Gòl', n:'Toude ekip make gòl', cols:2, items:[['Wi', o()], ['Non', o()]] },
      { g:'Gòl', n:'Total gòl', cols:4, items:[
          ['Plis 1.5', o()], ['Mwens 1.5', o()], ['Plis 2.5', o()], ['Mwens 2.5', o()],
          ['Plis 3.5', o()], ['Mwens 3.5', o()], ['Plis 4.5', o()], ['Mwens 4.5', o()]] },
      { g:'Andikap', n:'Andikap aziyatik', cols:2, items:[
          [m.home + ' ' + m.g2.cols[0], m.g2.o[0]], [m.away + ' ' + m.g2.cols[1], m.g2.o[1]],
          [m.home + ' -1.0', o()], [m.away + ' +1.0', o()]] },
      { g:'Mi-tan', n:'Rezilta mi-tan', cols:3, items:[['1', o()], ['X', o()], ['2', o()]] },
      { g:'Mi-tan', n:'Mi-tan / Fen match', cols:3, items:[
          ['1/1', o()], ['1/X', o()], ['1/2', o()], ['X/1', o()], ['X/X', o()], ['X/2', o()],
          ['2/1', o()], ['2/X', o()], ['2/2', o()]] },
      { g:'Jwè', n:'Premye ekip ki make', cols:3, items:[[m.home, o()], ['Pa gen gòl', o()], [m.away, o()]] },
      { g:'Plis', n:'Total kòne', cols:4, items:[
          ['Plis 7.5', o()], ['Mwens 7.5', o()], ['Plis 9.5', o()], ['Mwens 9.5', o()]] },
      { g:'Plis', n:'Total kat jòn', cols:4, items:[
          ['Plis 2.5', o()], ['Mwens 2.5', o()], ['Plis 4.5', o()], ['Mwens 4.5', o()]] }
    ];
  }

  return { SPORTS, REGIONS, PRE, LIVE, markets, rng };
})();
