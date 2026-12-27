---
name: jwetcash-ui
description: Charte et règles d'interface de JwètCash (paris sportifs + jeux, Haïti). À charger avant toute modification d'écran du prototype (prototype/) ou de l'app Next.js (app/, components/) — couleurs, polices, logo, mise en page type golcash, composants (match, cote, coupon, boutons image), périmètre de lancement, marchés de paris et textes en kreyòl. Se déclenche sur /jwetcash-ui, « UI JwètCash », « charte JwètCash », « style JwètCash ».
---

# jwetcash-ui — l'interface JwètCash

Source de vérité : `docs/JwetCash - VISUAL IDENTITY.md` et `style.css` (officiels).
`docs/specs/JwetCash - DESIGN.md` en est la traduction technique (tokens, composants).
L'interface est une app Next.js (App Router) : pages dans `app/`, composants dans `components/jc/`,
logique métier dans `lib/jc/`, CSS dans `styles/`. L'ancien dossier `prototype/` a été supprimé (déc. 2026).
Ce skill dit *avec quoi* ; `saga-better-ui`, `impeccable`, `emil-design-eng` disent *comment*.

## 0. Règle n° 1 — le prototype montre le produit, pas le prototype

Le prototype sert à **voir l'interface telle qu'elle sera**. Aucun texte visible ne doit parler
de démo, de maquette, de prototype, de données d'exemple, de « RNG », de « backend à brancher »,
de « mòd demo » ni de bouton « remettre le solde ». Ces mentions vont dans le code (commentaires)
ou dans `CHANGELOG.md`, jamais à l'écran.

## 1. Couleurs — tokens (`styles/jwetcash.css`, dérivés de `style.css`)

| Rôle | Token | Hex | Règle |
|---|---|---|---|
| Fond (60 %) | `--color-bg-primary` → `--jc-bg` | `#131A22` | fond dominant, nav |
| Fond creux | `--jc-bg-2` | `#0E141B` | champs, lignes de marché |
| Carte | `--jc-surface` | `#1B2A37` | cartes, panneaux, boutons image |
| Surface (30 %, officielle) | `--color-surface` → `--jc-surface-2` | `#24465C` | cote au repos, survol |
| Surface haute | `--jc-surface-3` | `#2B5470` | survol d'une cote, pressé |
| Accent (10 %) | `--color-accent` → `--jc-accent` | `#E8491C` | CTA, cote choisie, gains |
| Accent pressé | `--color-accent-hover` → `--jc-accent-hover` | `#C73C13` | |
| Marque / live | `--color-brand` → `--jc-brand` (survol `--jc-brand-hover`) | `#2E9C94` | badge EN DIRÈK, marque, états actifs réels |
| Lien / focus | `--color-link` → `--jc-link` (survol `--jc-link-hover`) | `#38BDF8` | liens, focus clavier, onglet actif |
| Alerte | `--color-alert` → `--jc-alert` (survol `--jc-alert-hover`) | `#C13A52` | erreurs, urgences — rare |
| Texte | `--color-text-primary` | `#DDE1EC` | titres, texte |
| Texte 2 | `--color-text-secondary` | `#9AA3B5` | infos secondaires |

Classes : `.btn-accent` (CTA), `.btn-brand`, `.btn-link`, `.btn-alert`, `.btn-ghost`, `.btn-outline` ;
`.badge-accent`, `.badge-alert`, `.badge-link`, `.badge-live` ; `.text-accent`, `.text-link`.
Les anciens noms (or, corail, électrique) n'existent plus : ne jamais les réintroduire.

- Un seul accent d'action : l'orange. La sarcelle ne remplace jamais un CTA principal.
- Texte sur orange : `#131A22` (contraste 4,5:1), DM Sans Medium.
- Interdits : halos, lueurs (`--glow-*`), grain, filigrane « JwètCash » répété, dégradés mesh,
  grilles décoratives, ombres colorées. Une ombre = `0 8px 24px rgba(0,0,0,.35)` pour ce qui flotte.

## 2. Polices

| Usage | Police | Fichier |
|---|---|---|
| Logo | image officielle `public/_logo/PNG/full-logo-accent-transparent.png`, copie détourée `public/_logo/web/full-logo-accent-nav.png` (mobile : `logo-accent-nav.png`) | — |
| Titres, accroches | **Poppins** SemiBold 600 (seule graisse chargée) | `public/fonts/Poppins-Full-Version/…` |
| Interface, cotes, montants | **DM Sans** Regular 400 / Medium 500 (`b`, `strong` : 600), chiffres en Medium `tabular-nums` | `public/fonts/DM_Sans/DMSans-VariableFont.woff2` |

Échelle : 12 · 13 · 14 (corps) · 16 · 20 · 24 · 32. Jamais de texte < 11 px.
Aucune police servie par un CDN.

## 3. Logo

- Toujours le dessin officiel (marque « JC » + mot JwètCash), jamais recomposé en texte libre,
  jamais recoloré hors des variantes fournies (accent, blanc, monochrome).
- Fond sombre `#131A22`. Hauteur : 26 px dans la barre du haut, 24 px dans le pied de page.
- Icônes : Font Awesome + Boxicons pleines (`bx bxs-…`, sous-ensemble dans `styles/vendor/boxicons/`). Libellés en casse de phrase, jamais de capitales espacées.

## 4. Mise en page (modèle : golcash)

Accueil, de haut en bas :
1. **Barre du haut, une seule ligne** (64 px, collante) : logo · nav **Akèy · Espò · Dirèk
   (compteur) · Jwèt · Istorik** (5 entrées ; Istorik ouvre l'historique des paris du compte, demande
   la connexion pour un invité, pastille = paris sportifs en cours ; actif = soulignement sarcelle) · recherche · thème (lune / soleil) · langue [drapeau][code] ·
   Konekte / Enskri (invité) ou solde · notifications · compte (membre). Pwomosyon vit dans le
   tiroir et le pied de page, plus dans la nav.
2. **≤ 1023 px = app** : menu · logo-marque · drapeau · actions (56 px) ; pas de pied de page
   (ses liens, la langue, le thème et les moyens de paiement sont dans le tiroir) ; barre fixe de
   **5 onglets** identiques à la nav. Invité / membre : `.guest-only` / `.auth-only` pilotées par
   `body.is-auth`.
3. **Langue** : v1 = français (défaut) + Kreyòl (`LANGS = ['fr','ht']`, `jc_lang`). en / es restent
   dans le dictionnaire pour plus tard.
4. **Thème** : sombre par défaut, clair au choix (`lib/jc/theme.ts`, `jc_theme`,
   `<html data-theme>`). En clair, le chrome (barre du haut, tiroir, pied de page, onglets) et les
   cartes posées sur une image restent ardoise. Jamais `color:#fff` sur une surface neutre :
   `var(--jc-hi)` ; orange employé comme texte : `var(--jc-accent-ink)`.
3. **Carrousel de bannières promo** (`public/images/banner/`) : image 16:5 bureau / 16:8 mobile,
   texte + CTA dans une barre (`figcaption.bn-bar`) sous l'image — jamais posés sur l'image.
   Les images ne servent qu'aux promos.
4. **Pastilles** (`nav.pills`) : An dirèk (compteur) · Foutbòl · Tenis de tab · Avyatè ·
   Min Dyaman · Dè Rapid — icône + libellé kreyòl + compteur. Plus de boutons image.
5. **Tableau de paris** (`JC_BOARD`, modèle « board ») : matchs en lignes groupées par ligue.
   Espò / An dirèk : sports et ligues à gauche (≥ 1024 px ; puces de ligue en dessous),
   tableau au centre, coupon à droite.
6. **An dirèk kounye a** (foot + tenis de tab), puis **Gwo match**, **Miltip jounen an**,
   **Tenis de tab**, **Jwèt rapid** (Avyatè en tête), **Pwomosyon**.
7. Colonne coupon à droite ≥ 1180 px ; en dessous, feuille du bas ouverte par le bouton flottant. Pas de bouton coupon sur les jeux rapides.
8. **Pied de page sobre** : marque, 3 colonnes de liens (Paryaj · Jwèt rapid · Èd), moyens de
   paiement, puis une ligne 18+ · jeu responsable · liens légaux · ©.

Grille : espacements 4 · 8 · 12 · 16 · 24 · 32 ; cibles tactiles ≥ 44 px ; largeur max 1440 px ;
gouttière 16 px mobile, 24 px bureau. Aucun défilement horizontal de page (seules les rangées
de pastilles défilent).

## 5. Composants

- **Bloc de ligue** `.bt` (`container-type:inline-size`) : en-tête `.bt-lg` (étoile ou icône,
  ligue, pays, intitulés de colonnes), puis lignes `.bt-row` de 52 px (56 px au tactile) :
  heure + jour (ou minute live sarcelle, « Fini » grisé) · équipes + score · cotes · « +N ».
  Foot : 1 / X / 2, puis 1X / 12 / X2 et Total gòl en mode `is-full`. Tenis de tab : 1 / 2.
  Requêtes de conteneur : ≤ 860 px groupe 3 masqué, ≤ 660 px groupe 2 masqué, ≤ 460 px cotes
  de 52 px, sans « +N » ni pays.
- **Cote** `.bo` : 36 px de haut (40 px tactile), fond `--jc-surface-2`, **valeur seule** en DM Sans
  500 tabulaire (la ligne du total en `<small>`). Choisie : fond orange, texte `#131A22`.
  Variation live : triangle ▲ sarcelle / ▼ alerte qui s'efface ; match fini = désactivée.
  `JC_BOARD.patch()` met à jour heure, score, cotes et état sans redessiner.
- **Coupon** : modes Senp / Miltip / Sistèm, mise totale toujours affichée, gain plafonné.
  Onglets Koupon · Ouvè · Istorik. Carte de pari `.bet` : sélections avec icône d'état et score,
  mise, gain potentiel, bouton **Kachout <montant>** → confirmation en ligne (Wi / Non) ;
  « suspendu » quand un marché est fermé.
- **Compte** : Retrè (chiffres clés `.kpi`, mises à jouer, retraits en cours), Verifikasyon,
  Tranzaksyon (journal).
- **Jwèt ekitab** `details.g-fair` : manche + nonce, empreinte SHA-256 annoncée avant, graine
  client, graine serveur révélée après, bouton « Verifye manch lan ».
- **Badge EN DIRÈK** : sarcelle, point qui pulse (immobile si `prefers-reduced-motion`).
- Mouvement : 150–250 ms, `cubic-bezier(.23,1,.32,1)`, transform/opacity seulement ;
  appui `scale(.97)` ; survol seulement sous `@media (hover:hover) and (pointer:fine)`.

## 6. Périmètre de lancement

Football · Matchs en direct · Tenis de tab · Jeux rapides (Avyatè en tête, Min Dyaman,
Dè Rapid). Tout le reste (kazino, kazino live, espò vityèl, e-sport, autres sports, tournois,
Wou Chans, Keno, Plinko) est listé dans `CHANGELOG.md` → « Feuille de route » et n'apparaît pas
dans la navigation.

## 7. Marchés de paris (ordre d'affichage)

**Foutbòl** — Prensipal : Rezilta match (1X2) · Doub chans · Toude ekip make (Wi/Non) ·
Total gòl (Plis/Mwens 0.5→4.5) · Andikap · Mi-tan · Mi-tan/Fen match · Skò egzak ·
**Estatistik** : Total kòne, Total kat jòn, Tir kadre (Plis/Mwens), Premye ekip ki make.
En direct en plus : Pwochen gòl, Rezilta rès match la.

**Tenis de tab** — Ganyan match (1/2) · Andikap set (±1.5) · Total pwen (Plis/Mwens) ·
Skò egzak an set (3-0, 3-1, 3-2…) · Ganyan 1ye set · Total set (Plis/Mwens 3.5).
En direct : Ganyan set an kou, Pwochen pwen.

## 8. Ton et textes

Français par défaut, Kreyòl au choix (v1 : fr + ht). Phrases courtes, verbes d'action.
Mots à éviter à l'écran : démo, test, exemple, beta, « bientôt » sans date.

**Règle de traduction** : tout texte visible passe par `k('texte Kreyòl', { var })` (`lib/jc/i18n.ts`),
appelé au rendu ou au moment de l'action, jamais au chargement d'un module. Ajouter la traduction
française dans `lib/jc/fr.ts` (`FR` pour un texte exact, `FR_RX` pour un texte calculé). Les données
de `lib/` (marchés, choix, régions, jours, journal, messages d'erreur) restent en Kreyòl et sont
traduites à l'affichage (`k(m.market)`, `k(err)`). Même mot, deux sens : suffixe `@contexte`
(`'Anile@st'` = Annulé). Une page serveur utilise `<Tx s="…" />`. Ne jamais nommer une variable `k`
dans un composant qui affiche du texte.

## 9. Avant de dire « fini »

- `npx tsc --noEmit`, `npm run dev`, puis captures à 360, 390, 768, 1280 et 1440 px, **dans les deux thèmes**, regardées.
- Pas de défilement horizontal ; zones tactiles ≥ 44 px ; contraste 4,5:1 sur le texte courant.
- `grep -ri "demo\|démo\|egzanp" components/jc app` → aucun texte visible.
- Le direct bouge (minute, score, cotes) sans casser la mise en page ; une bannière manquante n'affiche jamais d'icône cassée.
