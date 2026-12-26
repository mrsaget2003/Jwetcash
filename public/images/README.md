# Images de l'interface JwètCash

Remplacer un fichier par un autre **du même nom** suffit : Next.js sert `public/` tel quel.

## `banner/` — bannières du carrousel d'accueil et des promotions

Taille : 1920 × 1080 px, affichées en 16:5 sur grand écran (16:8 sur mobile),
texte et bouton dans la barre sous l'image, jamais posés sur l'image.

| Fichier | Utilisation |
|---|---|
| `bonis-premye-depo.webp` | accueil + promos |
| `8-lig-paryaj-gratis.webp` | accueil + promos |

Une bannière ne doit promettre que ce que le barème réel donne
(bonus miltip : 20 % max) et ne montrer que le périmètre de lancement
(foot, tenis de tab, jeux rapides).

## `championnat/` — rangée « Konpetisyon popilè » de l'accueil

Écussons détourés (fond transparent), WebP 840 × 474 : **l'image est le bouton**, sans carte autour.
Présents : `champions-league`, `premier-league`, `laliga`, `serie-a`, `bundesliga`, `ligue-1`.
Originaux PNG dans `docs/assets-src/championnat/`.

## `jeux/` — boutons image des jeux rapides

WebP 840 × 512 : **l'image est le bouton**, le nom et le RTP sont posés dessus en HTML
(donc traduits). Présents : `avyate`, `min-dyaman`, `de-rapid`, déclarés par le champ `img`
de `GAMES` (`lib/jc/data.ts`).

Visuels d'attente composés à partir de nos icônes 3D et des couleurs de la charte
(`docs/assets-src/jeux/make-placeholders.py`) : fusée + courbe du multiplicateur, grille de
25 cases + diamant, deux dés 5 + 2. À remplacer par les visuels définitifs, même nom.

## `3D_Icon_dynamic/` — banque d'icônes 3D (source)

Banque d'origine (3dicons, PNG 500 px). Les pages ne la chargent pas directement : on en tire des
dérivés légers. Elle reste dans `public/` pour piocher de nouvelles icônes dans l'interface.

## `empty/` — icônes des états vides (WebP 192 px, affichées à 96 px)

Tirées de `3D_Icon_dynamic/` par `docs/assets-src/empty/make-empty-icons.py` : `coupon` (coupon vide),
`open` (aucun pari en cours), `history` (aucun pari placé), `wallet` (aucune transaction), `favorites`,
`search` (aucun résultat), `calendar` (aucun match programmé), `lost` (page introuvable).
Dans le code : `<EmptyArt n="coupon" />` (`components/jc/ui.tsx`).

## `flags/` — drapeaux ronds (64 × 64 px, PNG)

Présents : `ht`, `fr`, `es`, `en-us`, `de`, `gb`, `gb-sct`, `ar`, `cm`, `ca`, `cl`, `cn`, `is`, `jp`,
`lt`, `mt`, `cy-n`, `ru`, `ch`, `tt`, `ug`, `uy`, `vn` (`.png`). Pour en brancher un : l'ajouter à `FILES`
dans `components/jc/flag.tsx`. Encore dessinés en SVG intégré : `gb-eng`, `it`, `eu`, `br`, `world`, `americas`.

## `icons/` — icônes maison (PNG 128 px, noir + transparence)

Servent de **masque CSS** : l'icône prend la couleur du texte (actif, survol, thème clair ou sombre).
Dans le code : `<Ic n="jc-football" />`. Liste : `football`, `table-tennis`, `sports`, `live`, `avyate`
(160 × 80), `history`, `menu`, `popular`, et pour plus tard `basketball`, `esoccer`, `casino`, `virtual`.
Originaux dans `docs/assets-src/` (hors de `public/`, donc non servis).

## `leagues/` — écussons de compétition (WebP 96 px, fond blanc)

`l1`, `lal`, `bun`, `epl` (id de la compétition). Affichés en rond à côté du nom ; sinon le drapeau du pays.

## `payment-method/` — logos du pied de page et du tiroir

Originaux à la racine ; copies réduites (72 px de haut) dans `web/`, utilisées par le site.
`web/mastercard.svg` est l'original recadré (marges retirées).
