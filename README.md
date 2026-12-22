# JwetCash

Interface de démarrage pour la plateforme JwetCash, construite avec Next.js App Router, React et TypeScript.

## Démarrer

Prérequis : Node.js 20.9 ou plus et npm. L’environnement de cette installation utilise Node.js 26.15.0 et npm 11.21.3.

```sh
npm install
npm run dev
```

Puis ouvrir `http://localhost:3000`. Les scripts de production sont `npm run build` et `npm start`.

## Pages incluses

- `/` : accueil, matchs et coupon de démonstration
- `/sports` : marchés sportifs de démonstration
- `/live` : état de préparation au flux temps réel
- `/games`, `/casino` et `/promotions` : sections de présentation

Les événements, cotes, solde et gains sont des exemples locaux. Aucun pari ni paiement réel n’est envoyé. Les intégrations backend, fournisseurs de cotes et paiements restent à connecter selon `docs/specs/JwetCash - TRD (Technical Requirements Document).md`.

## Design et ressources

`style.css` et `typography.css` définissent les tokens visuels et les rôles typographiques. `app/globals.css` porte les styles des composants et les règles responsive. La structure reprend le prototype `prototype/jwetcash-final` conservé dans l’historique Git. Les fontes WOFF2 sont chargées localement avec `next/font/local`, le logo vient de `public/_logo/` et les icônes utilisent `@tabler/icons-react`.

Les skills installés pour les agents sont listés dans [docs/skills/README.md](docs/skills/README.md), dans `.agent/skills/` et `.claude/skills/`.
