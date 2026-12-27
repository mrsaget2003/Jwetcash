# Layout sports

> Couleurs, polices et formes : toujours la charte JwètCash (voir « Règles JwètCash » dans SKILL.md). Les valeurs relevées ici décrivent le site étudié, pas le nôtre.


Mesures prises sur les captures desktop (fenêtre de 1150 px). Ce sont des ordres de grandeur, pas une charte officielle.

| Zone | Paryaj Lakay | JwètCash |
|---|---|---|
| Colonne sports | 65 px, icône et nom | 80 px, icône 22 px et nom 12 px |
| Colonne pays | 235 px, accordéon | 224 px, défile seule |
| Liste | environ 500 px | le reste, `minmax(0, 1fr)` |
| Panier | 300 px | 316 px, collant |
| Barre de navigation | 80 px, vert `#01B104` | 64 px, ardoise `#131A22` |

Couleurs relevées : vert `#01B104`, bleu `#25476A`, ardoise `#2F3C44`, fond `#EFF1EE`, bonus `#00A2F4`. Elles aident à lire les captures. JwètCash a les siennes.

## Points de rupture

```
≥ 1181 px   sports | pays | matchs | panier
641–1180    sports | matchs          panier en feuille, menu en bas, pays en liste déroulante
≤ 640       4 onglets sport, liste déroulante cote + ligue, menu en bas
```

Le corps de page garde un espace en bas pour le menu et le bandeau du panier, sinon la dernière cote est cachée.

## Ligne de match

```
Équipe A - Équipe B                         15:00
Pays, compétition  [Live]                   Jodi a
[ 1      2,10 ] [ X      3,05 ] [ 2   3,40 ]  +28 >
```

- Une ligne sur deux est teintée, sans trait.
- Marchés : football `1X2, DC, +/-, LDEM` ; basketball `12, +/-, Handicap` ; tennis de table `12, +/-`. Donne le nom complet au survol et dans le panier.
- Filtre « cote inférieure à » : 1,25 / 1,50 / 1,75 / 2,00. Il se retire en le touchant à nouveau.
- `+28` ouvre tous les marchés du match dans un modal.
- Match commencé et non pariable : cadenas, bouton désactivé, score à la place de l’heure.
- `aria-pressed` sur la cote choisie, et un libellé complet : équipes, choix, cote.
- Aucun résultat : le dire et proposer « Retirer les filtres ».
