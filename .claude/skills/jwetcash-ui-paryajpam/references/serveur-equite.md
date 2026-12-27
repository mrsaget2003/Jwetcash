# Serveur et équité

> Couleurs, polices et formes : toujours la charte JwètCash (voir « Règles JwètCash » dans SKILL.md). Les valeurs relevées ici décrivent le site étudié, pas le nôtre.


La maquette calcule les résultats dans la page. C’est acceptable pour une démo, jamais pour de l’argent : n’importe qui peut modifier le script.

## Hasard vérifiable

1. Le serveur crée `serverSeed` et envoie son hash (`commit`) avant la partie.
2. Le joueur a une `clientSeed` modifiable et un compteur `nonce`.
3. Le résultat vient de `rng(serverSeed, clientSeed, nonce)`.
4. Quand la graine est changée, l’ancienne est publiée. Le joueur peut tout recalculer.

Pour Zwazo, le vol est commun à tous : graine par manche, hash publié avant les mises, graine publiée après l’envol.

## Une partie côté serveur

Dans une seule transaction :

1. verrouiller le portefeuille du joueur ;
2. vérifier solde, mise minimale et maximale, limite du jour, âge et statut du compte ;
3. débiter ;
4. tirer, calculer le gain avec `games.ts` ;
5. écrire la partie, puis créditer ;
6. renvoyer résultat et nouveau solde.

Chaque requête porte une clé d’idempotence : un double clic ou une connexion qui coupe ne doit pas jouer deux fois.

## Points sensibles

- **Zwazo** : l’heure d’encaissement est celle du serveur. Ne jamais envoyer le point d’envol avant la fin.
- **Min** : ne jamais envoyer la position des mines tant que la partie est ouverte.
- **Montants** : entiers en centimes, arrondis vers le bas. Pas de nombres à virgule en base.
- **Risque** : plafonner le gain par partie. Un 10 000× sur 5 000 HTG fait 50 millions.
- **Jackpot** : définir la part prélevée et la règle de gain avant de l’afficher. Elle s’ajoute à la redistribution du jeu.
