# Ce qui reste à faire — JwètCash

État au 26 déc. 2026, après le commit `bed7c39` (fusionné dans `main`). Ce qui est fait, version par version : [`CHANGELOG.md`](CHANGELOG.md).

## À corriger tout de suite

- [ ] **Bannières de l'accueil** : les images de `public/images/banner/` ont été retirées. Le carrousel affiche une icône à la place et la console signale les fichiers introuvables. Remettre des visuels (même nom de fichier) ou retirer les bannières concernées.
- [ ] **Drapeaux** : chercher et ajouter les drapeaux qui manquent dans `public/images/flags/` (aujourd'hui dessinés en SVG dans `components/jc/flag.tsx` : `gb-eng`, `it`, `eu`, `br`, `world`, `americas`).
- [ ] **Logos des ligues** (`public/images/leagues/`) : ce sont des copies générées par IA des logos officiels (Ligue 1, LaLiga, Bundesliga, Premier League). Cela contredit la règle « aucun logo repris d'un autre site ». À trancher avant la mise en ligne : licence officielle, ou retour aux drapeaux.
- [ ] **ESLint** : la configuration actuelle ne se lance pas. La réparer pour que `npm run lint` fonctionne.

## Interface (prototype)

- [ ] Onglets « À venir / Direct » et carrousel « Top matchs » sur l'accueil.
- [ ] Mise en page tablette (820 px) : sports à gauche, liste à droite, coupon en feuille depuis le bas.
- [ ] Dépôt en deux étapes (moyen de paiement, puis montant et confirmation).
- [ ] Écran « Mes limites » dédié (dépôt, pertes, durée de session, pause, auto-exclusion).
- [ ] Squelettes de chargement à la taille du contenu (listes de matchs, coupon, compte).
- [ ] Onglet « Aviateur » de la barre du bas : il s'allume sur tous les jeux rapides ; ne l'allumer que sur Avyatè.
- [ ] Pluriels : « 1 matchs », « sélection(s) », « pari(s) ». Gérer le singulier et le pluriel dans `k()`.
- [ ] Visuels définitifs des jeux rapides (`public/images/jeux/`, aujourd'hui des visuels d'attente).
- [ ] Délais inconnus affichés « à définir » : dépôt non crédité, retrait, première réponse à un signalement de sécurité. Les fixer quand on les connaît.

## Règles d'argent

- [ ] Coupon en centimes entiers de bout en bout (mise, gain possible, bonus), arrondi vers le bas.
- [ ] Bonus du premier dépôt dans les réglages admin (`lib/jc/settings.ts`), au lieu des valeurs écrites dans les textes.

## Serveur et produit (feuille de route)

- [ ] **Serveur** (Supabase ou Convex) : portefeuille, tirages des jeux et flux de cotes côté serveur ; débit, partie et crédit dans une seule transaction avec clé d'idempotence ; limites de jeu responsable vérifiées par le serveur ; âge minimum.
- [ ] **Tableau de bord admin** protégé (rôle admin côté serveur) qui écrit les réglages.
- [ ] **Paiements réels** MonCash et NatCash.
- [ ] **Jeux en 3D** (Three.js, modèles Blender en glTF) pour Avyatè, Min Dyaman et Dè Rapid, avec le repli 2D actuel.
- [ ] Plus tard : autres sports, casino, sports virtuels, fidélité, connexion Google / Apple (voir « Feuille de route » dans le CHANGELOG).

## Outils pour les développeurs

Skills Claude Code du projet, versionnés dans `.claude/skills/` :

- `jwetcash-ui` : charte, composants, règles d'interface (source de vérité visuelle) ;
- `jwetcash-ui-paryajlakay` : sports, coupon, dépôt, FAQ ;
- `jwetcash-ui-paryajpam` : jeux rapides, scènes 3D, équité ;
- `jwetcash-ui-goalcash` : suivi de pari, cash-out, direct ;
- `saga-better-ui`, `master-design` : méthode d'interface et d'identité.

Skills tiers, listés dans `.claude/skills.json` et **installés automatiquement depuis GitHub** au premier lancement de Claude Code dans le projet (hook `SessionStart` de `.claude/settings.json`) :

- `charles-unslop`, `charles-polish`, `charles-design-principles`, `charles-design-laws`, `charles-ux-animation`, `charles-app-audit` (LemonFace0309/charles-skills) ;
- `emil-design-eng`, `apple-design`, `gestures` (emilkowalski/skills) ;
- `impeccable` (pbakaus/impeccable), `frontend-design` (anthropics/skills), `design-taste-frontend` (Leonxlnx/taste-skill).

Sans Claude Code ou en cas d'échec : `npm run skills`. Pour les mettre à jour : `npm run skills:update`. Pour en ajouter un : une ligne dans `.claude/skills.json` (nom, dépôt, dossier). Ils ne sont pas commités (`.gitignore`).

Les règles du projet sont dans `CLAUDE.md` et `AGENTS.md`.
