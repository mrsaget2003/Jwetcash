---
name: jwetcash-ui-paryajlakay
description: Construit ou améliore les écrans de paris sportifs de JwètCash à partir de ce que Paryaj Lakay fait de mieux - liste de matchs, cotes, panier, betcode, dépôt MonCash/NatCash, navigation mobile, FAQ. À utiliser dès qu'il est question de page sport, football, tennis de table, cotes, panier, coupon, mise, dépôt, connexion ou FAQ pour JwètCash ou un site de paris haïtien, même si Paryaj Lakay n'est pas nommé.
---

# JwètCash : sports, panier et dépôt

Paryaj Lakay excelle sur un point : **on place un pari sans réfléchir**. Sport, pays, match, cote, panier, tout se lit de gauche à droite. Garde cette logique et corrige ses défauts.

## Démarche

1. Repère l’écran demandé et lis la référence utile :
   - liste, filtres, responsive : `references/layout-sports.md`
   - panier, betcode, dépôt, modals : `references/panier-depot.md`
   - FAQ et textes : `references/faq-textes.md`
2. Regarde la capture correspondante dans `docs/research/concurrents/ui/ref/jwetcash-ui-kit/skills/jwetcash-ui-paryajlakay/assets/captures/` avant de dessiner. Elle tranche les questions de densité mieux qu’une description.
3. Commence par 390 px, puis 820, puis 1440. Le mobile est l’usage principal.
4. Pour le panier, pars de `scripts/betslip.ts` (React ou autre) au lieu de réécrire les calculs : une sélection par match, bonus, simple ou multiple, montants en centimes.
5. Vérifie chaque état : vide, une sélection, plusieurs, match verrouillé, solde insuffisant, erreur.

## Ce qu’on garde

- Trois colonnes sur grand écran : sports et pays à gauche, matchs au centre, panier toujours visible à droite.
- Cote en deux parties : le choix à gauche, la valeur à droite dans un bloc foncé. On vise une grande zone.
- Fine barre sous chaque cote pour montrer la tendance. Annonce ce qu’elle mesure (probabilité ou part des mises).
- Le panier vide explique quoi faire. Le bonus dit combien de lignes manquent.
- Vider le panier demande confirmation.

## Ce qu’on corrige

| Défaut observé | Correction |
|---|---|
| En tablette, l’interface mobile est simplement étirée et laisse un grand vide côté jeux | Colonne de sports à gauche, liste à droite, panier en feuille depuis le bas |
| Barre du bas sans entrée panier (observée avec un panier vide) | Bandeau flottant avec le nombre de sélections et le gain possible |
| Entrée « faq-thrillpots » et deux questions sur le mot de passe | FAQ regroupée par sujet, avec recherche |
| « Avertissement : ce jeu peut consommer des données » à l’ouverture d’un jeu | Pas de popup : l’indiquer dans les règles du jeu |
| Bouton principal en vert foncé éteint, texte peu lisible | Contraste suffisant même désactivé, et le panier vide dit pourquoi |

## Règles JwètCash

Elles priment sur tout le reste de ce skill (source : `CLAUDE.md` et `.claude/skills/jwetcash-ui/SKILL.md`).

1. **Règle n° 1 — rien à l'écran ne parle de démo**, de maquette, de prototype ni de données d'exemple. Ces mentions vont dans le code ou le CHANGELOG.
2. **Règle n° 2 — une seule identité : la charte officielle JwètCash.** Ardoise `#131A22`, orange `#E8491C` (action principale et cote choisie), sarcelle `#2E9C94` (direct, état actif), DM Sans + Poppins 600, rayons et tokens de `styles/jwetcash.css`, thème sombre et clair. Coins en **squircle** (`corner-shape: squircle` ajouté à chaque `border-radius` de la charte ; les objets ronds restent ronds). Le bleu nuit, l'hibiscus, le jaune, Anybody et Hanken du kit d'étude sont **refusés**.
3. **Son : optionnel, non validé.** `assets/sound.ts` (sans fichier audio, bouton muet mémorisé) ne s'ajoute que sur demande.

Autres repères : français par défaut, Kreyòl au choix, jamais mélangés (tout texte visible passe par `k()`). Orange = l'action principale, une par écran. Cibles de 44 px minimum. « 18+ » et accès aux limites de jeu toujours visibles. Navigation : 5 onglets. Périmètre de lancement : football, matchs en direct, tennis de table, et trois jeux rapides (Avyatè, Min Dyaman, Dè Rapid) ; le reste est dans la feuille de route du CHANGELOG.

Les captures d'étude sont locales (`docs/research/`, ignoré par git) : elles ne sont jamais servies ni commitées.

## Copier la méthode, pas la marque

Les captures servent à étudier l’organisation et le parcours. Ne reprends ni logo, ni mascotte, ni illustration, ni texte, ni nom de jeu du site étudié : en plus du risque juridique, le joueur croirait être chez eux.
