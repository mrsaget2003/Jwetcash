# Code de conduite

Ce code s'applique à toute personne qui travaille sur JwètCash : mainteneurs, contributeurs, relecteurs. Il couvre le dépôt, les pull requests, les issues et nos échanges privés sur le projet.

## Le respect, d'abord

- On parle aux autres avec respect, en français, en Kreyòl ou en anglais, comme on préfère.
- On critique le code, jamais la personne. Une relecture dit ce qui ne va pas et propose une solution.
- Pas d'insultes, de harcèlement, de moqueries, ni de propos discriminatoires, sous aucune forme.
- On respecte le temps des autres : on prévient quand on prend une tâche, et quand on la lâche.

## Respecter le projet

### La pile

JwètCash tourne sur **Next.js 16 (App Router), React 19 et TypeScript strict**, sans autre dépendance pour l'instant. On ne change pas de framework, de langage ni de gestionnaire de paquets, et on n'ajoute pas de bibliothèque (UI, état, icônes, polices) sans accord préalable d'un mainteneur. La logique métier reste dans `lib/jc/`, l'interface dans `components/jc/`, les styles dans `styles/`.

### Le flux de travail

1. **Contacter** un mainteneur avant de cloner (voir plus bas).
2. **Cloner** le dépôt une fois l'accès accordé.
3. **Créer sa branche** depuis `main` : `feature/mywork-<votre-nom>`.
4. **Commiter et pousser sur sa branche**, puis ouvrir une pull request.
5. **Attendre la relecture** : seul un mainteneur fusionne dans `main`.

### Ce qui est interdit

- **Téléverser directement sur GitHub** : ni push sur `main`, ni fichiers déposés par l'interface web, ni fusion de sa propre pull request.
- Forcer un push sur une branche partagée ou réécrire son historique.
- Commiter un secret (clé d'API, mot de passe, jeton, `.env`).
- Reprendre le logo, les visuels, les textes ou les noms de jeux d'un autre site.
- Copier, publier ou réutiliser le code, la charte ou les captures hors du projet : le code est propriétaire (voir [`LICENSE`](LICENSE)).

## Le produit

JwètCash est un site de paris réservé aux 18 ans et plus. On n'écrit rien qui pousse à jouer plus qu'on ne peut se le permettre, on ne cache jamais une condition de bonus, et les outils de jeu responsable (limites, pause, auto-exclusion) restent toujours accessibles.

## Signaler un problème

Un comportement inacceptable, une question sur ces règles, un doute avant de cloner : écrivez-nous.

- [casimirgardimy8@gmail.com](mailto:casimirgardimy8@gmail.com)
- [mrsaget2003.dev@gmail.com](mailto:mrsaget2003.dev@gmail.com)

Les signalements restent confidentiels. Les mainteneurs peuvent retirer un commentaire, refuser une contribution ou retirer l'accès au dépôt à quiconque ne respecte pas ce code.
