# JwètCash — Identité visuelle officielle

> **Slogan : « Antre nan jwèt la. »**

## 1. Identité de marque

| Élément | Identité retenue |
|---|---|
| Nom de marque | **JwètCash** |
| Slogan | **Antre nan jwèt la.** |
| Secteur | Divertissement et jeux en ligne : paris sportifs, jeux, loterie/borlette et casino, selon l'offre et les autorisations applicables |
| Public et ton | Jeune, créole, énergique, confiant et accessible |
| Promesse de marque | Une expérience de jeu simple, rapide et pensée pour le public haïtien |
| Appel à l'action principal | **Antre nan jwèt la.** |

## 2. Palette officielle de couleurs

`style.css` est la source de vérité pour toutes les couleurs. La base reste sombre et neutre (bleu-ardoise profond), avec un duo d'accents complémentaires — orange chaud pour l'action, sarcelle pour la marque — et un rouge carmin réservé aux alertes ponctuelles.

| Couleur | Token CSS | Code HEX | Rôle |
|---|---|---|---|
| Fond principal | `--color-bg-primary` | `#131A22` | Fond principal, navigation et grandes surfaces |
| Surface | `--color-surface` | `#24465C` | Cartes, panneaux, sections et formulaires |
| Brand | `--color-brand` | `#2E9C94` | Éléments de marque, badges "en direct", actions secondaires |
| Brand (hover) | `--color-brand-hover` | `#257E77` | État survol/pressé des éléments de marque |
| Lien / actif | `--color-link` | `#38BDF8` | Liens, états actifs et interactions |
| Lien (hover) | `--color-link-hover` | `#0EA5E9` | État survol des liens |
| Accent signature | `--color-accent` | `#E8491C` | Accent signature, boutons principaux et mises en avant |
| Accent (hover) | `--color-accent-hover` | `#C73C13` | État survol/pressé des boutons principaux |
| Alerte | `--color-alert` | `#C13A52` | Promotions, alertes et urgences ponctuelles |
| Alerte (hover) | `--color-alert-hover` | `#A32D42` | État survol des éléments d'alerte |
| Texte principal | `--color-text-primary` | `#DDE1EC` | Titres et textes principaux sur fonds sombres |
| Texte secondaire | `--color-text-secondary` | `#9AA3B5` | Textes secondaires et informations complémentaires |

### Règles d'utilisation

- **Fond principal :** `--color-bg-primary` (#131A22).
- **Surfaces et cartes :** `--color-surface` (#24465C).
- **Titres :** `--color-text-primary` (#DDE1EC).
- **Boutons principaux / CTA :** `--color-accent` (#E8491C), texte `--color-bg-primary` pour le contraste.
- **Marque, badges secondaires, "en direct" :** `--color-brand` (#2E9C94).
- **Liens et focus clavier :** `--color-link` (#38BDF8).
- **Promotions et alertes :** `--color-alert` (#C13A52), avec parcimonie.
- **Textes secondaires :** `--color-text-secondary` (#9AA3B5).
- Chaque couleur interactive (brand, lien, accent, alerte) a sa variante `-hover`, légèrement assombrie — à utiliser systématiquement sur les états survol/pressé.

## 3. Typographie

| Usage | Police | Poids | Token |
|---|---|---|---|
| Logo / wordmark uniquement | Fichier de marque fourni (SVG ou JPG) | — | `public/_logo/JPG/` |
| Titres marketing, bannières, accroches | **Poppins** | Medium/SemiBold | `--font-heading` |
| UI, corps de texte, boutons, labels | **DM Sans** | Regular/Medium | `--font-body` |
| Chiffres, cotes, montants | **DM Sans** (chiffres tabulaires) | Medium | `--font-body` |

**Règles :**

- Le nom et le symbole de marque sont affichés depuis le fichier logo officiel. Ne pas recomposer le logo en texte ni générer une variante.
- **Poppins** porte le ton énergique et créole de la marque — réservé aux titres de section et accroches marketing (promos, écrans d'accueil).
- **DM Sans** reste la police fonctionnelle : boutons, formulaires, cotes sportives, montants — sa lisibilité en petite taille et ses chiffres tabulaires la rendent indispensable sur mobile.

## 4. Logo et signature

- Utiliser le fichier officiel `public/_logo/JPG/full-logo-accent.svg` (ou `full-logo-white.jpg` si le fond l'exige). Ne jamais le recréer ni ajouter le nom à côté.
- **Fond privilégié :** fond principal sombre (`--color-bg-primary`).
- Le slogan peut apparaître dans les contenus éditoriaux, mais ne se substitue pas au logo.

## 5. Direction artistique — du match au coupon

- Présenter les rencontres comme une liste de marchés lisible : compétition et heure, équipes, puis les cotes 1/X/2.
- Le coupon accompagne les marchés sur grand écran et suit leur liste sur mobile. Une cote choisie apparaît dans le coupon dès sa sélection.
- Les pages de jeux privilégient des lignes de catalogue simples; une offre absente reste un état vide, pas une promotion inventée.
- Les surfaces de travail restent bleu-ardoise et peu saturées. Utiliser l'orange de marque pour l'action et la cote sélectionnée, le teal pour la marque et les états réellement actifs.
- Réserver les séparateurs aux listes de marchés et aux choix de coupon. Éviter les conteneurs imbriqués, les halos, les grilles décoratives et les ombres lumineuses.
- Navigation horizontale sur grand écran et navigation fixe sur mobile; toutes les sections doivent rester accessibles sur les deux.
- Espacements sur une grille de 4 px, avec au moins 44 px de hauteur pour les contrôles tactiles.

## 6. Exemples de libellés

| Contexte | Texte |
|---|---|
| Accueil | **JwètCash — Antre nan jwèt la.** |
| Paris sportifs | « Chwazi match ou, mete chans ou. » |
| Jeux en direct | « Jwèt la ap mache kounye a. » |
| Bonus | « Pwofil ou, avantaj ou. » |
| Bouton principal | « Antre nan jwèt la. » |
| Bouton secondaire | « Chwazi chans ou. » |

## 7. Principes de cohérence

1. `style.css` est la source de vérité — toute évolution de couleur, typo ou forme s'y fait d'abord, puis se répercute dans ce document.
2. Le fond sombre neutre (`--color-bg-primary`) doit rester la couleur de fond dominante.
3. L'accent signature orange (`--color-accent`) doit rester l'accent d'action le plus reconnaissable — boutons et CTA.
4. La sarcelle (`--color-brand`) sert la marque et le "en direct", sans jamais remplacer l'accent signature sur un CTA principal.
5. Le bleu électrique guide l'interaction (liens, états actifs), pas la mise en avant produit.
6. Le rouge carmin (`--color-alert`) doit rester ponctuel — alertes et urgences uniquement.
7. Les marchés sont organisés en lignes; une surface ou un séparateur n'apparaît que s'il clarifie une interaction ou un groupe.
8. Préserver un contraste suffisant entre le texte et son arrière-plan.

---
