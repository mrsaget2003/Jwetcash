# Match en direct et chargement

> Couleurs, polices et formes : toujours la charte JwètCash (voir « Règles JwètCash » dans SKILL.md). Les valeurs relevées ici décrivent le site étudié, pas le nôtre.


Référence : `docs/research/concurrents/ui/ref/jwetcash-ui-kit/skills/jwetcash-ui-goalcash/assets/captures/match-en-direct.jpg`, `chargement-squelettes.jpg`.

## Ce que montre Goal Cash
- Liste des matchs en cours à gauche, match au centre, panier à droite.
- Score, période, puis statistiques en icônes : cartons, corners, tirs.
- Marchés en onglets avec leur nombre, favori par marché.
- « QuickBet » : parier en un clic.

Couleurs relevées pour lire les captures : fond `#1F1F1F`, cartes `#363636`, orange `#E46E30`.

## Version JwètCash
1. Score et minute en grand.
2. Le pari du joueur sur ce match, s’il existe, avec sa valeur.
3. Marchés principaux, puis « voir tout ».
4. Statistiques en deux colonnes de chiffres avec leur nom écrit. Une icône seule ne suffit pas.

Pas de pari en un clic par défaut : trop d’erreurs sur mobile. Si le client le veut, réglage à activer et montant affiché sur le bouton.

Cote qui change : flèche ou couleur pendant 2 s, et texte pour les lecteurs d’écran. Demander l’accord du joueur si elle a baissé.

## Squelettes
- Même taille que le contenu final, pour que rien ne saute.
- Seulement après 200 ms, sinon l’écran clignote.
- Pas d’effet brillant si le mouvement réduit est activé.
- Après 10 s : message et bouton « Eseye ankò ».

## À confirmer
Goal Cash refuse l’affichage en cadre. Nous n’avons pas de capture mobile ou tablette de ce site.
