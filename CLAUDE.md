@AGENTS.md

# JwètCash

Site haïtien de paris sportifs et de jeux rapides. Montants en gourdes (G / HTG).
**Français par défaut**, Kreyòl au choix (v1 : fr + ht). Next.js 16 (App Router), React 19, TypeScript strict.
Logique métier dans `lib/jc/`, interface dans `components/jc/`, styles dans `styles/`.

## Skills
- Identité, composants, règles d'interface : `jwetcash-ui` (source de vérité visuelle)
- Sports, coupon, dépôt, FAQ : `jwetcash-ui-paryajlakay`
- Jeux rapides, scènes 3D, équité : `jwetcash-ui-paryajpam`
- Suivi de pari, cash-out, direct : `jwetcash-ui-goalcash`

## Règles d'interface
1. **Rien à l'écran ne parle de démo**, de maquette, de prototype ni de données d'exemple.
2. **Une seule identité : la charte officielle.** Ardoise `#131A22`, orange `#E8491C`, sarcelle `#2E9C94`, DM Sans + Poppins 600, coins en squircle (`corner-shape: squircle`, les objets ronds restent ronds), thèmes sombre et clair. `style.css` et `typography.css` (racine) sont les fichiers officiels : ne pas les modifier.
3. **Tout texte visible passe par `k('texte Kreyòl')`** (`lib/jc/i18n.ts`) avec sa traduction dans `lib/jc/fr.ts`. Jamais deux langues sur un même écran.

- Mobile d'abord. Vérifier 390, 820 et 1440 px, sans défilement horizontal, en thème sombre et clair.
- Orange = l'action principale, une par écran. Sarcelle = direct et état actif.
- Navigation : 5 onglets. Menu des sports et coupon fixes pendant le défilement sur bureau.
- Périmètre de lancement : football, matchs en direct, tennis de table, Avyatè, Min Dyaman, Dè Rapid. Le reste va dans la feuille de route du `CHANGELOG.md`.
- Jeux : scène 3D Three.js (modèles Blender, glTF) avec repli 2D automatique ; la scène montre le résultat, elle ne le décide pas.
- Aucun logo, visuel, texte ni nom de jeu repris d'un autre site. Les captures d'étude restent dans `docs/research/` (ignoré par git), jamais dans `public/`.

## Règles d'argent
- Montants en centimes, entiers. Arrondi vers le bas.
- Résultats, cotes et gains calculés côté serveur (aujourd'hui `lib/jc/engine.ts`, demain Supabase / Convex). Le client affiche.
- Débit, partie et crédit dans une seule transaction, avec clé d'idempotence.
- Ne pas modifier une table de gains sans relancer les tests.
- 18 ans et plus ; limites de dépôt, de pertes et de temps vérifiées côté serveur.

## Textes
- Phrases courtes, boutons qui disent l'action (et le montant quand il y en a un).
- Montant ou délai inconnu : « à définir », jamais une valeur inventée.

## Git
- Branche de travail : `feature/mywork-mrsaget2003`. Commit et push seulement sur demande.
- Ne jamais commiter `.env`, `.claude/settings.local.json`, ni `docs/research/`.
