# Images JwètCash — prompts et références

Trois usages : **recolorer** une image existante aux couleurs JwètCash, **générer** les visuels
des jeux avec ChatGPT, **trouver des références** photo. Les fichiers finis vont dans
`public/images/` (voir `public/images/README.md`).

## Palette à donner à chaque outil

| Rôle | Hex | Où dans l'image |
|---|---|---|
| Ardoise (fond, ombres) | `#131A22` | 60 % de l'image : fond, zones sombres |
| Bleu pétrole (tons moyens) | `#24465C` | volumes, dégradés de fond |
| Orange (action) | `#E8491C` | lumière principale, objet star, éclats |
| Sarcelle (marque, direct) | `#2E9C94` | lumière secondaire, contre-jour |
| Gris clair (hautes lumières) | `#DDE1EC` | reflets, texte éventuel |

Exemple de résultat attendu : `public/images/championnat/laliga-jwetcash.png`
(logo conservé, fond ardoise, dégradé sarcelle → orange).

---

## 1. Recolorer n'importe quelle image

À coller dans ChatGPT (édition d'image), Adobe Firefly « Generative recolor » ou Photoshop
(Neural Filters › Color Transfer) avec l'image jointe. Les modèles suivent mieux l'anglais :
la version anglaise est celle à envoyer.

### 1.1 Recoloriage fidèle (photo, bannière, visuel de jeu)

```text
Recolor this image to the JwètCash brand palette while keeping the composition, shapes,
faces, logos and any text exactly as they are.
- Background and shadows: deep slate #131A22
- Mid-tones: petrol blue #24465C
- Main highlights and the hero object: vivid orange #E8491C
- Secondary rim light: teal #2E9C94
- Brightest highlights: cool light grey #DDE1EC
Keep skin tones natural (do not tint faces orange or teal). No new elements, no added text,
no glow halos, no grain. Same resolution and aspect ratio as the original.
```

### 1.2 Logo de championnat ou de club (style `laliga-jwetcash`)

```text
Place this league logo, unchanged in shape and proportions, in white on a 420x237 px card.
Card background: flat slate #131A22 with a soft diagonal gradient from teal #2E9C94
(bottom-left) to orange #E8491C (top-right) covering about 40% of the card.
Logo centered, 60% of the card height, no shadow, no outline, no extra text.
```

### 1.3 Duotone (fond de section, image d'ambiance)

```text
Convert this image to a two-tone duotone: shadows #131A22, highlights #E8491C.
Keep detail in the midtones, no posterization, no added texture.
```

Variante sarcelle : remplacer `#E8491C` par `#2E9C94` (pour tout ce qui touche au direct).

### 1.4 Vérifier le résultat

- Les visages gardent leur teinte de peau réelle.
- Aucun texte n'a été ajouté ni réécrit (les textes vivent dans l'interface, pas dans l'image).
- L'orange reste l'accent : il couvre peu de surface (≈ 10 %).
- Export en WebP, qualité 80, aux tailles du tableau de la section 2.

---

## 2. Visuels des jeux avec ChatGPT (femme noire, casino en ligne)

### Règles pour toutes les images

- **Personne adulte qui paraît avoir 25 ans ou plus** (règle courante de la publicité pour les jeux
  d'argent) ; jamais d'enfant, d'uniforme scolaire ni de détails qui rajeunissent.
- Le jeu n'est jamais montré comme une solution à un problème d'argent : on montre le plaisir,
  la concentration, la fête, pas des liasses de billets ni une promesse de richesse.
- **Aucun texte, chiffre, logo ou marque** dans l'image : titres et boutons sont posés par
  l'interface (`figcaption.bn-bar`).
- Pas de logo de casino réel, pas de table d'un casino identifiable.
- Le sujet tient dans la **bande centrale** (l'image 1920×1080 est recadrée en 16:5 sur bureau).

| Usage | Taille à demander | Fichier |
|---|---|---|
| Bannière d'accueil / promo | 1920 × 1080 (16:9) | `public/images/banner/<nom>.webp` |
| Carte de jeu | 1024 × 624 puis réduite à 420 × 256 | `public/images/games/<id>.webp` |
| Vignette carrée (tiroir, notifications) | 1024 × 1024 | `public/images/games/<id>-sq.webp` |

### 2.1 Bloc de style commun (à coller en tête de chaque prompt)

```text
Style: premium online-casino key art, cinematic studio lighting, photorealistic.
Subject: a confident Black woman in her late twenties to thirties (African-American or
Haitian features, natural hair — afro, braids or locs), elegant evening outfit, warm genuine
smile, looking at the game, not at the camera.
Colour palette strictly: deep slate #131A22 background, petrol blue #24465C volumes,
vivid orange #E8491C key light and hero object, teal #2E9C94 rim light, #DDE1EC highlights.
Clean background with soft depth of field. No text, no numbers, no logos, no watermark,
no real casino branding, no cash bills. Subject placed in the middle horizontal band,
space on the right third for a headline that the website will add.
```

### 2.2 Avyatè (crash — l'avion qui décolle)

```text
[Common style block]
Scene: she holds a glowing smartphone; above her hand a small stylised orange jet plane
climbs along a curved light trail from teal (#2E9C94, bottom-left) to orange (#E8491C,
top-right), like a rising curve on a dark night sky. Sense of take-off and suspense,
her expression focused and excited. Wide 16:9 composition.
```

### 2.3 Min Dyaman (mines — les diamants cachés)

```text
[Common style block]
Scene: she leans over a floating 5x5 grid of dark slate tiles; a few tiles are flipped and
reveal faceted diamonds lit in teal #2E9C94, one tile glows orange #E8491C as the next
pick. Her finger is about to touch a tile. Calm, strategic mood. Wide 16:9 composition.
```

### 2.4 Dè Rapid (dés)

```text
[Common style block]
Scene: she has just thrown two white dice with orange #E8491C pips; the dice are frozen in
mid-air with a short motion trail, teal #2E9C94 rim light on their edges. She smiles,
one hand still open from the throw. Energetic, celebratory mood. Wide 16:9 composition.
```

### 2.5 Bannières promo

```text
[Common style block]
Scene — first-deposit bonus: she raises a phone showing an abstract glowing orange gift box
icon (no text), small orange and teal confetti in the air, festive but classy.
```

```text
[Common style block]
Scene — football night: she wears a plain teal football jersey (no club crest, no sponsor),
holding a phone at a lively stadium-at-night backdrop, blurred floodlights in orange and teal.
```

### 2.6 Itérer dans ChatGPT

1. Envoyer le prompt complet, demander **4 variantes**.
2. Garder la meilleure, puis : « Same image, but move her slightly left and leave the right third
   empty », « Remove any text or symbol that appeared », « Make the orange cover less area ».
3. Pour une série cohérente (les 3 jeux) : joindre la première image validée et écrire
   « Same woman, same outfit, same lighting and palette, new scene: … ».
4. Vérifier : mains (5 doigts), dés et grilles cohérents, aucun texte fantôme dans le décor.

---

## 3. Références photo (Pexels, Unsplash)

À utiliser comme **références de pose, de lumière et d'ambiance** à joindre au prompt
(« use this photo as a pose and lighting reference only »), ou comme image de départ pour un
recoloriage. Licence : Pexels et Unsplash sont gratuites, mais une photo de stock ne doit
jamais être présentée comme une cliente ou une gagnante réelle.

Trouvées sur Pexels (déc. 2026) :
- Femme en robe noire tenant un plateau de jetons : https://www.pexels.com/photo/a-woman-in-black-tube-top-dress-holding-a-tray-of-casino-chips-7594580/
- Même série, à la table de roulette : https://www.pexels.com/photo/a-woman-in-black-tube-top-gathering-the-casino-tokens-on-gaming-table-7594578/

Recherches prêtes :

| Besoin | Pexels | Unsplash |
|---|---|---|
| Femme noire, soirée casino | https://www.pexels.com/search/black%20woman%20casino/ | https://unsplash.com/s/photos/black-woman-casino |
| Femme au téléphone, nuit, néon | https://www.pexels.com/search/black%20woman%20phone%20night/ | https://unsplash.com/s/photos/black-woman-phone-neon |
| Célébration, confettis | https://www.pexels.com/search/black%20woman%20celebrating/ | https://unsplash.com/s/photos/black-woman-celebrating |
| Supportrice de foot | https://www.pexels.com/search/black%20woman%20football%20fan/ | https://unsplash.com/s/photos/woman-football-fan |
| Intérieur de casino (ambiance) | https://www.pexels.com/search/casino%20interior/ | https://unsplash.com/s/photos/casino-interior |
| Dés, jetons en gros plan | https://www.pexels.com/search/dice%20close%20up/ | https://unsplash.com/s/photos/dice |

---

## 4. Drapeaux (Flaticon)

Le pack https://www.flaticon.com/packs/countrys-flags bloque les téléchargements automatisés
(filtre de sécurité) : à télécharger à la main depuis un compte Flaticon, en PNG 64 px, en
respectant la licence (attribution exigée en version gratuite). Déposer chaque fichier dans
`public/images/flags/<code>.png` et l'ajouter à `FILES` dans `components/jc/flag.tsx`.
Codes encore dessinés en SVG intégré : `gb-eng` (Angleterre), `it`, `de`, `eu`, `br`,
`world` (international), `americas`.
