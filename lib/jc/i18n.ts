/* ==========================================================================
   JwètCash — Traduction de l'interface (v1 : français par défaut, Kreyòl)
   Seules les chaînes de navigation et de section sont traduites ; le contenu
   métier (marchés, messages) reste en Kreyòl.
   ========================================================================== */
import { emit, store } from './core';
import { FR, FR_RX } from './fr';

export type Lang = 'ht' | 'fr' | 'en' | 'es';
/** Langues proposées en v1 (en et es restent dans le dictionnaire pour la suite). */
export const LANGS: Lang[] = ['fr', 'ht'];

const DICT: Record<Lang, Record<string, string>> = {
  ht: {
    'ui.balance': 'Balans', 'tab.sports': 'Espò', 'tab.live': 'Dirèk', 'tab.games': 'Jwèt',
    'nav.home': 'Akèy', 'nav.sports': 'Espò', 'nav.football': 'Foutbòl', 'nav.tt': 'Tenis de tab', 'nav.live': 'An dirèk',
    'nav.fastgames': 'Jwèt rapid', 'nav.promos': 'Pwomosyon', 'nav.help': 'Èd',
    'cta.login': 'Konekte', 'cta.register': 'Enskri', 'cta.deposit': 'Fè yon depo', 'cta.createacct': 'Kreye kont mwen',
    'cta.seeall': 'Wè tout', 'cta.play': 'Jwe',
    'sec.live': 'An dirèk kounye a', 'sec.top': 'Gwo match', 'sec.multi': 'Miltip jounen an', 'sec.tt': 'Tenis de tab',
    'sec.games': 'Jwèt rapid', 'sec.promos': 'Pwomosyon', 'sec.comp': 'Konpetisyon popilè',
    'search.ph': 'Chèche yon match oswa yon ekip', 'foot.resp': 'Jwe yon fason responsab.',
    'consent.txt': 'Nou sèvi ak cookies pou fè sit la mache pi byen. Ou dwe gen 18 an pou w jwe.',
    'consent.ok': 'Mwen dakò', 'consent.no': 'Esansyèl sèlman',
    'theme.title': 'Aparans', 'theme.dark': 'Fonse', 'theme.light': 'Klè', 'theme.toLight': 'Pase an mòd klè', 'theme.toDark': 'Pase an mòd fonse', 'lang.title': 'Lang', 'lang.change': 'Chanje lang', 'menu.open': 'Louvri meni', 'dr.bet': 'Paryaj', 'dr.acct': 'Kont mwen', 'dr.wallet': 'Depo / Retrè', 'dr.bets': 'Istorik paryaj', 'dr.resp': 'Jwe responsab', 'dr.help': 'Sipò', 'dr.pay': 'Metòd peman', 'foot.tag': 'Paryaj foutbòl, tenis de tab ak jwèt rapid, an goud.', 'foot.contact': 'Kontakte nou', 'foot.rules': 'Règ paryaj yo', 'foot.terms': 'Tèm', 'foot.privacy': 'Konfidansyalite', 'foot.limits': 'Limit'
  },
  fr: {
    'ui.balance': 'Solde', 'tab.sports': 'Sports', 'tab.live': 'Direct', 'tab.games': 'Jeux',
    'nav.home': 'Accueil', 'nav.sports': 'Sports', 'nav.football': 'Football', 'nav.tt': 'Tennis de table', 'nav.live': 'En direct',
    'nav.fastgames': 'Jeux rapides', 'nav.promos': 'Promotions', 'nav.help': 'Aide',
    'cta.login': 'Connexion', 'cta.register': 'Inscription', 'cta.deposit': 'Faire un dépôt', 'cta.createacct': 'Créer mon compte',
    'cta.seeall': 'Voir tout', 'cta.play': 'Jouer',
    'sec.live': 'En direct maintenant', 'sec.top': 'Grands matchs', 'sec.multi': 'Combiné du jour', 'sec.tt': 'Tennis de table',
    'sec.games': 'Jeux rapides', 'sec.promos': 'Promotions', 'sec.comp': 'Compétitions populaires',
    'search.ph': 'Chercher un match ou une équipe', 'foot.resp': 'Jouez de façon responsable.',
    'consent.txt': 'Nous utilisons des cookies pour améliorer le site. Vous devez avoir 18 ans pour jouer.',
    'consent.ok': "J’accepte", 'consent.no': 'Essentiels uniquement',
    'theme.title': 'Apparence', 'theme.dark': 'Sombre', 'theme.light': 'Clair', 'theme.toLight': 'Passer en mode clair', 'theme.toDark': 'Passer en mode sombre', 'lang.title': 'Langue', 'lang.change': 'Changer de langue', 'menu.open': 'Ouvrir le menu', 'dr.bet': 'Paris', 'dr.acct': 'Mon compte', 'dr.wallet': 'Dépôt / Retrait', 'dr.bets': 'Historique des paris', 'dr.resp': 'Jeu responsable', 'dr.help': 'Assistance', 'dr.pay': 'Moyens de paiement', 'foot.tag': 'Paris sur le football et le tennis de table, jeux rapides, en gourdes.', 'foot.contact': 'Nous contacter', 'foot.rules': 'Règles des paris', 'foot.terms': 'Conditions', 'foot.privacy': 'Confidentialité', 'foot.limits': 'Limites'
  },
  en: {
    'ui.balance': 'Balance', 'tab.sports': 'Sports', 'tab.live': 'Live', 'tab.games': 'Games',
    'nav.home': 'Home', 'nav.sports': 'Sports', 'nav.football': 'Football', 'nav.tt': 'Table tennis', 'nav.live': 'Live',
    'nav.fastgames': 'Fast games', 'nav.promos': 'Promotions', 'nav.help': 'Help',
    'cta.login': 'Log in', 'cta.register': 'Sign up', 'cta.deposit': 'Make a deposit', 'cta.createacct': 'Create my account',
    'cta.seeall': 'See all', 'cta.play': 'Play',
    'sec.live': 'Live now', 'sec.top': 'Big matches', 'sec.multi': 'Multi of the day', 'sec.tt': 'Table tennis',
    'sec.games': 'Fast games', 'sec.promos': 'Promotions', 'sec.comp': 'Popular competitions',
    'search.ph': 'Search a match or a team', 'foot.resp': 'Play responsibly.',
    'consent.txt': 'We use cookies to make the site work better. You must be 18 to play.',
    'consent.ok': 'I agree', 'consent.no': 'Essentials only'
  },
  es: {
    'ui.balance': 'Saldo', 'tab.sports': 'Deportes', 'tab.live': 'En vivo', 'tab.games': 'Juegos',
    'nav.home': 'Inicio', 'nav.sports': 'Deportes', 'nav.football': 'Fútbol', 'nav.tt': 'Tenis de mesa', 'nav.live': 'En vivo',
    'nav.fastgames': 'Juegos rápidos', 'nav.promos': 'Promociones', 'nav.help': 'Ayuda',
    'cta.login': 'Iniciar sesión', 'cta.register': 'Registrarse', 'cta.deposit': 'Hacer un depósito', 'cta.createacct': 'Crear mi cuenta',
    'cta.seeall': 'Ver todo', 'cta.play': 'Jugar',
    'sec.live': 'En vivo ahora', 'sec.top': 'Grandes partidos', 'sec.multi': 'Combinada del día', 'sec.tt': 'Tenis de mesa',
    'sec.games': 'Juegos rápidos', 'sec.promos': 'Promociones', 'sec.comp': 'Competiciones populares',
    'search.ph': 'Buscar un partido o un equipo', 'foot.resp': 'Juega con responsabilidad.',
    'consent.txt': 'Usamos cookies para mejorar el sitio. Debes tener 18 años para jugar.',
    'consent.ok': 'Acepto', 'consent.no': 'Solo esenciales'
  }
};

let lang: Lang = 'fr';
let loaded = false;

export function loadLang() {
  if (loaded) return; loaded = true;
  const l = store.raw('jc_lang') as Lang | null;
  lang = l && LANGS.includes(l) ? l : 'fr';
  document.documentElement.lang = lang;
}
export const t = (k: string) => DICT[lang][k] || DICT.fr[k] || DICT.ht[k] || k;
export const getLang = () => lang;

/** Traduit un texte écrit en Kreyòl (la source) vers la langue active.
    Français : table exacte (lib/jc/fr.ts), sinon motifs (« Plis 2.5 » → « Plus de 2.5 »).
    `{nom}` est remplacé par v.nom après traduction. Appeler au rendu, jamais au chargement d'un module. */
export function k(s: string, v?: Record<string, string | number>): string {
  // « texte@contexte » : même mot kreyòl, sens différents en français (Anile = Annuler / Annulé).
  const at = s.indexOf('@');
  let out = at > 0 ? s.slice(0, at) : s;
  if (lang === 'fr' && s) {
    const f = FR[s];
    if (f !== undefined) out = f;
    else for (const [rx, rep] of FR_RX) out = out.replace(rx, rep);
  }
  return v ? out.replace(/\{(\w+)\}/g, (m, n: string) => (n in v ? String(v[n]) : m)) : out;
}
export function setLang(l: Lang) {
  if (!LANGS.includes(l)) return;
  lang = l;
  store.setRaw('jc_lang', l);
  document.documentElement.lang = l;
  emit('lang', l);
}
export const LABEL: Record<Lang, string> = { ht: 'Kreyòl Ayisyen', fr: 'Français', en: 'English', es: 'Español' };
export const SHORT: Record<Lang, string> = { ht: 'KR', fr: 'FR', en: 'EN', es: 'ES' };
export const CHANGED: Record<Lang, string> = { ht: 'Lang lan chanje.', fr: 'Langue changée.', en: 'Language changed.', es: 'Idioma cambiado.' };
