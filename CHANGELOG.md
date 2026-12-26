# Changelog — JwètCash

## [Non publié] — Refonte du prototype (déc. 2026)

### Barre du bas, connexion, états vides, relecture des textes (déc. 2026)
- **Barre du bas** : Menu · Top paris · Direct · Aviateur · Mes paris. Plus de trait au-dessus de l'onglet actif : son icône passe dans une pastille squircle teintée d'orange, icône et libellé en orange. Fond légèrement translucide (opaque si « réduire la transparence »). Le point du direct et le compteur de paris se posent sur la pastille. La bande bureau dit aussi « Top paris » au lieu de « Populaires ».
- **Connexion / inscription** : les onglets servent de titre (le titre répété au-dessus est retiré), segmenté pleine largeur sans trait dessous ; icônes décoratives des champs retirées ; « Mot de passe oublié ? » sur la ligne du libellé ; l'œil du mot de passe devient un vrai bouton (40 px) ; code promo replié derrière « J'ai un code promo » ; le champ « Téléphone ou e-mail » n'impose plus le clavier numérique (on peut taper un e-mail).
- **États vides** : une icône 3D (`public/images/empty/`, WebP 192 px, 6–10 Ko) au lieu de l'icône grise : coupon vide, paris en cours, historique, transactions, favoris, recherche sans résultat (sports, FAQ), aucun match programmé, page introuvable. Script : `docs/assets-src/empty/make-empty-icons.py`. Composant `EmptyArt`.
- **Textes** : tirets cadratins remplacés par des phrases (limites, assistance, retrait, jeux, QuickBet, favoris) ; « Saisissez » partout au lieu d'un mélange saisissez / entrez ; « combinés » au lieu de « multiples » ; « Pariez » au lieu de « Misez » ; apostrophe typographique (’) dans tout le français ; « Le mot de passe compte au moins… » corrigé ; « un betcode qu'un ami a partagé avec vous » ; coupon vide : « Choisissez une cote » au lieu de « Votre coupon est vide » ; 404 sans la phrase qui répétait le bouton. Kreyòl : « Balans ensifizan » (au lieu de « Solde »), « mize » partout dans la FAQ. Textes de vérification d'identité orphelins retirés de `fr.ts`.

### Jeux rapides en boutons image, catégorie unique (déc. 2026)
- **Bande des catégories** : les trois jeux (Avyatè, Min Dyaman, Dè Rapid) laissent la place à une seule entrée « Jeux rapides » → `/games` (icône manette). Même chose sur les tuiles mobiles. Les jeux restent accessibles un par un depuis le menu, le pied de page et la barre du bas (Avyatè). Casino et virtuel restent hors périmètre : pas d'entrée tant qu'il n'y a rien derrière.
- **Section « Jeux rapides » de l'accueil** : boutons image comme les championnats (840 × 512), nom et RTP posés sur un fondu, repli en icône si l'image manque. Les cartes à description sont retirées (la description vit sur la page du jeu). Trois colonnes sur bureau ; sous 720 px, Avyatè en pleine largeur puis deux colonnes.
- **Visuels d'attente** (`public/images/jeux/`, 9–11 Ko chacun) composés à partir de nos icônes 3D et de la charte : fusée sur la courbe du multiplicateur, grille de 25 cases et diamant, deux dés 5 + 2. Script : `docs/assets-src/jeux/make-placeholders.py`. Aucune image d'un autre site ; les captures d'étude restent dans `docs/research/`.

### Catégories en bande, squircles partout, FAQ (déc. 2026)
- **Bureau (≥ 1024 px)** : une bande de catégories sous la barre du haut, icône + libellé : Populaires · Sports · Direct (compteur) · Avyatè · Min Dyaman · Dè Rapid · Promotions · FAQ, active soulignée en sarcelle ; « Mes paris » et la langue à droite. La barre du haut garde logo · recherche (champ toujours visible, résultats sous le champ) · thème · solde ou connexion. Les colonnes collantes tiennent compte de la bande (`--h-cat`). Entre 1024 et 1279 px la bande garde les libellés et masque les icônes.
- **Mobile (≤ 1023 px)** : sous la bannière d'accueil, des tuiles carrées icône au-dessus du libellé (Tous les sports, Direct, Avyatè, Min Dyaman, Dè Rapid, Promotions, FAQ) qui défilent, avec un chevron qui avance d'un écran ; elles remplacent les pastilles. Le tiroir et le pied de page gagnent un lien FAQ.
- **Squircles** : tous les rayons passent en `corner-shape: squircle` (pastilles, compteurs, drapeaux, avatar, bouton de dépôt, interrupteur, barre du bonus, soulignés de nav). Seuls les points de direct (6 px) restent ronds. Safari et Firefox ne gèrent pas encore `corner-shape` : ils affichent un arrondi classique.
- **FAQ** (`/faq`) : recherche puis quatre groupes (Compte, Argent, Paris, Jeux), 17 questions écrites comme le joueur les pose. Les montants viennent des réglages admin ; les délais inconnus (dépôt non crédité, retrait) s'affichent « à définir » en surligné. Bloc « Contacter l'assistance » en bas.

### Bannières plus basses, bandeau du coupon (déc. 2026)
- **Bannières** : hauteur ramenée de ~490 px à 208–300 px (16:10 sur mobile). Un fondu sombre en bas porte le titre, la phrase et le bouton ; plus de barre séparée sous l'image. Les bannières sans visuel gardent l'icône en grand à droite.
- **Bandeau flottant du coupon** (≤ 1180 px) à la place du bouton rond : nombre de sélections, « Coupon · n sélection(s) », gain possible (ou cote totale tant que la mise est vide). Il apparaît à la première sélection ; la feuille du coupon ne s'ouvre plus toute seule.
- **Bonus multiple** : « Encore N sélection(s) (cote 1,30 ou plus) pour +X % » avec une barre de progression vers le palier suivant, calculée sur l'échelle en vigueur (réglage admin).
- Coupon vide : le bouton « Parier maintenant » désactivé est retiré (l'état vide dit déjà quoi faire). Cotes du coupon avec virgule en français.

### Orientation Paryaj Lakay, réglages admin, sans KYC (déc. 2026)
- **Barre du bas** : Menu · Populaires · Direct · Avyatè · Mes paris. « Menu » ouvre le tiroir, refait en grille de tuiles (Football, Tennis de table, Direct, Avyatè, Min Dyaman, Dè Rapid) puis « Compétitions populaires » ; la barre reste visible au-dessus du voile pour le refermer. Le bouton burger de la barre du haut est retiré (doublon). Nav bureau : Populaires · Sports · Direct · Jeux · Mes paris.
- **Cotes en deux parties** : l'issue à gauche (1 · X · 2, 1X…, « + 2,5 »), la cote à droite dans un bloc foncé, une barre de 2 px dessous = probabilité implicite du marché (annoncée aux lecteurs d'écran et au survol). Cadenas quand le marché est fermé. Virgule décimale en français (2,15). La barre de compétition porte le nom du marché au lieu de « 1 X 2 ». Sous 520 px de bloc, les cotes passent sous les équipes en pleine largeur. Lignes alternées au lieu de filets.
- **Compétitions populaires** : l'écusson est le bouton (plus de carte autour), nom en légende ; Ligue des Champions ajoutée.
- **Vérification d'identité retirée** : plus de seuil de retrait lié à une pièce, plus de vue « Vérification », d'alerte ni de notification associée.
- **Réglages pilotés par l'admin** (`lib/jc/settings.ts`) : montants (dépôt, retrait, coupon, jeux, gain max, cote mini, échelle du bonus multiple), moyens de paiement actifs, frais de dépôt, crédit automatique, horaires du support et assistant IA. `applySettings()` valide et applique sans recharger ; `LIMITS` n'est plus figé et tous les textes (dépôt, coupon, promo multiple, support) lisent la valeur en vigueur.
- Coupon : onglet « Historique » retiré (il vit dans « Mes paris »).
- Correctif : en thème clair, la minute du direct dans une ligne de match était blanche sur blanc.

### Icônes maison, squircles, valeurs validées (déc. 2026)
- **Icônes maison** (`public/images/icons/`) en masque CSS : elles prennent la couleur du texte, donc l'état actif (sarcelle) et les deux thèmes. Nav et onglets : Sports, Direct, Jeux (avion Avyatè), Historique ; menu mobile ; football et tennis de table partout (onglets, barre latérale, tiroir, coupon, recherche) ; titres d'accueil (direct, grands matchs, tennis de table).
- **Écussons de compétition** à côté du nom (Ligue 1, LaLiga, Bundesliga, Premier League), drapeau sinon. Nouveaux drapeaux ronds (Allemagne branché, 18 autres prêts).
- **Compétitions populaires** : visuel puis nom en dessous (plus de texte posé sur l'image) ; visuels convertis en WebP (~35 Ko au lieu de ~1,4 Mo). Ligue des Champions : visuel à fournir.
- **Squircles** : `corner-shape: squircle` sur chaque arrondi de la charte, rayons agrandis quand le navigateur le gère ; arrondi simple sinon. Les objets ronds restent ronds.
- Valeurs validées : dépôt 25 à 50 000 G sans frais, retrait 25 G minimum et 50 000 G par jour, mise du coupon 10 à 25 000 G, moyens MonCash et NatCash (carte et virement retirés), assistance 24/7 avec assistant IA.
- Originaux des visuels déplacés dans `docs/assets-src/` (hors de `public/`).

### Navigation à 5, skills de parcours, recherche hors du dépôt (déc. 2026)
- **5e entrée « Historique »** (Kreyòl « Istorik ») dans la nav bureau et la barre d'onglets mobile : ouvre l'historique des paris du compte ; un invité est invité à se connecter. Pastille orange = nombre de paris sportifs en cours.
- **Captures de concurrents déplacées** de `public/images/_trash-source/` vers `docs/research/concurrents/` : elles ne sont plus servies par le site. `docs/research/` et l'ancien chemin sont dans `.gitignore`.
- **3 skills ajoutés** dans `.claude/skills/` : `jwetcash-ui-paryajlakay` (sports, coupon, dépôt, FAQ), `jwetcash-ui-paryajpam` (jeux rapides, équité), `jwetcash-ui-goalcash` (suivi de pari, cash-out, direct). Adaptés à notre charte (ardoise, orange, sarcelle, DM Sans + Poppins) ; la palette et les polices du kit d'origine sont refusées. Leurs tests (`scripts/*.test.ts`) passent : jeux 8/8, coupon 4/4, cash-out 5/5.
- **`CLAUDE.md` à la racine** : règles du projet, dont la règle n° 2 tranchée (une seule identité, la charte officielle).
- `tsconfig.json` exclut `docs/research` et `.claude`.
- Direction des jeux : scène 3D Three.js (modèles Blender en glTF) avec repli 2D automatique (pas de WebGL, image saccadée, mouvement réduit, appareil modeste ou choix de la personne). La scène affiche le résultat du moteur, elle ne le décide pas.

### Site entièrement en français, colonnes latérales fixes (déc. 2026)
- **Tout le contenu passe en français** quand la langue est FR (défaut) : coupon, sports et fiche match, marchés et choix, accueil, jeux rapides, compte (KYC, retraits, limites, réglages), fenêtres (connexion, inscription, dépôt, betcode, assistance), notifications, messages d'erreur, pages et métadonnées. Le Kreyòl reste disponible et complet.
- Méthode : `k(texteKreyòl, vars?)` dans `lib/jc/i18n.ts`. Le Kreyòl est le texte source ; le français vient de `lib/jc/fr.ts` (table exacte, puis motifs pour les textes calculés : « Plis 2.5 », régions, jours, montants). Suffixe `@contexte` quand un même mot a deux sens (« Anile » → Annuler / Annulé). Les données de `lib/` restent en Kreyòl et sont traduites à l'affichage.
- **Menu des sports (gauche) et coupon (droite) fixes** pendant le défilement (≥ 1024 px et ≥ 1180 px), chacun avec son propre défilement interne. Correctif : `overflow-x: clip` au lieu de `hidden` sur `html, body`, qui empêchait `position: sticky`.
- Libellés courts dans les lignes de match (« Auj. », « 1re MT ») pour éviter les coupures.
- À faire : les bannières d'accueil ont leur texte Kreyòl dans l'image ; il faut une version française de chaque visuel.

### Navigation, langue, thème, sports par continent (déc. 2026)
- Nav : **Akèy · Espò · Dirèk · Jwèt** (bureau) et les mêmes 4 onglets en bas sur mobile (point sarcelle sur Dirèk quand un match est en cours). Pwomosyon reste dans le tiroir et le pied de page.
- Langue : **français par défaut**, Kreyòl au choix (v1). Sélecteur [drapeau][FR/KR] dans la barre du haut, le tiroir et les paramètres du compte. Les textes du chrome (tiroir, pied de page) passent par `t()`.
- **Thème clair** en plus du sombre (défaut) : bouton lune / soleil (bureau), choix dans le tiroir et les paramètres ; mémorisé (`jc_theme`), appliqué avant le premier rendu. Le chrome et les cartes sur image restent ardoise.
- Espò : ligues **classées par continent** (Ewòp, Amerik, Entènasyonal) avec drapeaux ronds, dans la barre latérale et le tableau.
- Drapeaux : `public/images/flags/` (ht, fr, es, en-us) ; les autres pays en SVG rond intégré en attendant les fichiers.
- Pied de page : logos des moyens de paiement (MonCash, NatCash, Mastercard, Sogebank, Wise).
- Mobile = app : barre de 56 px, pas de pied de page (tout passe dans le tiroir), onglets avec zone sûre.
- Accueil : section Pwomosyon retirée ; nouvelle rangée **Konpetisyon popilè** (images `public/images/championnat/`, restaurées depuis git).

### Passage à 100 % Next.js (déc. 2026)
- Le prototype HTML/CSS/JS est traduit en app Next.js (App Router, React 19, TypeScript strict) : mêmes balises, mêmes classes CSS, même rendu (captures identiques au pixel à 390 et 1440 px).
- Pages : `/`, `/sports`, `/live`, `/games`, `/promotions` et une page 404. L'URL porte l'état : `?sport=tt`, `?lg=`, `?m=` (fiche match), `?g=crash|mines|dice`.
- Logique métier portée en TypeScript dans `lib/jc/` (portefeuille et grand livre, cotes et direct, coupon Senp/Miltip/Sistèm, règlement, cash-out, KYC, retraits, manches des jeux avec preuve d'équité). Rien ne touche `window` au chargement ; tout démarre une fois dans le navigateur.
- Interface en composants React dans `components/jc/` ; le site s'affiche côté navigateur (`use(browser())`), car solde, coupon et session vivent dans `localStorage` en attendant Supabase / Convex.
- CSS et polices déplacées dans `styles/` (Font Awesome réduit aux fichiers woff2 présents).
- Retiré : `app/[[...path]]/route.ts`, qui servait les fichiers du prototype, puis le dossier `prototype/` lui-même (y compris `jwetcash.html` et `build-single.js`).

### Périmètre de lancement
- Foutbòl, An dirèk (live), Tenis de tab, et trois jeux rapides : **Avyatè** (mis en avant), **Min Dyaman**, **Dè Rapid**.
- Tout le reste passe dans la feuille de route (voir plus bas).

### Interface
- Charte officielle appliquée partout : fond `#131A22`, accent orange `#E8491C`, teal `#2E9C94` pour l'actif et le live, DM Sans + Poppins, logo officiel.
- Nouvel en-tête sur une seule ligne : logo, puis Akèy · Espò · An dirèk · Jwèt rapid · Pwomosyon (icônes Font Awesome, soulignement teal), recherche, langue, Konekte / Enskri. Une fois connecté : solde, notifications, compte.
- Nouveau pied de page sobre : marque, 3 colonnes de liens, moyens de paiement, mention 18+ et liens légaux.
- Nouvel accueil : bannières, boutons-images de catégories et de championnats (tirés de `public/images`, remplaçables), live, gros matchs, Miltip jounen an, Tenis de tab, jeux rapides, promos.
- Barre d'onglets mobile : Akèy, Espò, Dirèk, Avyatè, Jwèt (remplacée depuis par 4 onglets, voir plus haut). Le bouton coupon est masqué sur les jeux rapides.
- Responsive vérifié de 320 à 1600 px, sans défilement horizontal.
- Tout texte visible qui parlait de « démo » ou de prototype a été retiré.

### Passe « unslop » (déc. 2026)
- Logo de la barre du haut, du tiroir et du pied de page : image officielle `public/_logo/PNG/full-logo-accent-transparent.png` (et `logo-accent-transparent.png` sur mobile), détourée et réduite dans `public/_logo/web/`. La police Nura, qui ne servait qu'au logo recomposé, est retirée.
- Icônes : Font Awesome + Boxicons pleines (accueil, manette, cadeau, avion, diamant, dé, portefeuille, cloche, trophée, reçu, compte). Font Awesome garde le foot, le tenis de tab, le direct et les icônes d'interface. Boxicons est vendorisé en sous-ensemble (`prototype/assets/vendor/boxicons/`).
- Libellés en casse de phrase (marchés, badges, bouton « Parye kounye a »), rien sous 11 px, graisses plafonnées à 600 pour l'interface.
- Retirés : sous-titres qui répétaient les onglets, icônes doublant les titres de section, flèche après « Wè tout », filets de la barre latérale, barres colorées à gauche des toasts et des promos, slogan du pied de page, point animé du compteur de la nav.
- Onglets du coupon : icône + mot (Koupon, Ouvè, Istorik).

### Alignement sur l'identité officielle (déc. 2026)
- Typographie de `docs/JwetCash - VISUAL IDENTITY.md` : Poppins SemiBold pour les titres et accroches seulement ; DM Sans Regular/Medium pour l'interface ; cotes, scores et montants en DM Sans Medium à chiffres tabulaires (ils étaient en Poppins). Poppins Bold n'est plus chargée.
- Rayons de `style.css` (4 / 8 / 12 / 16 px), voiles des cartes en ardoise `#131A22` (plus de bleu marine hérité), avatar en aplat sarcelle, variantes `-hover` pour la marque, les liens et l'alerte, contrôles de 44 px sur écran tactile, pied de page sans filet.
- Boutons image Tenis de tab et Avyatè : carte de remplacement au même cadre que les visuels, tant que `tenis-de-tab.webp` et `avyate.webp` manquent.
- Pages multiples : chaque CSS/JS est appelé avec `?v=<empreinte>` (mis à jour par `node prototype/build-single.js`), le navigateur ne sert plus de fichier périmé.
- Une seule interface : `npm run dev` sert le prototype (`app/[[...path]]/route.ts` : `/`, `/sports`, `/assets/…`, `/public/…`, sans cache). L'ancienne interface React (`app/page.tsx`, `app/[section]`, `components/`, `lib/demo-data.ts`), d'une autre direction visuelle, est retirée (récupérable dans le commit `c48d29a`).
- Une seule identité dans le code : les noms hérités de l'ancienne charte or / corail / bleu électrique sont traduits — `--jc-accent`, `--jc-brand`, `--jc-link`, `--jc-alert` (+ `-hover`), classes `.btn-accent`, `.btn-brand`, `.btn-link`, `.btn-alert`, `.badge-accent`, `.text-accent`… Tous dérivent des `--color-*` de `style.css`.
- `docs/specs/JwetCash - DESIGN.md` réécrit sur l'identité officielle (palette, Poppins SemiBold + DM Sans, rayons 4/8/12/16, composants, implémentation) ; `Tasks.md` et le skill `jwetcash-ui` alignés.

### Logique métier
- Session invité / membre : parier, QuickBet, jeux et opérations de compte demandent une connexion.
- Connexion : téléphone haïtien (`+509`) ou e-mail, mot de passe d'au moins 8 caractères.
- Dépôt de 100 à 250 000 G, avec plafond journalier. Bonus de premier dépôt du jour : 10 %, plafonné à 2 500 G, versé sur un solde bonus séparé.
- Miltip jounen an : 4 matchs de foot du jour ou du lendemain, ligues différentes, cote favorite entre 1,30 et 2,30, chargés en un clic dans le coupon.
- Cote rejouée au moment de parier (`JC_SB.quote`). Si elle a bougé, le pari est bloqué.

### Tableau de paris et moteur métier (23 déc. 2026)
**Interface**
- Accueil, Espò et An dirèk passent en **tableau de paris** : sports et ligues à gauche, matchs en lignes groupées par ligue avec colonnes 1 / X / 2 (puis 1X / 12 / X2 et Total gòl sur grand écran), coupon à droite. Les colonnes se replient selon la largeur du bloc (requêtes de conteneur 860 / 660 / 460 px).
- Le direct se lit comme un tableau de score : minute en sarcelle, score à côté des équipes, cotes qui montent ▲ / baissent ▼, match terminé grisé ; une ligne est mise à jour sur place sans redessiner la page.
- Catégories et championnats deviennent des **pastilles** (icône + libellé + compteur). Les images ne servent plus qu'aux bannières promo, dont le texte et le bouton passent dans une barre sous l'image.
- Coupon : onglets Ouvè / Istorik avec cartes de pari (sélections, statut, score), bouton **Kachout** et confirmation en ligne.
- Compte : vues Retrè (chiffres clés, mises encore à jouer, retraits en cours annulables), Verifikasyon et Tranzaksyon (journal des mouvements).
- Jeux rapides : panneau « Jwèt ekitab » (empreinte SHA-256 annoncée avant la manche, graine révélée après, bouton de vérification) ; la griye Min Dyaman n'est plus coupée.
- Favicon (logo JC) sur les pages et dans la version un seul fichier ; pastille de l'indicateur Next.js retirée (`devIndicators: false`).

**Logique métier** (`prototype/assets/js/engine.js`, `wallet.js`)
- **Journal des mouvements** : chaque dépôt, mise, gain, remboursement, cash-out, retrait et jeu est enregistré avec le solde après coup (400 dernières lignes).
- **Mises à jouer** : un dépôt doit être misé une fois avant un retrait.
- **Matchs réels dans le temps** : coup d'envoi daté (jamais moins de 10 min à l'avance), plus de pari une fois le match commencé ; le direct est persistant, rattrape le temps passé onglet fermé et remplace un match terminé par un nouveau au bout d'une minute.
- **Règlement des paris** : résultat déterministe de chaque match, puis tous les marchés réglés (gagné / perdu / annulé) — résultat, double chance, total de buts, handicap, score exact, mi-temps, premier but, prochain but, corners, cartons, tirs cadrés ; tenis de tab : vainqueur, points, sets, set N, prochain point. Combiné perdu dès qu'une sélection perd, sélection annulée comptée à 1,00, bonus recalculé, gain plafonné, crédit automatique.
- **Cash-out** sur simples et combinés : valeur = cotes jouées / cotes actuelles × 95 %, suspendu quand un marché est fermé, refusé si la valeur a baissé depuis l'affichage.
- **Retraits** MonCash / NatCash / virement : minimum 500 G, plafond 100 000 G par jour, 3 retraits en attente au plus, numéro haïtien ou compte valide, vérification d'identité exigée à partir de 5 000 G (ou 20 000 G cumulés), annulation remboursée.
- **Vérification d'identité** : CIN (10 chiffres), NIF ou passeport, nom et prénom, 18 ans minimum ; dossier en attente puis validé.
- **Jeux rapides intégrés** : chaque manche débite, s'enregistre et se règle par le moteur (`ROUNDS`) ; tirages issus de SHA-256(graine serveur : graine client : nonce) ; une manche abandonnée est remboursée.

**Nettoyage**
- Retirés : boutons image de catégories et championnats (`public/images/btn/`), bannières `bonis-miltip`, `bonis-kazino-wikenn`, `_ref-golcash-fidelite`, dossiers vides `public/images/asset-1` et `public/logo`, ~160 règles CSS mortes (cartes de match, anciens tableaux, boutons image), dépendance `@tabler/icons-react`, faux historique de paris de `data.js`.
- Gardés volontairement : `public/fonts/Nura` (police des SVG du logo), `public/mockup-images` et `public/_logo` (kit de marque).

### Supprimé
- Casino (page, script, bannières), Wou Chans, Keno, Plinko, jackpots, fidélité, crypto, téléscripteur, mode démonstration.

## Décisions à valider
- **Montants des promos** à confirmer : bonus 10 % / 2 500 G, paryaj gratis 250 G pour 500 G misés à cote ≥ 1,50, barème miltip de 5 % à 20 %.
- **Navigation** réduite à 5 entrées. Kazino et le libellé « Mòd demonstrasyon » des maquettes n'ont pas été repris.

## Types de paris
### En place
- 1X2, double chance, plus/moins de buts, les deux équipes marquent, score exact, mi-temps.
- Tenis de tab : vainqueur, sets, handicap.
- Simple, combiné avec bonus (2 sélections et plus), système.

### Proposés pour la suite
1. **Bet builder** : plusieurs marchés d'un même match dans un seul pari.
2. **Cash-out partiel** : le cash-out total est en place ; reste l'encaissement d'une partie de la mise.
3. **Stats joueurs** : buteur, passes, tirs cadrés, cartons.
4. **Paris live rapides** : prochain but, prochain corner, prochain point (tenis de tab).

## Feuille de route
- **Jeux** : casino, casino live, sports virtuels, e-sport, Wou Chans, Keno, Plinko, Premye Balon, tournois, jackpots.
- **Sports** : basket, baseball, tennis, MMA, etc.
- **Compte** : programme de fidélité, connexion Google / Apple.
- **Paiements** : MonCash et NatCash réels, cartes, crypto.
- **Jeux en 3D** : scènes Three.js pour Avyatè, Min Dyaman et Dè Rapid (modèles Blender, glTF compressé), repli 2D actuel conservé.
- **Tableau de bord admin** : écran protégé (rôle admin côté serveur) qui écrit les réglages de `lib/jc/settings.ts` (montants, moyens de paiement, frais, bonus, support) ; aujourd'hui seule la surcharge locale existe.
- **Serveur** (Supabase / Convex) : portefeuille, RNG et flux de cotes côté serveur, moteur de mise du bonus (wagering), limites de jeu responsable appliquées par le serveur.
