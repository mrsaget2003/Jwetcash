# JwetCash DESIGN System

Nov 26, 2026 . @Gardy

Système de design extrait du prototype jwetcash-final.

## 1. Identité visuelle

## 1. Identite visuelle

JwetCash adopte un univers **sombre, premium et energique** — un bleu nuit profond comme fond, l'or comme couleur d'action, et le bleu electrique comme accent. Aucune teinte claire : tout le site est dark-mode natif.

**Logo :**

- Marque : `JwetCash` — mot-valise kreyol (jwet = jeu) + Cash
- Typographie logo : \*\*Nura Black 900\*\*, lettre-espacement -0.02em
- Couleur : `Jwet` en blanc pur (#FFF) · `Cash` en or (#FFC300)
- Sous-titre : `BETTING & GAMING` en bleu electrique (#38BDF8), 8.5px, lettrages 0.14em
- Icone logo-mark : fond degrade bleu royal vers #0d2a63 (11px border-radius), point lumineux radial bleu electrique, icone FA en or

**Slogan prototype :** `Paryaj. Genyen. Jwi.` — 3 mots, 3 temps, en kreyo haitian

**Positionnement :** plateforme locale premium, ni generique ni criarde — l'or signale les gains, le bleu profond inspire confiance, le corail alerte sans agresser.

## 2. Palette de couleurs

## 2. Palette de couleurs

Toutes les couleurs sont definies en variables CSS globales sur `:root`. Aucune couleur codee en dur dans les composants — tout passe par les tokens ci-dessous.

&#91;embedded content: Palette complete JwetCash — 16 tokens CSS\]

### Lignes directrices d'usage

| Token | Usage principal | Interdit |
| --- | --- | --- |
| `--jc-bg` | Fond de page, body | Texte, icones |
| `--jc-surface` | Cartes, modales, inputs | Fond de page |
| `--jc-gold` | Boutons CTA, chips actifs, gains, logo | Texte long, fonds larges |
| `--jc-on-gold` | Texte sur fond `--jc-gold` uniquement | Tout autre fond |
| `--jc-electric` | Icones nav, liens, focus ring, accents | Boutons remplis |
| `--jc-coral` | Badges LIVE, alertes urgentes, promos | Fonds larges |
| `--jc-green` | Validation, statut gagne, badge live dot | — |
| `--jc-primary` | Bouton primary, item actif nav, avatar | CTA principal |

### Transparences

- Separateur (bordure) : `rgba(199,215,238,.14)` — `--jc-line`
- Separateur fort : `rgba(199,215,238,.28)` — `--jc-line-strong`
- Overlay modal : `rgba(0,0,0,.72)` (non tokenise dans le prototype)

## 3. Typographie

## 3. Typographie

Trois familles locales — toutes disponibles dans `fonts.zip`. Aucun appel Google Fonts : chargement 100% local via `next/font/local`.

| Role | Famille | Fichiers | Poids utilises |
| --- | --- | --- | --- |
| **Wordmark / logo** | **Nura** | `Nura/Variable Font/Nura-NuraVAR.ttf` (variable) | Black (900), ExtraBold (800), Bold (700) |
| **UI / interface** | **DM Sans** | `DM_Sans/DMSans-VariableFont.ttf` (variable) | Regular (400), Medium (500), SemiBold (600), Bold (700) |
| **Fallback headings** | **Poppins** | `Poppins/Poppins-*.ttf` (statique) | SemiBold (600), Bold (700), Black (900) |

### Affectation par element

| Element | Famille | Poids | Taille | Notes |
| --- | --- | --- | --- | --- |
| Wordmark `JwetCash` | Nura | Black 900 | 20px | `letter-spacing: -0.02em` |
| Logo sous-titre `BETTING & GAMING` | DM Sans | SemiBold 600 | 8.5px | `letter-spacing: 0.14em`, uppercase |
| H1 page | Nura | Bold 700 | \~28px | Titres heros et pages |
| H2–H3 sections | DM Sans | Bold 700 | 20–17px | `letter-spacing: -0.01em` |
| Navigation principale | DM Sans | SemiBold 600 | 13px | `letter-spacing: 0.01em` |
| Boutons | DM Sans | SemiBold 600 | 13px |  |
| Corps de texte | DM Sans | Regular 400 | 14px | `line-height: 1.45` |
| Labels / chips | DM Sans | SemiBold 600 | 12px |  |
| Badges | DM Sans | Bold 700 | 9.5px | Uppercase, `letter-spacing: 0.06em` |
| Solde / cotes | DM Sans | Bold 700 | 13px | `font-variant-numeric: tabular-nums` |
| Sous-labels / placeholders | DM Sans | Regular 400 | 10–11px | Couleur `--jc-text-3` |

### Chargement Next.js (`app/layout.tsx`)

```typescript
import localFont from 'next/font/local'

// Wordmark — Nura Variable
const nura = localFont({
  src: '../public/fonts/Nura/Variable Font/Nura-NuraVAR.ttf',
  variable: '--font-nura',
  display: 'swap',
  weight: '100 900',
})

// UI — DM Sans Variable
const dmSans = localFont({
  src: [
    { path: '../public/fonts/DM_Sans/DMSans-VariableFont.ttf', style: 'normal' },
    { path: '../public/fonts/DM_Sans/DMSans-Italic-VariableFont.ttf', style: 'italic' },
  ],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: '100 900',
})

// Fallback headings — Poppins (statique, poids cles seulement)
const poppins = localFont({
  src: [
    { path: '../public/fonts/Poppins/Poppins-SemiBold.ttf', weight: '600' },
    { path: '../public/fonts/Poppins/Poppins-Bold.ttf',     weight: '700' },
    { path: '../public/fonts/Poppins/Poppins-Black.ttf',    weight: '900' },
  ],
  variable: '--font-poppins',
  display: 'swap',
})

// body className : `${nura.variable} ${dmSans.variable} ${poppins.variable}`
```

### Variables CSS a mettre a jour dans `globals.css`

```css
:root {
  --f-wordmark: 'Nura', system-ui, sans-serif;    /* logo uniquement */
  --f-head:     'DM Sans', system-ui, sans-serif; /* h2-h5, nav, boutons */
  --f-body:     'DM Sans', system-ui, sans-serif; /* corps, labels, inputs */
  --f-fallback: 'Poppins', system-ui, sans-serif; /* fallback optionnel */
}
```

> **Note :** Nura est une police locale non-Google — elle ne sera jamais servie par un CDN externe. Tous les fichiers doivent etre places dans `public/fonts/` et commites dans le repo (ne pas les `.gitignore`).

Trois familles, trois roles — le fichier `fonts.zip` fourni contient **DM Sans** en variable font (tous les poids). Poppins et Inter sont charges via Google Fonts.

| Variable | Famille | Usage | Poids utilises |
| --- | --- | --- | --- |
| `--f-head` | **Poppins**, Montserrat, system-ui | Titres (h1–h5), logo, boutons, badges, navigation | 600, 700, 800 |
| `--f-body` | **Inter**, system-ui, -apple-system, Segoe UI | Corps de texte, tableaux, inputs, cotes | 400, 500 |
| *(local)* | **DM Sans** (variable) | Alternative body ou UI specifique | Variable 100–900 |

### Echelle typographique

| Role | Taille | Famille | Poids | Lettre-espacement |
| --- | --- | --- | --- | --- |
| Logo texte | 20px | Poppins | 800 | -0.02em |
| Logo tag | 8.5px | Inter | 600 | 0.14em |
| H1 page | \~28px | Poppins | 700 | -0.01em |
| H2 section | \~20px | Poppins | 700 | -0.01em |
| H3 | \~17px | Poppins | 700 | -0.01em |
| Navigation | 13px | Poppins | 600 | 0.01em |
| Corps | 14px | Inter | 400 | 0 |
| Label / chip | 12px | Inter | 600 | 0 |
| Badge | 9.5px | Poppins | 800 | 0.06em (uppercase) |
| Sous-label | 10–11px | Inter | 400–500 | 0 |
| Monospaced (solde) | 13px | Poppins | 700 | tabular-nums |

### Regles d'application

- `h1`–`h5` : toujours Poppins, `margin:0`, `font-weight:700`, `letter-spacing:-0.01em`
- Boutons : Poppins 600, 13px, `letter-spacing:0.01em`
- Chiffres solde/cotes : `font-variant-numeric: tabular-nums` pour eviter le saut de largeur
- Selection de texte : fond `--jc-gold`, texte `--jc-on-gold`
- Google Fonts import (Next.js) : `next/font/google` pour Poppins et Inter (zero layout shift)
- DM Sans local : `next/font/local` depuis `public/fonts/DM_Sans/DMSans-VariableFont.ttf`

## 4. Espacement et Layout

## 4. Espacement et Layout

### Variables de layout (prototype)

| Variable | Valeur | Usage |
| --- | --- | --- |
| `--gut` | 14px | Gutter horizontal, padding interne des pages |
| `--max` | \~1 400px | Largeur max du container |
| `--h-topbar` | 54px | Hauteur de la topbar |
| `--h-nav` | 46px | Hauteur de la barre de navigation principale |
| `--h-header` | 100px | Hauteur header total (topbar + nav) |

### Breakpoints (Next.js / Tailwind)

| Nom | Min-width | Usage |
| --- | --- | --- |
| `sm` | 640px | Fin du mobile-only |
| `md` | 768px | Tablette — ajustements colonnes |
| `lg` | 1024px | Apparition MainNav, betslip colonne droite |
| `xl` | 1280px | Layout max confortable |
| `2xl` | 1536px | Gestion du max-width container |

### Grille des pages

**Mobile (< 1024px) :** 1 colonne, `padding:0 14px 90px` (90px = clearance TabBar fixe)

**Desktop (>= 1024px) :** layout a 2–3 colonnes selon la page

| Page | Colonnes desktop |
| --- | --- |
| Accueil | 1 colonne (hero full + sections scroll) |
| Sports / Live | `1fr betslip(300px)` — colonne betslip sticky |
| Games / Casino | `grid auto-fill` cartes jeux |
| Promotions | `auto-fill minmax(280px,1fr)` |

### Espacements internes standards

| Element | Valeur |
| --- | --- |
| Gap entre sections de page | 24px |
| Gap entre cartes | 14px (`--gut`) |
| Padding interne carte | 14–16px |
| Padding bouton standard | `0 16px`, hauteur 38px |
| Padding bouton large | `0 24px`, hauteur 46px |
| Padding bouton petit | `0 11px`, hauteur 30px |

## 5. Composants UI

## 5. Composants UI

### Boutons

| Classe | Fond | Texte | Usage |
| --- | --- | --- | --- |
| `.btn-gold` | `linear-gradient(180deg,#FFD24D,#FFC300)` | `--jc-on-gold` | CTA principal (Valide paryaj, Depo) |
| `.btn-primary` | `--jc-primary` | `#fff` | Actions secondaires importantes |
| `.btn-elec` | `--jc-electric` | `--jc-on-gold` | Accent special |
| `.btn-coral` | `--jc-coral` | `#fff` | Alerte / action urgente |
| `.btn-ghost` | `--jc-surface` | `--jc-text-2` | Actions tertiaires, annuler |
| `.btn-outline` | transparent | `--jc-electric` | Contour electrique |

**Tailles :** `.btn-sm` (30px h) · standard (38px h) · `.btn-lg` (46px h) · tous en Poppins 600, `border-radius: --r-md`

**Etats :** `:hover` → glow ou background shift · `:disabled` → `opacity:0.45, cursor:not-allowed`

### Chips (filtres et selections)

- Hauteur : 28px · `border-radius: --r-pill` · font 12px
- Repos : fond `--jc-surface`, bordure `--jc-line`, texte `--jc-text-2`
- Actif (`.is-on`) : fond `--jc-gold`, texte `--jc-on-gold`, `font-weight:700`
- Usage : filtres sport/ligue, methodes de paiement, selections de pari

### Badges

- Hauteur : 18px · `border-radius: --r-pill` · Poppins 800 · 9.5px · uppercase · `letter-spacing:0.06em`
- Variantes : `.badge-gold` / `.badge-coral` / `.badge-elec` / `.badge-live` (avec point pulse)

### Cartes

- Fond `--jc-surface` · bordure `--jc-line` · `border-radius: --r-lg (14px)`
- Cartes evenements : equipes + heure + 3 boutons cotes · selection cote → `.is-on` or
- Cartes jeux : image + nom + bouton Jwe · badge HOT/NOUVO en `.badge-coral`

### Inputs

- Fond `--jc-bg-2` · bordure `--jc-line` · `border-radius: --r-md` · texte 14px Inter
- Focus : `outline: 2px solid --jc-electric`, `outline-offset: 2px`
- Placeholder : `--jc-text-3`

### Cotes (odds buttons)

- Bouton cote : fond `--jc-surface` · texte `--jc-text-2` en haut, valeur `--jc-gold` Poppins 700 en bas
- Selectionne (`.is-on`) : fond `--jc-gold` · texte `--jc-on-gold` · `box-shadow: --glow-gold`
- Flash de mise a jour (live) : animation `pulse` jaune

### Notifications / Toasts

- Position : bas droite, `z-index` eleve
- 3 types : `.ok` (vert) / `.err` (corail) / `.info` (electrique)
- Duree : 3 600ms · animation slide-in depuis la droite · icone FontAwesome

### Scrollbar custom

- Track : transparent
- Thumb : `--jc-surface-3`, `border-radius: --r-pill`
- Thumb hover : `--jc-primary`

## 6. Tokens Radius Ombres Animations

## 6. Tokens — Radius, Ombres et Animations

### Border-radius

| Token | Valeur | Usage |
| --- | --- | --- |
| `--r-xs` | 4px | Focus ring, petits elements |
| `--r-sm` | 6px | Boutons sm, liens nav, items menu |
| `--r-md` | 10px | Boutons standard, inputs, chips carrees, logo-mark |
| `--r-lg` | 14px | Cartes, modales |
| `--r-xl` | 20px | Hero slider, grandes cartes |
| `--r-pill` | 999px | Chips filtres, badges, scrollbar thumb, balance bar |

### Ombres

| Token | Valeur | Usage |
| --- | --- | --- |
| `--sh-1` | `0 1px 2px rgba(0,0,0,.30)` | Elements legers |
| `--sh-2` | `0 4px 14px rgba(0,0,0,.35)` | Cartes, dropdowns |
| `--sh-3` | `0 12px 34px rgba(0,0,0,.45)` | Modales, panel compte |
| `--glow-gold` | `0 0 0 1px rgba(255,195,0,.5), 0 0 18px rgba(255,195,0,.28)` | Bouton gold actif / cote selectionnee |
| `--glow-elec` | `0 0 0 1px rgba(56,189,248,.5), 0 0 18px rgba(56,189,248,.25)` | Focus electrique, nav item actif |

### Animations et transitions

| Token | Valeur | Usage |
| --- | --- | --- |
| `--t-fast` | `.14s cubic-bezier(.4,0,.2,1)` | Hover rapide (boutons, chips) |
| `--t` | `.22s ease` (implicite) | Transitions standard |
| Hero slider | `transform .55s cubic-bezier(.65,0,.35,1)` | Slide fluide |
| Toast | slide-in droite + fade-out | 3 600ms |
| Badge LIVE dot | `pulse 1.4s infinite` | Point blanc clignotant |
| Cote mise a jour | `flash-odds` | Background jaune 400ms |
| Watermark bg | `url(SVG wmpat)` repete | Logo en filigrane 3.8% opacite |

### Gradients principaux

| Nom | Valeur |
| --- | --- |
| Topbar | `linear-gradient(180deg,#0C2550,#0A1F44)` |
| Hero (bleu) | `radial-gradient(900px 420px at 12% 50%,rgba(29,78,216,.55),transparent 62%), radial-gradient(700px 380px at 88% 30%,rgba(56,189,248,.26),transparent 60%), linear-gradient(120deg,#07183A,#0E2A5C)` |
| Hero (or) | Variante avec `rgba(255,195,0,.26)` |
| Hero (corail) | Variante avec `rgba(255,94,91,.30)` |
| Balance bar | `linear-gradient(135deg,#143A6E,#0E2A55)` |
| Avatar | `linear-gradient(135deg,#1D4ED8,#38BDF8)` |
| Grille hero | `linear-gradient(rgba(56,189,248,.055) 1px,transparent 1px)` (overlay) |

## 7. Implementation Next.js

## 7. Implementation Next.js

### Structure des fichiers design

```
jwetcash-web/
├── app/
│   ├── globals.css         # Variables CSS :root (tokens JwetCash)
│   └── layout.tsx          # Import fonts (next/font)
├── public/
│   └── fonts/
│       └── DM_Sans/        # Fonts locales (du fonts.zip fourni)
│           ├── DMSans-VariableFont.ttf
│           └── DMSans-Italic-VariableFont.ttf
└── tailwind.config.ts      # Tokens Tailwind depuis variables CSS
```

### globals.css — variables CSS completes

```css
:root {
  /* Fonds */
  --jc-bg:          #0A1F44;
  --jc-bg-2:        #081A39;
  --jc-surface:     #12325E;
  --jc-surface-2:   #173B6E;
  --jc-surface-3:   #1E4782;
  --jc-line:        rgba(199,215,238,.14);
  --jc-line-strong: rgba(199,215,238,.28);

  /* Couleurs */
  --jc-primary:     #1D4ED8;
  --jc-primary-600: #1740B5;
  --jc-electric:    #38BDF8;
  --jc-gold:        #FFC300;
  --jc-gold-600:    #E0A800;
  --jc-coral:       #FF5E5B;
  --jc-green:       #22C55E;

  /* Texte */
  --jc-text:        #FFFFFF;
  --jc-text-2:      #C7D7EE;
  --jc-text-3:      #8BA3C7;
  --jc-on-gold:     #0A1F44;

  /* Radius */
  --r-xs: 4px;  --r-sm: 6px;  --r-md: 10px;
  --r-lg: 14px; --r-xl: 20px; --r-pill: 999px;

  /* Ombres */
  --sh-1: 0 1px 2px rgba(0,0,0,.30);
  --sh-2: 0 4px 14px rgba(0,0,0,.35);
  --sh-3: 0 12px 34px rgba(0,0,0,.45);
  --glow-gold: 0 0 0 1px rgba(255,195,0,.5), 0 0 18px rgba(255,195,0,.28);
  --glow-elec: 0 0 0 1px rgba(56,189,248,.5), 0 0 18px rgba(56,189,248,.25);

  /* Transitions */
  --t-fast: .14s cubic-bezier(.4,0,.2,1);

  /* Typographie */
  --f-wordmark: 'Nura', system-ui, sans-serif;   /* logo uniquement */
  --f-ui:       'DM Sans', 'Poppins', system-ui, sans-serif;

  /* Layout */
  --gut: 14px;
  --h-topbar: 54px;
  --h-nav: 46px;
}
```

### tailwind.config.ts — extension des tokens

```typescript
import type { Config } from 'tailwindcss'

export default {
  content: ['./app/**/*.{tsx,ts}', './components/**/*.{tsx,ts}'],
  theme: {
    extend: {
      colors: {
        bg:        'var(--jc-bg)',
        'bg-2':    'var(--jc-bg-2)',
        surface:   'var(--jc-surface)',
        'surface-2':'var(--jc-surface-2)',
        primary:   'var(--jc-primary)',
        electric:  'var(--jc-electric)',
        gold:      'var(--jc-gold)',
        coral:     'var(--jc-coral)',
        green:     'var(--jc-green)',
        text:      'var(--jc-text)',
        'text-2':  'var(--jc-text-2)',
        'text-3':  'var(--jc-text-3)',
        'on-gold': 'var(--jc-on-gold)',
      },
      borderRadius: {
        xs: 'var(--r-xs)', sm: 'var(--r-sm)', md: 'var(--r-md)',
        lg: 'var(--r-lg)', xl: 'var(--r-xl)', pill: 'var(--r-pill)',
      },
      boxShadow: {
        1: 'var(--sh-1)', 2: 'var(--sh-2)', 3: 'var(--sh-3)',
        'glow-gold': 'var(--glow-gold)', 'glow-elec': 'var(--glow-elec)',
      },
      fontFamily: {
        head: 'var(--f-head)',
        body: 'var(--f-body)',
      },
    },
  },
} satisfies Config
```

### Chargement des fonts (app/layout.tsx)

```typescript
import localFont from 'next/font/local'

// Wordmark logo uniquement — display:block evite tout FOUT sur le logo
const nura = localFont({
  src: [
    { path: '../public/fonts/Nura/TTF/Nura-Black.ttf', weight: '900' },
    { path: '../public/fonts/Nura/TTF/Nura-ExtraBold.ttf', weight: '800' },
  ],
  variable: '--font-nura',
  display: 'block',
})

// Toute l'UI via la variable font (un seul fichier = tous les poids 100-900)
const dmSans = localFont({
  src: '../public/fonts/DM_Sans/DMSans-VariableFont.ttf',
  variable: '--font-dm-sans',
  display: 'swap',
})

// body className : `${nura.variable} ${dmSans.variable}`
// globals.css : --f-wordmark = var(--font-nura); --f-ui = var(--font-dm-sans)
```

```typescript
// Voir section 3 ci-dessus pour le code complet next/font/local
// body className : `${nura.variable} ${dmSans.variable} ${poppins.variable}`
```
