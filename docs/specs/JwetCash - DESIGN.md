# JwetCash DESIGN System

Nov 26, 2026 . @Gardy · mis à jour déc. 2026 sur l'identité officielle

Traduction technique de `docs/JwetCash - VISUAL IDENTITY.md` et de `style.css` (source de vérité).
L'implémentation de référence est l'app Next.js (`app/`, `components/jc/`, `lib/jc/`, `styles/`), servie par `npm run dev`.

## 1. Identité visuelle

JwètCash a un univers **sombre, neutre et énergique** : un fond bleu-ardoise profond, l'orange
pour l'action, la sarcelle pour la marque et le « en direct ». Le site est en mode sombre natif.

**Logo :**

- Toujours le fichier officiel de `public/_logo/` (marque « JC » + JwètCash), jamais recomposé en
  texte ni recoloré hors des variantes fournies (accent, blanc, monochrome).
- Barre du haut : `public/_logo/web/full-logo-accent-nav.png` (26 px de haut) ; mobile :
  `logo-accent-nav.png`. Fond privilégié : `#131A22`.

**Slogan :** « Antre nan jwèt la. » — dans les contenus éditoriaux, jamais à la place du logo.

**Positionnement :** plateforme locale, simple et rapide, pensée pour le public haïtien ; on parie
en gourdes, en kreyòl.

## 2. Palette de couleurs

Toutes les couleurs sont des variables CSS sur `:root` (`style.css`, recopiées en tête de
`styles/jwetcash.css`). Aucune couleur codée en dur dans les composants.

| Token officiel | Hex | Alias prototype | Rôle |
| --- | --- | --- | --- |
| `--color-bg-primary` | `#131A22` | `--jc-bg` | Fond principal, navigation (60 %) |
| `--color-surface` | `#24465C` | `--jc-surface-2` | Surface officielle : cote au repos, survol (30 %) |
| `--color-brand` | `#2E9C94` | `--jc-brand` | Marque, badge « an dirèk », état actif |
| `--color-brand-hover` | `#257E77` | `--jc-brand-hover` | Survol / pressé de la marque |
| `--color-link` | `#38BDF8` | `--jc-link` | Liens, focus clavier |
| `--color-link-hover` | `#0EA5E9` | `--jc-link-hover` | Survol des liens |
| `--color-accent` | `#E8491C` | `--jc-accent` | CTA, cote choisie, gains (10 %) |
| `--color-accent-hover` | `#C73C13` | `--jc-accent-hover` | Survol / pressé des CTA |
| `--color-alert` | `#C13A52` | `--jc-alert` | Alertes et urgences, avec parcimonie |
| `--color-alert-hover` | `#A32D42` | `--jc-alert-hover` | Survol des alertes |
| `--color-text-primary` | `#DDE1EC` | `--jc-text` | Titres et texte |
| `--color-text-secondary` | `#9AA3B5` | `--jc-text-3` | Texte secondaire |

Tons dérivés du prototype (mélanges des tokens officiels) :

| Alias | Hex | Usage |
| --- | --- | --- |
| `--jc-bg-2` | `#0E141B` | Creux : champs, lignes de marché, pied de page |
| `--jc-surface` | `#1B2A37` | Cartes et panneaux |
| `--jc-surface-3` | `#2B5470` | Survol d'une cote, pressé |
| `--jc-text-2` | `#B4BBCB` | Texte intermédiaire |
| `--jc-on-accent` | `#131A22` | Texte sur orange (contraste 4,5:1) |

### Lignes directrices d'usage

| Token | Usage principal | Interdit |
| --- | --- | --- |
| Fond `#131A22` | Fond dominant de toutes les pages | Texte, icônes |
| Accent orange | Boutons principaux, cote sélectionnée, gains | Fonds larges, texte long |
| Sarcelle | Marque, « an dirèk », onglet ou puce actifs | Remplacer l'orange sur un CTA principal |
| Bleu lien | Liens, focus | Mise en avant produit, boutons remplis |
| Carmin | Erreurs, urgences ponctuelles | Décoration, fonds larges |

### Transparences

- Séparateur : `rgba(221,225,236,.09)` — `--jc-line`
- Séparateur fort : `rgba(221,225,236,.18)` — `--jc-line-strong`
- Voile d'image : `rgba(19,26,34,.3 → .96)` (ardoise du fond)

## 3. Typographie

Deux familles locales, servies depuis `public/fonts/` (aucun CDN).

| Rôle | Famille | Fichier | Poids |
| --- | --- | --- | --- |
| **Titres, accroches** | **Poppins** | `Poppins-Full-Version/Desktop Fonts/Poppins/Poppins-SemiBold.woff2` | SemiBold 600 |
| **Interface, corps, chiffres** | **DM Sans** | `DM_Sans/DMSans-VariableFont.woff2` (variable) | Regular 400, Medium 500 (`b`, `strong` : 600) |

Le logo est une image : aucune police de wordmark n'est chargée.

### Affectation par élément

| Élément | Famille | Poids | Taille | Notes |
| --- | --- | --- | --- | --- |
| H1 de page | Poppins | 600 | 28–32 px | `text-wrap: balance` |
| H2–H3 de section | Poppins | 600 | 18–20 px | |
| Accroche de bannière | Poppins | 600 | 17–26 px | |
| Navigation | DM Sans | 500 | 14 px | |
| Boutons | DM Sans | 500 | 14 px | |
| Corps de texte | DM Sans | 400 | 14 px | `line-height: 1.5`, `text-wrap: pretty` |
| Libellés, puces | DM Sans | 500 | 13 px | casse de phrase |
| Badges | DM Sans | 500 | 11 px | casse de phrase, pas d'espacement large |
| Cotes, scores, montants | DM Sans | 500 | 13–15 px | `font-variant-numeric: tabular-nums` |
| Sous-libellés | DM Sans | 400 | 11–12 px | couleur `--color-text-secondary` |

### Règles d'application

- Rien de lisible sous 11 px. Échelle : 12 · 13 · 14 · 16 · 20 · 24 · 32.
- La sélection change la couleur, jamais la graisse.
- Sélection de texte : fond sarcelle, texte `#0E141B`.

## 4. Espacement et layout

### Variables de layout

| Variable | Valeur | Usage |
| --- | --- | --- |
| `--gut` | 16 px (14 px mobile) | Gouttière horizontale des pages |
| `--max` | 1 440 px | Largeur max du contenu |
| Barre du haut | 64 px | Une seule ligne : logo, navigation, actions |
| Barre d'onglets mobile | 56 px + zone sûre | Akèy · Espò · Dirèk · Avyatè · Jwèt |

Grille de 4 px ; contrôles tactiles d'au moins 44 px.

### Points de rupture

| Largeur | Comportement |
| --- | --- |
| < 520 px | Logo réduit à la marque « JC » |
| < 880 px | Barre d'onglets fixe, coupon en feuille du bas |
| ≥ 1 024 px | Coupon en colonne droite collante |
| ≥ 1 440 px | Largeur max atteinte |

### Grille des pages

| Page | Colonnes desktop |
| --- | --- |
| Akèy | Bannières + boutons image, puis `1fr 320px` (contenu, coupon) |
| Espò / An dirèk | Barre latérale des ligues, marchés, coupon |
| Jwèt rapid | Plateau de jeu `1fr 300px` (mises) |
| Pwomosyon | `repeat(2, 1fr)`, une colonne sous 620 px |

## 5. Composants UI

### Boutons

| Classe | Fond | Texte | Usage |
| --- | --- | --- | --- |
| `.btn-accent` | `--jc-accent` | `#131A22` | CTA principal (Enskri, Fè yon depo, Parye) |
| `.btn-brand` | `--jc-brand` | `#fff` | Action de marque secondaire |
| `.btn-link` | `--jc-link` | `#131A22` | Action informative, rare |
| `.btn-alert` | `--jc-alert` | `#fff` | Action d'alerte |
| `.btn-ghost` | transparent, bord `--jc-line-strong` | `--jc-text` | Actions tertiaires (Konekte, Anile) |
| `.btn-outline` | transparent, bord `--jc-link` | `--jc-link` | Contour |

Tailles : `.btn-sm` 36 px · standard 40 px · `.btn-lg` 46 px ; 44 px minimum sur écran tactile.
Appui : `scale(.97)` ; survol (variante `-hover`) seulement sous `(hover:hover) and (pointer:fine)` ;
désactivé : opacité 0,45.

### Puces et onglets

- Hauteur 36 px (44 px tactile), `--r-pill`, 13 px.
- Repos : fond `--jc-surface`, texte `--jc-text-2`. Actif : fond sarcelle, texte `#0E141B`.

### Badges

- 20 px, `--r-pill`, DM Sans 500 11 px, casse de phrase.
- `.badge-accent`, `.badge-alert`, `.badge-link`, `.badge-live` (sarcelle ; le point ne bat que sur
  la minute d'un match en cours).

### Cartes et marchés

- Carte : fond `--jc-surface`, bord `--jc-line`, `--r-lg`.
- Marché : compétition et heure, équipes, puis cotes 1 / X / 2. Les séparateurs sont réservés aux
  listes de marchés et aux choix du coupon.

### Pastilles et tableau de paris (accueil, Espò, An dirèk)

- Catégories et sports : pastilles `.pill` (icône + libellé + compteur), actif en sarcelle.
  Aucune image de catégorie ou de championnat : les images servent aux bannières promo seules.
- Matchs : blocs de ligue `.bt` (une ligne de 52 px par match, colonnes de cotes alignées sur
  l'en-tête), repliés par requêtes de conteneur à 860 / 660 / 460 px.

### Champs

- Fond `--jc-bg-2`, bord `--jc-line`, `--r-md`, 16 px sur mobile.
- Focus : bord `--jc-link` + anneau `0 0 0 3px rgba(56,189,248,.28)`.

### Cotes

- Repos : fond `--jc-surface-2`, valeur DM Sans 500 tabulaire.
- Sélectionnée : fond orange, texte `#131A22`. Hausse / baisse : petit triangle sarcelle / carmin.

### Toasts

- Bas droite (bas centré sur mobile), entrée 220 ms ease-out, ton porté par l'icône.

### Icônes

- Font Awesome 6 Free + Boxicons pleines (`bx bxs-…`), vendorisés. Aucun emoji.

## 6. Tokens — rayons, ombres, mouvement

### Rayons (`style.css`)

| Token | Valeur | Usage |
| --- | --- | --- |
| `--radius-sm` / `--r-sm` | 4 px | Petits boutons, focus |
| `--radius-md` / `--r-md` | 8 px | Boutons, champs |
| `--radius-lg` / `--r-lg` | 12 px | Cartes, modales, boutons image |
| `--radius-xl` / `--r-xl` | 16 px | Bannières |
| `--r-pill` | 999 px | Puces, badges |

### Ombres

- Une seule ombre, pour ce qui flotte (menus, modales, coupon mobile) : `0 8px 24px rgba(0,0,0,.35)`.
- Interdits : halos, lueurs, ombres colorées, grilles décoratives, filigranes, dégradés décoratifs.

### Mouvement

| Usage | Valeur |
| --- | --- |
| Survol, appui, couleur | 150 ms ease |
| Menus, popovers | 150–250 ms ease-out |
| Feuille du bas, toast | 220–300 ms `cubic-bezier(0.23, 1, 0.32, 1)` |
| Bannières | glissement 450 ms ease-in-out, pause si l'onglet est caché |

`prefers-reduced-motion` : plus de déplacement, seulement des fondus.

## 7. Implémentation

### Structure

```text
style.css, typography.css          # tokens officiels (source de vérité)
app/
├── layout.tsx                     # <html>, métadonnées, CSS, racine client sous <Suspense>
├── page.tsx                       # Akèy
├── sports/, live/, games/, promotions/page.tsx
└── not-found.tsx
components/jc/
├── app.tsx                        # rendu navigateur (use(browser())), démarrage, shell commun
├── ui.tsx                         # contexte UI : modales, toasts, tiroir, feuille coupon, compte
├── shell.tsx                      # barre du haut, rail, tiroir, pied de page, onglets, toasts
├── home, sports, games, promos, board, slip, account, modals, forms, promo .tsx
lib/jc/                            # logique métier (TS) : core, wallet, sportsbook, engine, slip, session, i18n, search, boot
styles/
├── jwetcash.css                   # tokens --color-* recopiés + alias --jc-*
├── jwetcash-brand.css             # couche de marque
├── jwetcash-app.css               # drapeaux, continents, paiements, app mobile, thème clair
├── fonts.css                      # DM Sans + Poppins SemiBold (public/fonts)
└── vendor/                        # Font Awesome, Boxicons (woff2 seulement)
public/fonts, public/images, public/_logo
```

### Tokens CSS

```css
:root {
  --color-bg-primary: #131A22;
  --color-surface: #24465C;
  --color-brand: #2E9C94;
  --color-brand-hover: #257E77;
  --color-link: #38BDF8;
  --color-link-hover: #0EA5E9;
  --color-accent: #E8491C;
  --color-accent-hover: #C73C13;
  --color-alert: #C13A52;
  --color-alert-hover: #A32D42;
  --color-text-primary: #DDE1EC;
  --color-text-secondary: #9AA3B5;

  --font-heading: "Poppins", sans-serif;   /* SemiBold 600 */
  --font-body: "DM Sans", sans-serif;      /* 400 / 500 */

  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
}
```

### Polices

```css
@font-face { font-family: 'DM Sans'; font-weight: 100 1000; font-display: swap;
  src: url("/public/fonts/DM_Sans/DMSans-VariableFont.woff2") format('woff2'); }
@font-face { font-family: 'Poppins'; font-weight: 600; font-display: swap;
  src: url("/public/fonts/Poppins-Full-Version/Desktop Fonts/Poppins/Poppins-SemiBold.woff2") format('woff2'); }
```

Toute évolution de couleur, de police ou de forme se fait d'abord dans `style.css`, puis dans
`docs/JwetCash - VISUAL IDENTITY.md`, puis ici.
