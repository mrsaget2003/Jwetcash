/* ==========================================================================
   JwètCash — Contenu éditorial (jeux du lancement, promotions, messages)
   Les matchs et les cotes viennent de sportsbook.ts. À remplacer par les
   appels API (CMS des promos, historique du compte).
   ========================================================================== */

/** `img` : bouton image dans public/images/jeux (visuel d'attente, remplaçable par un fichier du même nom). */
export interface GameInfo { id: 'crash' | 'mines' | 'dice'; name: string; icon: string; img: string; rtp: string; desc: string }
export interface Promo { id: string; badge: string; img: string; title: string; desc: string; cta: string; act: 'deposit' | 'sports' }

export const GAMES: GameInfo[] = [
  { id: 'crash', name: 'Avyatè',     icon: 'jc-avyate', img: 'avyate',     rtp: '97 %',
    desc: 'Avyon an dekole, miltiplikatè a monte. Kach avan li vole ale.' },
  { id: 'mines', name: 'Min Dyaman', icon: 'bx bxs-diamond', img: 'min-dyaman', rtp: '97 %',
    desc: '25 kazye, 3 bonm. Chak dyaman monte gany lan. Kach lè ou vle.' },
  { id: 'dice',  name: 'Dè Rapid',   icon: 'bx bxs-dice-5', img: 'de-rapid',   rtp: '95,8 %',
    desc: 'Parye sou sòm de dè : mwens pase 7, egzakteman 7 oswa plis pase 7.' }
];

/* Promotions. `img` = bannière de public/images/banner (vide → carte sans image).
   Les montants sont des règles métier à valider avant la mise en ligne. */
export const PROMOS: Promo[] = [
  { id: 'depo', badge: 'Chak jou', img: 'banner/bonis-premye-depo.webp',
    title: 'Bonis sou premye depo jounen an',
    desc: 'Premye depo ou fè chak jou ba w 10 % an bonis, jiska 2 500 G. Bonis la kredite sou balans bonis ou.',
    cta: 'Fè yon depo', act: 'deposit' },
  { id: 'lig8', badge: 'Paryaj gratis', img: 'banner/8-lig-paryaj-gratis.webp',
    title: 'Paryaj gratis sou 8 pi gwo lig yo',
    desc: 'Parye omwen 500 G (kòt 1.50 oswa plis) sou yon match Ligue des Champions, Europa, Conference, Premier League, LaLiga, Serie A, Bundesliga oswa Ligue 1 : ou jwenn yon paryaj gratis 250 G.',
    cta: 'Wè match yo', act: 'sports' },
  { id: 'miltip', badge: 'Miltip', img: '',
    title: 'Jiska 20 % bonis sou koupon miltip',
    desc: '2 seleksyon : +5 % · 3 : +7 % · 4 : +10 % · 6 : +12 % · 8 : +15 % · 10 ak plis : +20 %. Chak kòt dwe 1.30 oswa plis.',
    cta: 'Fè yon miltip', act: 'sports' }
];

export const MESSAGES = [
  { t: 'Byenveni sou JwètCash', d: 'Jodi a', p: 'Foutbòl, tenis de tab ak jwèt rapid, ak yon sèl kont.' }
];
