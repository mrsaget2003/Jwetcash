# Fiches des jeux

> Couleurs, polices et formes : toujours la charte JwètCash (voir « Règles JwètCash » dans SKILL.md). Les valeurs relevées ici décrivent le site étudié, pas le nôtre.

> Lancement : **Avyatè** (fiche Zwazo), **Min Dyaman** (fiche Min), **Dè Rapid** (fiche Zo). Les autres fiches sont pour la feuille de route.


Sommaire : Zwazo, Sis Boul, Keno 80, Woulèt, Penalti, Kous, Min, Zo, Lobby

Les redistributions indiquées sont celles de `scripts/games.ts`.

## Zwazo (référence : `nouveau-crash-x.jpg`), 97 %
- Écran : montagnes en parallaxe au coucher du soleil, l’oiseau au bout de sa courbe, multiplicateur géant.
- Déroulé : 6 s pour miser, vol, envol, 2,4 s de pause. Deux mises indépendantes.
- Bouton d’une mise : Parye → Anile → Pran *montant* → Pran a *x*. Pendant un vol, il réserve le vol suivant.
- Encaissement automatique par mise. Quitter pendant l’attente rembourse.
- Historique : gris sous 2×, vert de 2 à 10×, jaune au-dessus.
- Sons : tic sur les 3 dernières secondes, moteur qui monte avec le multiplicateur, souffle à l’envol.

## Sis Boul (référence : `ancien-lucky6.jpg`), 91 %
- Écran : 48 boules en 8 couleurs, 6 emplacements, puis 35 positions avec leur gain dessous.
- Le rang de la 6e bonne boule fixe le gain, de 10 000× (rang 6) à 1,5× (rang 35). Le tirage s’arrête dès qu’elle sort.
- La règle des 35 boules vient du format courant de ce type de jeu, pas d’un tirage observé chez Paryaj Pam.
- Sons : note plus haute à chaque bonne boule. Ralentir un peu sur une bonne boule.

## Keno 80 (références : `ancien-keno80.jpg`, `ancien-keno.jpg`), 92 à 94 %
- Écran : grille 10 × 8, dernière boule en grand, 20 boules tirées en rangée, tableau des gains 8 × 8.
- 1 à 8 numéros, jusqu’à 4 tickets par tirage, « Rejwe » garde les tickets.
- Colonne du tableau surlignée selon le nombre choisi, case gagnante marquée à la fin.

## Woulèt (références : `ancien-roulette.jpg`, `ancien-roulette-americaine.jpg`), 97,3 %
- Roue SVG inclinée en CSS (`rotateX(46deg)`), bille qui tourne à contresens et tombe. Pas de moteur 3D : léger sur un téléphone modeste.
- Un seul zéro. L’américaine, à deux zéros, redistribue 94,7 % : moins bon pour le joueur.
- Desktop : tapis 3 × 12 avec colonnes. Mobile : tapis vertical, jetons et bouton collés en bas.
- Annuler, doubler, rejouer, vider. 200 derniers lancers, les plus et les moins sortis.
- À faire : cheval, transversale, carré, voisins.

## Penalti (référence : `ancien-penalty.jpg`), 95 à 96 %
- Mode Kwen : 5 zones, le gardien en couvre une. Chaque but multiplie par 1,25. 5 tirs au plus, encaissement après chaque but.
- Mode 24 zones : une zone 23×, une rangée 2,85×, une couleur 1,9×.

## Kous Chwal et Kous Machin (références : `ancien-lucky-race.jpg`, `ancien-money-rush.jpg`), 90 à 94 %
- 6 chevaux ou 4 voitures. Le couloir sert à miser et à courir : pas de changement d’écran.
- Cotes nouvelles à chaque course, arrondies vers le bas.
- Le gagnant est tiré avant le départ. L’animation garde les autres entre 86 et 97 % de la distance.

## Min (référence : `ancien-turbogames.jpg`), 97 %
- 25 cases, 1, 3, 5 ou 10 mines placées au départ. Afficher les 5 prochains paliers. Plafond 5 000×.

## Zo (référence : `nouveau-lobby-casino.jpg`), 95 à 96 %
- Deux dés en cube CSS. Moins de 7 ou plus de 7 : 2,3×. 7 pile : 5,7×.

## Lobby
- Grande tuile pour le jeu phare, tuiles égales ensuite. Illustration SVG maison, nom, une phrase.
- Étoile de favori sur la tuile, dans un bouton séparé.
- Desktop 4 colonnes, tablette 3, mobile 2.
