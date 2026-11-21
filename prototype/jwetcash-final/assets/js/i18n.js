/* ==========================================================================
   JwètCash — Traduction (Kreyòl / Français / English)
   Usage : data-i18n="cle" pour le texte, data-i18n-ph="cle" pour un placeholder,
           data-i18n-al="cle" pour un aria-label.
   ========================================================================== */
window.JC_I18N = (function () {
  const DICT = {
    ht: {
      'ui.balance':'Balans','tab.sports':'Espò','tab.live':'Dirèk','tab.casino':'Kazino','tab.games':'Jwèt',
      'nav.help':'Èd / FAQ','nav.promos':'Pwomosyon','menu.livematch':'Match an dirèk','menu.allcasino':'Tout jwèt kazino','menu.casinotour':'Tounwa Kazino','menu.sportstour':'Tounwa Espò',
      'nav.sports':'Paryaj Espò','nav.live':'An Dirèk','nav.casino':'Kazino','nav.livecasino':'Kazino Live',
      'nav.tournaments':'Tounwa','nav.fastgames':'Jwèt Rapid','nav.more':'PLIS','nav.home':'Akèy',
      'nav.prematch':'Pre-Match','nav.results':'Rezilta','nav.calendar':'Kalandriye an dirèk','nav.stats':'Estatistik',
      'cta.login':'Konekte','cta.register':'Enskri','cta.deposit':'Fè yon depo','cta.betnow':'Parye kounye a',
      'cta.playnow':'Jwe kounye a','cta.seeall':'Wè tout','cta.more':'Plis','cta.close':'Fèmen',
      'cta.createacct':'Kreye kont mwen','cta.seematches':'Wè match yo','cta.allgames':'Tout jwèt yo',
      'sec.multi':'Miltip jounen an','sec.jackpots':'Jackpot yo','sec.bgames':'Jwèt paryaj — Betting Games',
      'sec.suggested':'Paryaj sijere','sec.leagues':'Konpetisyon popilè','sec.live':'An dirèk kounye a',
      'sec.popular':'Popilè kounye a','sec.slots':'Kazino Slots','sec.livecasino':'Kazino an dirèk',
      'sec.new':'Nouvo jwèt',
      'cat.live':'Paryaj an dirèk','cat.sports':'Paryaj espòtif','cat.casino':'Kazino',
      'cat.livecasino':'Kazino live','cat.games':'Jwèt rapid','cat.virtual':'Espò vityèl',
      'slip.title':'Koupon','slip.empty':'Koupon ou vid.','slip.single':'Senp','slip.multi':'Miltip','slip.system':'Sistèm',
      'slip.stake':'Antre mize ou','slip.win':'Gany potansyèl','slip.total':'Kòt total','slip.clear':'Retire tout',
      'slip.open':'Paryaj ouvè','slip.history':'Istorik','slip.betcode':'Jwenn Betcode',
      'hero1.k':'Nouvo jwè','hero1.t1':'Antre nan','hero1.t2':'jwèt la.',
      'hero1.p':'Paryaj espòtif, kazino anliy ak jwèt rapid — tout bagay nan yon sèl kote, nan lang ou, ak depo ki rive nan mwens pase yon minit.',
      'search.ph':'Chèche match, ekip oswa jwèt…',
      'foot.resp':'Jwèt la se pou granmoun 18 an e plis. Jwe responsab — mete limit ou epi pa janm parye lajan ou pa ka pèdi.',
      'consent.txt':'Nou sèvi ak cookies pou fè sit la mache pi byen. Ou dwe gen 18 an pou w jwe.',
      'consent.ok':'Mwen dakò','consent.no':'Esansyèl sèlman'
    },
    fr: {
      'ui.balance':'Solde','tab.sports':'Sports','tab.live':'Direct','tab.casino':'Casino','tab.games':'Jeux',
      'nav.help':'Aide / FAQ','nav.promos':'Promotions','menu.livematch':'Matchs en direct','menu.allcasino':'Tous les jeux casino','menu.casinotour':'Tournois Casino','menu.sportstour':'Tournois Sport',
      'nav.sports':'Paris Sportifs','nav.live':'En Direct','nav.casino':'Casino','nav.livecasino':'Casino Live',
      'nav.tournaments':'Tournois','nav.fastgames':'Jeux Rapides','nav.more':'PLUS','nav.home':'Accueil',
      'nav.prematch':'Pré-Match','nav.results':'Résultats','nav.calendar':'Calendrier en direct','nav.stats':'Statistiques',
      'cta.login':'Connexion','cta.register':'Inscription','cta.deposit':'Faire un dépôt','cta.betnow':'Parier maintenant',
      'cta.playnow':'Jouer maintenant','cta.seeall':'Voir tout','cta.more':'Plus','cta.close':'Fermer',
      'cta.createacct':'Créer mon compte','cta.seematches':'Voir les matchs','cta.allgames':'Tous les jeux',
      'sec.multi':'Multiple du jour','sec.jackpots':'Jackpots','sec.bgames':'Jeux de pari — Betting Games',
      'sec.suggested':'Paris suggérés','sec.leagues':'Compétitions populaires','sec.live':'En direct maintenant',
      'sec.popular':'Populaire en ce moment','sec.slots':'Machines à sous','sec.livecasino':'Casino en direct',
      'sec.new':'Nouveaux jeux',
      'cat.live':'Paris en direct','cat.sports':'Paris sportifs','cat.casino':'Casino',
      'cat.livecasino':'Casino live','cat.games':'Jeux rapides','cat.virtual':'Sports virtuels',
      'slip.title':'Coupon','slip.empty':'Votre coupon est vide.','slip.single':'Simple','slip.multi':'Multiple','slip.system':'Système',
      'slip.stake':'Entrez votre mise','slip.win':'Gain potentiel','slip.total':'Cote totale','slip.clear':'Tout retirer',
      'slip.open':'Paris ouverts','slip.history':'Historique','slip.betcode':'Rechercher un betcode',
      'hero1.k':'Nouveau joueur','hero1.t1':'Entrez dans','hero1.t2':'le jeu.',
      'hero1.p':'Paris sportifs, casino en ligne et jeux rapides — tout au même endroit, dans votre langue, avec des dépôts en moins d\'une minute.',
      'search.ph':'Rechercher un match, une équipe ou un jeu…',
      'foot.resp':'Les jeux d\'argent sont réservés aux personnes de 18 ans et plus. Jouez de manière responsable — fixez vos limites et ne misez jamais ce que vous ne pouvez pas perdre.',
      'consent.txt':'Nous utilisons des cookies pour améliorer le site. Vous devez avoir 18 ans pour jouer.',
      'consent.ok':'J\'accepte','consent.no':'Essentiels uniquement'
    },
    en: {
      'ui.balance':'Balance','tab.sports':'Sports','tab.live':'Live','tab.casino':'Casino','tab.games':'Games',
      'nav.help':'Help / FAQ','nav.promos':'Promotions','menu.livematch':'Live matches','menu.allcasino':'All casino games','menu.casinotour':'Casino tournaments','menu.sportstour':'Sports tournaments',
      'nav.sports':'Sports Betting','nav.live':'Live','nav.casino':'Casino','nav.livecasino':'Live Casino',
      'nav.tournaments':'Tournaments','nav.fastgames':'Fast Games','nav.more':'MORE','nav.home':'Home',
      'nav.prematch':'Pre-Match','nav.results':'Results','nav.calendar':'Live calendar','nav.stats':'Statistics',
      'cta.login':'Log in','cta.register':'Sign up','cta.deposit':'Make a deposit','cta.betnow':'Bet now',
      'cta.playnow':'Play now','cta.seeall':'See all','cta.more':'More','cta.close':'Close',
      'cta.createacct':'Create my account','cta.seematches':'See matches','cta.allgames':'All games',
      'sec.multi':'Multi of the day','sec.jackpots':'Jackpots','sec.bgames':'Betting Games',
      'sec.suggested':'Suggested bets','sec.leagues':'Popular competitions','sec.live':'Live right now',
      'sec.popular':'Popular now','sec.slots':'Casino Slots','sec.livecasino':'Live Casino',
      'sec.new':'New games',
      'cat.live':'Live betting','cat.sports':'Sports betting','cat.casino':'Casino',
      'cat.livecasino':'Live casino','cat.games':'Fast games','cat.virtual':'Virtual sports',
      'slip.title':'Bet slip','slip.empty':'Your bet slip is empty.','slip.single':'Single','slip.multi':'Multi','slip.system':'System',
      'slip.stake':'Enter your stake','slip.win':'Potential win','slip.total':'Total odds','slip.clear':'Clear all',
      'slip.open':'Open bets','slip.history':'History','slip.betcode':'Find a betcode',
      'hero1.k':'New player','hero1.t1':'Get in','hero1.t2':'the game.',
      'hero1.p':'Sports betting, online casino and fast games — all in one place, in your language, with deposits in under a minute.',
      'search.ph':'Search a match, team or game…',
      'foot.resp':'Gambling is for adults 18 and over. Play responsibly — set your limits and never bet money you cannot afford to lose.',
      'consent.txt':'We use cookies to make the site work better. You must be 18 to play.',
      'consent.ok':'I agree','consent.no':'Essentials only'
    },
    es: {
      'ui.balance':'Saldo','tab.sports':'Deportes','tab.live':'En vivo','tab.casino':'Casino','tab.games':'Juegos',
      'nav.help':'Ayuda / FAQ','nav.promos':'Promociones','menu.livematch':'Partidos en vivo','menu.allcasino':'Todos los juegos de casino','menu.casinotour':'Torneos de casino','menu.sportstour':'Torneos deportivos',
      'nav.sports':'Apuestas Deportivas','nav.live':'En Vivo','nav.casino':'Casino','nav.livecasino':'Casino en Vivo',
      'nav.tournaments':'Torneos','nav.fastgames':'Juegos Rápidos','nav.more':'MÁS','nav.home':'Inicio',
      'nav.prematch':'Pre-Partido','nav.results':'Resultados','nav.calendar':'Calendario en vivo','nav.stats':'Estadísticas',
      'cta.login':'Iniciar sesión','cta.register':'Registrarse','cta.deposit':'Hacer un depósito','cta.betnow':'Apostar ahora',
      'cta.playnow':'Jugar ahora','cta.seeall':'Ver todo','cta.more':'Más','cta.close':'Cerrar',
      'cta.createacct':'Crear mi cuenta','cta.seematches':'Ver los partidos','cta.allgames':'Todos los juegos',
      'sec.multi':'Combinada del día','sec.jackpots':'Botes','sec.bgames':'Juegos de apuesta — Betting Games',
      'sec.suggested':'Apuestas sugeridas','sec.leagues':'Competiciones populares','sec.live':'En vivo ahora',
      'sec.popular':'Popular ahora','sec.slots':'Tragamonedas','sec.livecasino':'Casino en vivo',
      'sec.new':'Juegos nuevos',
      'cat.live':'Apuestas en vivo','cat.sports':'Apuestas deportivas','cat.casino':'Casino',
      'cat.livecasino':'Casino en vivo','cat.games':'Juegos rápidos','cat.virtual':'Deportes virtuales',
      'slip.title':'Boleto','slip.empty':'Tu boleto está vacío.','slip.single':'Simple','slip.multi':'Combinada','slip.system':'Sistema',
      'slip.stake':'Introduce tu apuesta','slip.win':'Ganancia potencial','slip.total':'Cuota total','slip.clear':'Borrar todo',
      'slip.open':'Apuestas abiertas','slip.history':'Historial','slip.betcode':'Buscar un betcode',
      'hero1.k':'Nuevo jugador','hero1.t1':'Entra en','hero1.t2':'el juego.',
      'hero1.p':'Apuestas deportivas, casino en línea y juegos rápidos — todo en un solo lugar, en tu idioma, con depósitos en menos de un minuto.',
      'search.ph':'Buscar un partido, equipo o juego…',
      'foot.resp':'El juego es solo para mayores de 18 años. Juega con responsabilidad — fija tus límites y nunca apuestes dinero que no puedas perder.',
      'consent.txt':'Usamos cookies para mejorar el sitio. Debes tener 18 años para jugar.',
      'consent.ok':'Acepto','consent.no':'Solo esenciales'
    }
  };

  let lang = 'ht';
  try { lang = localStorage.getItem('jc_lang') || 'ht'; } catch (e) {}
  if (!DICT[lang]) lang = 'ht';

  const t = k => (DICT[lang] && DICT[lang][k]) || (DICT.ht[k]) || k;

  function apply(root) {
    const r = root || document;
    r.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    r.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    r.querySelectorAll('[data-i18n-al]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAl)); });
    document.documentElement.lang = lang === 'ht' ? 'ht' : lang;
  }
  function set(l) {
    if (!DICT[l]) return;
    lang = l;
    try { localStorage.setItem('jc_lang', l); } catch (e) {}
    apply();
    document.dispatchEvent(new CustomEvent('jc:lang', { detail: l }));
  }
  const get = () => lang;
  const label = { ht: 'Kreyòl Ayisyen', fr: 'Français', en: 'English', es: 'Español' };
  const short = { ht: 'HAT', fr: 'FRA', en: 'ENG', es: 'SPA' };

  /* Drapeaux SVG (aucune dépendance externe, nets à toute taille) */
  const FLAG = {
    ht: "<svg class='flag' viewBox='0 0 30 20' aria-hidden='true'><rect width='30' height='10' fill='%2300209F'/><rect y='10' width='30' height='10' fill='%23D21034'/></svg>",
    fr: "<svg class='flag' viewBox='0 0 30 20' aria-hidden='true'><rect width='10' height='20' fill='%23002395'/><rect x='10' width='10' height='20' fill='%23fff'/><rect x='20' width='10' height='20' fill='%23ED2939'/></svg>",
    en: "<svg class='flag' viewBox='0 0 30 20' aria-hidden='true'><rect width='30' height='20' fill='%23012169'/><path d='M0 0l30 20M30 0L0 20' stroke='%23fff' stroke-width='4'/><path d='M15 0v20M0 10h30' stroke='%23fff' stroke-width='7'/><path d='M15 0v20M0 10h30' stroke='%23C8102E' stroke-width='4'/></svg>",
    es: "<svg class='flag' viewBox='0 0 30 20' aria-hidden='true'><rect width='30' height='20' fill='%23AA151B'/><rect y='5' width='30' height='10' fill='%23F1BF00'/></svg>"
  };
  const flag = l => (FLAG[l] || FLAG.ht).replace(/%23/g, '#');

  return { t, apply, set, get, label, short, flag, DICT };
})();
