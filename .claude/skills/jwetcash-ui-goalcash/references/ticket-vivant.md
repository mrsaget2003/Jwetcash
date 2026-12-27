# Ticket en direct

> Couleurs, polices et formes : toujours la charte JwètCash (voir « Règles JwètCash » dans SKILL.md). Les valeurs relevées ici décrivent le site étudié, pas le nôtre.


## Écran

```
JW-7K2M  [An dirèk]                                Miltip
[sport] Équipe A - Équipe B            0 - 1   | Miz            50 HTG
        Rezilta match la: 2  1,98      28'     | Si tout pase  531 HTG
        [=========-----] chances               | [courbe de valeur, trait = mise]
...                                            | [25 %][50 %][75 %][Tout]
                                               | [ Pran kounye a 42 HTG ]
                                               | Pou yon miz 50 HTG: −8 HTG
                                               | [ Otomatik a… ] [Aktive]
                                               | [ Modifye tikè a ]
```

Sur mobile : sélections, puis encaissement. Le ticket en cours est en haut de l’historique, avec un compteur dans le menu.

## Valeur

`mise × cote totale × (1 + bonus) × part restante × chances × 0,95`

Les chances sont le produit des probabilités sans marge de chaque sélection : 1 si gagnée, 0 si perdue. À la fin, quand tout est gagné, la marge disparaît.

## Encaisser

1. Choisir la part. 2. Toucher le bouton. 3. Il devient « Konfime *montant* » pendant 4 s. 4. Toast et nouveau solde.

La valeur bouge pendant ce temps. Le client envoie la valeur qu’il affichait ; le serveur recalcule, accepte jusqu’à 2 % de baisse, sinon refuse et montre la nouvelle valeur.

## Automatique

Seuil au-dessus de la valeur actuelle et sous le gain possible. Il utilise la part choisie. Il s’exécute sur le serveur : il doit marcher téléphone éteint.

## Modifier

- Retirer ou ajouter des sélections, avec la cote actuelle de chacune.
- Nouvelle mise = valeur du moment, visible avant d’enregistrer. Les sélections déjà gagnées sont comprises dans cette valeur.
- Le bonus n’est pas repris. Le cash-out automatique est effacé.
- Garder l’ancienne version du ticket en base pour le service client.

## États

| État | Affichage |
|---|---|
| Match suspendu (but, carton, VAR) | Bouton désactivé, « Sispann », sans masquer le score |
| Une sélection perdue | Ticket fermé, montant déjà encaissé conservé |
| Tout gagné | Paiement automatique, son de victoire |
| Connexion perdue | Dernière valeur grisée avec son heure, bouton désactivé |

Mets à jour les chiffres sur place, sans redessiner la carte : sinon le joueur perd son champ de saisie. Anime seulement le score qui change.

## Option non construite : « 2 gòl davans »

Payer le pari dès que l’équipe mène de deux buts. Attractif, mais c’est un coût pour la maison, à chiffrer et à réserver à une promotion.
