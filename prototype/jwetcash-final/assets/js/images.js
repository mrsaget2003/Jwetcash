/* ==========================================================================
   JwètCash — Banque d'images (Unsplash)
   Toutes les photos passent par le CDN Unsplash avec auto-format (WebP/AVIF),
   recadrage et qualité adaptés — et chaque emplacement a un dégradé de repli
   si l'image ne charge pas (réseau lent, mode économie de données).
   ========================================================================== */
window.JC_IMG = (function () {

  const BASE = 'https://images.unsplash.com/';

  /** Construit une URL responsive. w = largeur, h = hauteur (optionnelle), q = qualité */
  function u(id, w, h, q) {
    const p = ['auto=format', 'fit=crop', 'w=' + (w || 800), 'q=' + (q || 68)];
    if (h) p.push('h=' + h);
    return BASE + id + '?' + p.join('&');
  }
  /** srcset 1x/2x pour les écrans mobiles haute densité */
  function srcset(id, w, h, q) {
    return `${u(id, w, h, q)} 1x, ${u(id, w * 2, h ? h * 2 : null, (q || 68) - 10)} 2x`;
  }

  const ID = {
    hero:  ['photo-1545525201-e1a5a2a18293', 'photo-1599038988300-2e3f04d87f8b', 'photo-1605590427165-3884d6aa6731'],
    promo: 'photo-1544367946-af49aa3a7b86',
    cats: {
      live:       'photo-1629217855633-79a6925d6c47',
      sports:     'photo-1544366981-43d8d59eeba9',
      casino:     'photo-1604028296525-8304e1a4969f',
      livecasino: 'photo-1550665268-bff203391cfe',
      games:      'photo-1614851099511-773084f6911d',
      virtual:    'photo-1560585810-44ce3741dd3b'
    },
    bgames: {
      avyate: 'photo-1570710891163-6d3b5c47248b',
      wou:    'photo-1579807812102-de72777de4af',
      mine:   'photo-1635776063043-ab23b4c226f6',
      plinko: 'photo-1688494930098-e88c53c26e3a',
      dice:   'photo-1509478861672-91e9a2f90c04',
      keno:   'photo-1614852206732-6728910dc175',
      crash:  'photo-1499063078284-f78f7d89616a',
      balon:  'photo-1530545124313-ce5e8eae55af'
    },
    jackpot: ['photo-1586974710160-55f48f417990', 'photo-1624365169106-1f1f4cd65c91'],
    // Visuels de vignettes de jeu (abstrait / néon / casino)
    tiles: [
      'photo-1614851099511-773084f6911d', 'photo-1635776063043-ab23b4c226f6',
      'photo-1688494930098-e88c53c26e3a', 'photo-1566410824233-a8011929225c',
      'photo-1614852206732-6728910dc175', 'photo-1614850523459-c2f4c699c52e',
      'photo-1579547621244-c07e55dcb856', 'photo-1620641788421-7a1c342ea42e',
      'photo-1647346425804-34383b95644b', 'photo-1658660854207-8886b1d69bb8',
      'photo-1635776062127-d379bfcba9f8', 'photo-1659469377768-4f42f2f091c5',
      'photo-1654198340681-a2e0fc449f1b', 'photo-1607939905392-f562558e9542',
      'photo-1663110094638-0d4abe240fb6', 'photo-1665340141992-f752117140cd',
      'photo-1527406039119-567aa5c2e702', 'photo-1599579887642-9821ebe3c79a',
      'photo-1614907691085-f20a15126024', 'photo-1511965897574-f6fc86cf3474',
      'photo-1589180176337-503fed4bcfe0', 'photo-1550565118-3a14e8d0386f',
      'photo-1624365168012-7ed139887755', 'photo-1552984418-b55abf780dd4'
    ],
    leagues: [
      'photo-1544366981-43d8d59eeba9', 'photo-1545525201-e1a5a2a18293',
      'photo-1629217855633-79a6925d6c47', 'photo-1544367946-af49aa3a7b86',
      'photo-1698036935244-8315aa4597a4', 'photo-1631379878812-4e947aa11143'
    ]
  };

  /**
   * Balise <img> prête à l'emploi : dimensions réservées (anti-CLS),
   * chargement différé, décodage asynchrone et repli en cas d'erreur.
   */
  function img(id, w, h, alt, cls, eager) {
    return `<img class="media-img ${cls || ''}" src="${u(id, w, h)}" srcset="${srcset(id, w, h)}"
      width="${w}" height="${h || Math.round(w * 0.62)}" alt="${alt || ''}"
      loading="${eager ? 'eager' : 'lazy'}" decoding="async"
      onload="this.classList.add('is-ready')" onerror="this.closest('.media')&&this.closest('.media').classList.add('no-img');this.remove()">`;
  }

  const tile = i => ID.tiles[i % ID.tiles.length];

  return { u, srcset, img, ID, tile };
})();
