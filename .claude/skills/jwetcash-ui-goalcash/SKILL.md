---
name: jwetcash-ui-goalcash
description: Construit ou améliore tout ce qui se passe après un pari sur JwètCash à partir de ce que Goal Cash propose de mieux - ticket en direct, cash-out total, partiel ou automatique, modification du ticket, match en direct, squelettes de chargement. À utiliser dès qu'il est question de cash-out, encaissement anticipé, suivi de pari, ticket en cours, edit bet, historique de paris, live ou score en direct pour JwètCash, même si Goal Cash n'est pas nommé.
---

# JwètCash : après le pari

Goal Cash excelle sur un point : **le joueur garde la main après avoir misé**. Leur page « Avantages » annonce cash-out, cash-out partiel, automatique et modification du ticket. Nous n’avons vu que cette description, pas leur écran : le nôtre est une création.

## Démarche

1. Lis `references/ticket-vivant.md` : écran, états, textes.
2. Pour les montants, utilise `scripts/cashout.ts` : valeur, partiel, automatique, modification, refus si la valeur a chuté. Relance `cashout.test.ts` après tout changement.
3. Pour un écran de match ou de chargement, lis `references/match-en-direct.md`.
4. Vérifie qu’une source de cotes en direct existe. Sans elle, la valeur d’un cash-out n’a pas de sens : garde le suivi du score et masque l’encaissement.
5. Teste gagné, perdu, partiel puis gagné, automatique, match suspendu, valeur qui baisse pendant le clic.

## Ce qu’on garde

- Cash-out 25, 50, 75 ou 100 %, seuil automatique, modification du ticket.
- La nouvelle mise d’un ticket modifié est sa valeur du moment.
- Blocs gris à la forme du contenu pendant le chargement.
- Une seule promesse sur la bannière, dans la langue active.

## Ce qu’on corrige

| Défaut observé | Correction |
|---|---|
| Halos orange animés dans la navigation | Un seul élément attire l’œil par écran |
| Kreyòl, français et anglais mélangés sur le même écran | Une langue à la fois |
| La bulle de chat, ouverte, couvre un tiers de l’écran | Entrée « Aide » dans la page, chat ouvert à la demande |
| Live très dense, trois colonnes qui défilent chacune | Le ticket du joueur d’abord, les statistiques ensuite |
| Fonctions fortes cachées dans une page d’aide | Bouton présent sur chaque ticket en cours |

## Honnêteté

Affiche toujours la perte ou le gain par rapport à la mise à côté du bouton. Beaucoup de cash-outs se font sous la mise : le joueur doit le voir avant de confirmer. Dis que la maison garde une marge.

## Règles JwètCash

Elles priment sur tout le reste de ce skill (source : `CLAUDE.md` et `.claude/skills/jwetcash-ui/SKILL.md`).

1. **Règle n° 1 — rien à l'écran ne parle de démo**, de maquette, de prototype ni de données d'exemple. Ces mentions vont dans le code ou le CHANGELOG.
2. **Règle n° 2 — une seule identité : la charte officielle JwètCash.** Ardoise `#131A22`, orange `#E8491C` (action principale et cote choisie), sarcelle `#2E9C94` (direct, état actif), DM Sans + Poppins 600, rayons et tokens de `styles/jwetcash.css`, thème sombre et clair. Coins en **squircle** (`corner-shape: squircle` ajouté à chaque `border-radius` de la charte ; les objets ronds restent ronds). Le bleu nuit, l'hibiscus, le jaune, Anybody et Hanken du kit d'étude sont **refusés**.
3. **Son : optionnel, non validé.** `assets/sound.ts` (sans fichier audio, bouton muet mémorisé) ne s'ajoute que sur demande.

Autres repères : français par défaut, Kreyòl au choix, jamais mélangés (tout texte visible passe par `k()`). Orange = l'action principale, une par écran. Cibles de 44 px minimum. « 18+ » et accès aux limites de jeu toujours visibles. Navigation : 5 onglets. Périmètre de lancement : football, matchs en direct, tennis de table, et trois jeux rapides (Avyatè, Min Dyaman, Dè Rapid) ; le reste est dans la feuille de route du CHANGELOG.

Les captures d'étude sont locales (`docs/research/`, ignoré par git) : elles ne sont jamais servies ni commitées.

## Copier la méthode, pas la marque

Les captures servent à étudier l’organisation et le parcours. Ne reprends ni logo, ni mascotte, ni illustration, ni texte, ni nom de jeu du site étudié : en plus du risque juridique, le joueur croirait être chez eux.
