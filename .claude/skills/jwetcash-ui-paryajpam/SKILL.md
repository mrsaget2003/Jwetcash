---
name: jwetcash-ui-paryajpam
description: Construit ou améliore les jeux rapides de JwètCash à partir de ce que Paryaj Pam fait de mieux - lancement avec Avyatè (crash), Min Dyaman (mines) et Dè Rapid (dés) ; Sis Boul, Keno, roulette, penalties et courses restent en feuille de route. Jeux immersifs en Three.js (modèles Blender) avec repli 2D. À utiliser dès qu'il est question de jeu rapide, crash, mines, dés, tirage, RTP, table de gains, jackpot, scène 3D ou son de jeu pour JwètCash, même si Paryaj Pam n'est pas nommé.
---

# JwètCash : jeux et casino

Paryaj Pam excelle sur un point : **chaque jeu a son monde** et se comprend en cinq secondes. Un décor, une couleur, un geste. Garde cela, avec des décors à nous.

## Démarche

1. Lis la fiche du jeu dans `references/jeux.md` : écran, déroulé, sons, états.
2. Regarde sa capture dans `docs/research/concurrents/ui/ref/jwetcash-ui-kit/skills/jwetcash-ui-paryajpam/assets/captures/`.
3. Prends les règles et les gains dans `lib/jc/engine.ts` (jeux du lancement) ou `scripts/games.ts` (jeux de la feuille de route). Ils sont testés. Si tu changes une table, relance `node --experimental-strip-types --test games.test.ts` : une seule valeur trop haute et la maison perd à chaque partie.
4. Le résultat vient du serveur ; l’animation ne fait que le montrer. Lis `references/serveur-equite.md` avant toute version en argent réel.
5. Teste gagné, perdu, solde insuffisant, limite atteinte, départ de la page en pleine partie et mouvement réduit.

## Rendu : 3D immersive, repli 2D

Les jeux sont créés par l'équipe, pas repris d'un autre site.

- **Scène 3D en Three.js** (WebGL), décors et modèles faits dans Blender, exportés en glTF/GLB compressé (Draco ou Meshopt), chargés à la demande.
- **Repli 2D automatique** (SVG, CSS ou canvas 2D, la version actuelle de `components/jc/games.tsx`) si : pas de WebGL, image par seconde trop basse pendant 2 s, `prefers-reduced-motion`, mode économie de données, ou téléphone d'entrée de gamme. Le joueur peut aussi choisir « 2D » lui-même.
- La scène ne fait que **montrer** le résultat tiré par le moteur (`ROUNDS` aujourd'hui, le serveur demain) : elle ne décide jamais rien.
- L'écran reste jouable tout de suite : les commandes s'affichent avant que la scène 3D ait fini de charger.

## Anatomie commune

```
[retour] Nom du jeu            [rapide] [plein écran] [règles]
[ scène : décor, résultat, historique ]   [ commandes : mise, action ]
                                          [ extra : statistiques, gains ]
```

Sur mobile : scène, puis commandes. Le bouton d’action doit rester atteignable sans remonter la page.

## Ce qu’on garde

- Une couleur de fond par jeu, reprise dans la tuile du lobby.
- Table des gains toujours visible (Keno) et cote affichée sur chaque choix (courses).
- Annuler, doubler, rejouer (roulette). Deux mises par vol (Crash X).
- Trois jackpots visibles. Favoris et recherche.

## Ce qu’on corrige

| Défaut observé | Correction |
|---|---|
| 20 à 30 s de chargement observées sur Lucky 6 et Lucky Race | Écran utilisable tout de suite, dessin en SVG, CSS ou canvas |
| Attente d’un tirage commun à Lucky 6 | Tirage à la demande et mode rapide |
| Jeux avec chacun leurs boutons, leur langue et leur mise | Commandes identiques partout |
| À 390 px, le nouveau site garde sa colonne de menu et écrase les tuiles (testé dans un cadre, à confirmer sur téléphone) | Catégories en ligne qui défile, tuiles sur 2 colonnes |
| Noms de vrais footballeurs donnés aux chevaux | Noms à nous : Loray, Siklòn, Zeklè |

## Honnêteté

Affiche la part des mises redistribuée dans les règles. Joue le son de victoire seulement si le gain dépasse la mise. Une statistique de roulette porte toujours la mention que les lancers sont indépendants. Un jackpot affiché doit pouvoir être gagné.

## Règles JwètCash

Elles priment sur tout le reste de ce skill (source : `CLAUDE.md` et `.claude/skills/jwetcash-ui/SKILL.md`).

1. **Règle n° 1 — rien à l'écran ne parle de démo**, de maquette, de prototype ni de données d'exemple. Ces mentions vont dans le code ou le CHANGELOG.
2. **Règle n° 2 — une seule identité : la charte officielle JwètCash.** Ardoise `#131A22`, orange `#E8491C` (action principale et cote choisie), sarcelle `#2E9C94` (direct, état actif), DM Sans + Poppins 600, rayons et tokens de `styles/jwetcash.css`, thème sombre et clair. Coins en **squircle** (`corner-shape: squircle` ajouté à chaque `border-radius` de la charte ; les objets ronds restent ronds). Le bleu nuit, l'hibiscus, le jaune, Anybody et Hanken du kit d'étude sont **refusés**.
3. **Son : optionnel, non validé.** `assets/sound.ts` (sans fichier audio, bouton muet mémorisé) ne s'ajoute que sur demande.

Autres repères : français par défaut, Kreyòl au choix, jamais mélangés (tout texte visible passe par `k()`). Orange = l'action principale, une par écran. Cibles de 44 px minimum. « 18+ » et accès aux limites de jeu toujours visibles. Navigation : 5 onglets. Périmètre de lancement : football, matchs en direct, tennis de table, et trois jeux rapides (Avyatè, Min Dyaman, Dè Rapid) ; le reste est dans la feuille de route du CHANGELOG.

Les captures d'étude sont locales (`docs/research/`, ignoré par git) : elles ne sont jamais servies ni commitées.

## Copier la méthode, pas la marque

Les captures servent à étudier l’organisation et le parcours. Ne reprends ni logo, ni mascotte, ni illustration, ni texte, ni nom de jeu du site étudié : en plus du risque juridique, le joueur croirait être chez eux.
