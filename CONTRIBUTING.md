# Contribuer à JwètCash

Merci de vouloir aider. JwètCash est un projet **privé et propriétaire** (voir [`LICENSE`](LICENSE)) : on ne contribue pas sans nous avoir parlé d'abord.

## 1. Nous contacter avant de cloner

Écrivez à l'un de nous **avant** de cloner ou de copier quoi que ce soit :

- [casimirgardimy8@gmail.com](mailto:casimirgardimy8@gmail.com)
- [mrsaget2003.dev@gmail.com](mailto:mrsaget2003.dev@gmail.com)

Dites-nous en quelques lignes qui vous êtes, ce que vous voulez faire (correctif, écran, fonctionnalité) et votre pseudo GitHub. On vous répond avec un accès au dépôt et, si besoin, la tâche à prendre.

Sans accord écrit de notre part, vous n'avez pas le droit d'utiliser, de copier ni de redistribuer le code, les visuels ou la charte.

## 2. Préparer son poste

Une fois l'accès accordé :

```bash
git clone git@github.com:mrsaget2003/jwetcash.git
cd jwetcash
npm install
npm run dev        # http://localhost:3000
```

Pas de nouvelle dépendance (paquet npm, police, bibliothèque d'icônes) sans en parler avant : la pile est volontairement courte (Next.js 16, React 19, TypeScript strict).

## 3. Travailler sur sa branche

On ne travaille **jamais** directement sur `main`.

```bash
git checkout main
git pull
git checkout -b feature/mywork-<votre-nom>     # ex. feature/mywork-gardimy
```

- Une branche par personne ; pour un sujet précis, une branche dédiée (`fix/coupon-mise-max`, `feat/depot-2-etapes`).
- Des commits courts, un sujet par commit, message à l'impératif (« Corrige le plafond de gain du coupon »).
- Récupérez `main` régulièrement (`git pull --rebase origin main`) pour éviter les gros conflits.

## 4. Avant d'ouvrir une pull request

- [ ] `npx tsc --noEmit` passe sans erreur.
- [ ] L'écran est vérifié à **390, 820 et 1440 px**, en thème **sombre et clair**, sans défilement horizontal.
- [ ] Tout texte visible passe par `k('texte Kreyòl')` et sa traduction est dans `lib/jc/fr.ts`.
- [ ] Les montants restent en centimes entiers ; aucun résultat ni gain calculé dans le composant.
- [ ] Aucun visuel, logo, texte ni nom de jeu repris d'un autre site.
- [ ] Aucun secret dans le code (clé, mot de passe, jeton). Les variables vont dans `.env.local`, jamais commité.
- [ ] Le `CHANGELOG.md` dit ce qui change pour le joueur.

Puis :

```bash
git push -u origin feature/mywork-<votre-nom>
```

et ouvrez une pull request vers `main` sur GitHub, avec ce qui change, pourquoi, et une capture mobile et bureau. Un mainteneur relit et fusionne : ne fusionnez pas vous-même.

## 5. Ce qu'on ne fait pas

- Pousser sur `main`, forcer un push (`--force`) sur la branche d'un autre, ou réécrire l'historique partagé.
- Téléverser des fichiers directement sur GitHub par l'interface web : tout passe par une branche et une pull request.
- Commiter `.env`, `.claude/settings.local.json` ou `docs/research/`.
- Publier le code, des captures ou la charte ailleurs (dépôt public, réseaux, portfolio) sans notre accord.

Les règles de comportement sont dans [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). Une faille de sécurité se signale en privé : voir [`SECURITY.md`](SECURITY.md).
