# Politique de sécurité

JwètCash gère de l'argent réel, des comptes de joueurs et des données personnelles. Une faille se traite vite et **en privé**.

## Signaler une faille

**N'ouvrez pas d'issue publique, de pull request ni de discussion** pour une faille de sécurité. Écrivez directement à :

- [casimirgardimy8@gmail.com](mailto:casimirgardimy8@gmail.com)
- [mrsaget2003.dev@gmail.com](mailto:mrsaget2003.dev@gmail.com)

Indiquez, si possible :

- ce que la faille permet (lire les données d'un autre joueur, modifier un solde, une cote ou un résultat, contourner une limite de jeu, accéder à l'admin…) ;
- les étapes pour la reproduire : page, requête, compte de test utilisé ;
- la branche ou le commit concerné ;
- une capture ou une preuve, **sans données réelles** de joueurs.

Délai de première réponse : à définir.

## Ce qui nous intéresse en priorité

- Tout ce qui touche à l'argent : solde, dépôt, retrait, mise, gain, cash-out, bonus.
- Un résultat de jeu ou une cote qu'on peut influencer ou prévoir côté client.
- L'accès aux données ou au compte d'un autre joueur.
- Le contournement de l'âge minimum ou des limites de jeu responsable.
- Un secret (clé, jeton, mot de passe) présent dans le code, l'historique git ou le code envoyé au navigateur.

## Ce qu'on vous demande

- Testez uniquement sur votre poste ou sur un environnement de test que nous vous avons ouvert, avec des comptes de test.
- N'accédez pas aux données d'autres personnes, ne les modifiez pas et ne les conservez pas.
- Pas d'attaque par déni de service, pas de spam, pas d'ingénierie sociale contre l'équipe ou les joueurs.
- Laissez-nous le temps de corriger avant d'en parler à qui que ce soit.

## Versions concernées

Le projet est un prototype : seule la branche `main` est suivie.

## Bonnes pratiques pour les contributeurs

- Aucun secret dans le code : les clés vont dans `.env.local`, jamais commité (`.env*` est ignoré par git).
- Les résultats, cotes et gains se calculent côté serveur ; le client affiche.
- Débit, partie et crédit dans une seule transaction, avec une clé d'idempotence.
- Si vous avez commité un secret par erreur, prévenez-nous tout de suite : la clé doit être changée, la retirer de l'historique ne suffit pas.
