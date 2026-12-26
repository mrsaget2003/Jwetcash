<div align="center">

<img src="public/_logo/PNG/full-logo-accent-transparent.png" alt="JwètCash" width="320">

### Paris sportifs et jeux rapides, en gourdes

Football, matchs en direct, tennis de table et trois jeux rapides : Avyatè, Min Dyaman et Dè Rapid.<br>
Pensé pour Haïti : montants en gourdes (G / HTG), dépôt MonCash et NatCash, français par défaut, Kreyòl au choix.

<br>

![Statut](https://img.shields.io/badge/Statut-prototype-E8491C?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-16-131A22?style=for-the-badge)
![Licence](https://img.shields.io/badge/Licence-propri%C3%A9taire-2E9C94?style=for-the-badge)

</div>

<br>

<p align="center">
  <img src="_README/assets/desktop.jpg" alt="JwètCash sur ordinateur : bande des catégories, matchs en direct et coupon" width="900">
</p>

---

## Ce que fait JwètCash

On choisit un match, on touche une cote, on mise. Tout se lit de gauche à droite : sport, compétition, match, cote, coupon.

- **Football et tennis de table**, avant-match et en direct, avec les cotes qui bougent et le score en temps réel.
- **Coupon** simple, combiné ou système, gain possible toujours affiché, bonus combiné jusqu'à +20 %, betcode pour partager un coupon, QuickBet pour parier d'une touche.
- **Cash-out** sur les paris en cours, suspendu quand le marché ferme.
- **Jeux rapides** : Avyatè (le multiplicateur grimpe, on encaisse avant l'envol), Min Dyaman (25 cases, 3 bombes) et Dè Rapid (la somme de deux dés). Chaque manche est vérifiable : son empreinte SHA-256 est affichée avant de jouer, la graine est révélée après.
- **Portefeuille** en gourdes : dépôt et retrait MonCash / NatCash, historique des transactions, bonus du premier dépôt du jour.
- **Jeu responsable** : réservé aux 18 ans et plus, limites de dépôt, de pertes et de durée de session, pause et auto-exclusion.
- **Réglages administrables** : montants, moyens de paiement, frais, bonus et horaires de l'assistance se règlent dans `lib/jc/settings.ts`, que le futur tableau de bord admin pilotera.

---

## Les écrans

<p align="center">
  <img src="_README/assets/mobile.jpg" alt="JwètCash sur mobile : accueil, matchs en direct et Avyatè" width="860">
</p>

<p align="center"><sub>Accueil · En direct · Avyatè</sub></p>

Mobile d'abord : barre du bas à cinq onglets (Menu · Top paris · Direct · Aviateur · Mes paris), coupon en bandeau flottant. Sur ordinateur, menu des sports et coupon restent fixes pendant le défilement. Thèmes sombre et clair.

---

## Feuille de route

- ✅ Interface complète en Next.js : accueil, sports, direct, jeux rapides, promotions, FAQ, compte
- ✅ Logique métier dans `lib/jc/` : cotes, coupon, cash-out, jeux équitables, portefeuille, limites
- 🔜 Serveur (Supabase ou Convex) : portefeuille, tirages et flux de cotes côté serveur, limites appliquées par le serveur
- 🔜 Tableau de bord admin qui écrit les réglages
- 🔜 Paiements MonCash et NatCash réels
- 🔜 Scènes 3D (Three.js) pour les jeux rapides, avec le repli 2D actuel
- 🔜 Plus tard : autres sports, casino, sports virtuels

Le détail, version par version : [`CHANGELOG.md`](CHANGELOG.md).

---

## Contribuer

Le dépôt est privé et le code est propriétaire. **Contactez-nous avant de cloner** :

- [casimirgardimy8@gmail.com](mailto:casimirgardimy8@gmail.com)
- [mrsaget2003.dev@gmail.com](mailto:mrsaget2003.dev@gmail.com)

Avant toute contribution, lisez :

| Document | Contenu |
| --- | --- |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Demander l'accès, créer sa branche, préparer une pull request |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | Règles de travail : la pile, les branches, ce qu'on ne pousse jamais |
| [`SECURITY.md`](SECURITY.md) | Signaler une faille, en privé |

---

<details>
<summary><b>Pour les développeurs</b></summary>

<br>

Next.js 16 (App Router), React 19, TypeScript strict. Aucune autre dépendance pour l'instant.

```bash
# une fois l'accès accordé (voir CONTRIBUTING.md)
git clone git@github.com:mrsaget2003/jwetcash.git
cd jwetcash
npm install
git checkout -b feature/mywork-<votre-nom>
npm run dev        # http://localhost:3000
npx tsc --noEmit   # vérification des types
```

| Dossier | Rôle |
| --- | --- |
| `app/` | Pages (accueil, `sports`, `live`, `games`, `promotions`, `faq`) |
| `components/jc/` | Interface : barre du haut, coupon, cartes de match, jeux, compte, modales |
| `lib/jc/` | Logique métier : `engine.ts` (résultats et gains), `slip.ts` (coupon), `wallet.ts`, `settings.ts` (réglages admin), `i18n.ts` + `fr.ts` (langues) |
| `styles/` | Feuilles de style ; `style.css` et `typography.css` à la racine sont la charte officielle, on ne les modifie pas |
| `public/images/` | Visuels, voir `public/images/README.md` |
| `docs/` | Charte visuelle, spécifications, sources des visuels |

Règles principales (le détail est dans `CLAUDE.md`) :

- Tout texte visible passe par `k('texte Kreyòl')`, avec sa traduction dans `lib/jc/fr.ts`. Jamais deux langues sur un même écran.
- Montants en centimes, entiers, arrondis vers le bas. Résultats, cotes et gains calculés côté serveur ; le client affiche.
- Charte : ardoise `#131A22`, orange `#E8491C` (l'action principale), sarcelle `#2E9C94` (direct et état actif), DM Sans + Poppins 600, coins en squircle.
- Aucun logo, visuel, texte ni nom de jeu repris d'un autre site.
- Vérifier chaque écran à 390, 820 et 1440 px, en sombre et en clair.

</details>

---

<p align="center"><sub>Réservé aux personnes de 18 ans et plus. Jouez de façon responsable.<br>© 2026 JwètCash. Tous droits réservés, voir <a href="LICENSE">LICENSE</a>.</sub></p>
