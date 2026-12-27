# Panier, betcode, dépôt

> Couleurs, polices et formes : toujours la charte JwètCash (voir « Règles JwètCash » dans SKILL.md). Les valeurs relevées ici décrivent le site étudié, pas le nôtre.


## Panier

Ordre fixe : titre et compteur, Simple/Multiple, sélections, mise, totaux, bonus, bouton. Le joueur lit de haut en bas et finit sur l’action.

- Toucher une cote ajoute. La toucher encore retire. Une autre cote du même match remplace, avec un toast qui le dit.
- Retirer une sélection affiche « Annuler » dans le toast.
- Mise : − et + par 10, raccourcis 25 / 50 / 100 / 250, saisie libre. Minimum 5 HTG dans la maquette, à confirmer.
- En simple, afficher la mise totale (mise × nombre de sélections). C’est l’erreur classique du joueur.
- Confirmation avant de placer : sélections, mise, gain possible.
- Après : numéro de ticket, puis lien vers le suivi en direct (skill `jwetcash-ui-goalcash`).

Calculs : `scripts/betslip.ts`. Le serveur refait tous les calculs et vérifie que la cote n’a pas changé ; le client ne fait qu’afficher.

## Betcode et ticket

Deux onglets, un champ, un bouton. Message d’erreur : ce qui ne va pas et quoi essayer.

## Dépôt en deux étapes

1. Moyen de paiement : MonCash, NatCash, point de vente, SogeXpress. Une ligne d’explication pour chacun.
2. Montant : raccourcis 100 / 250 / 500 / 1000, puis « Depoze 250 HTG » avec le montant dans le bouton.

Demande au client les vrais minimums, frais et délais. Ne les invente pas.

## Connexion

Indicatif +509 déjà affiché, 8 chiffres, bouton pour voir le mot de passe, erreur sous le champ. Ne vide jamais ce que le joueur a déjà saisi.

## Modals et toasts

| Besoin | Forme |
|---|---|
| Décision (vider, placer, payer) | Modal centré, 2 boutons au plus |
| Panier sur mobile | Feuille depuis le bas |
| Résultat d’une action | Toast de 4 s, 6,5 s s’il contient une action |
| Erreur de saisie | Texte sous le champ, pas de toast seul |

Sur mobile, un seul toast à la fois. Dans les jeux et le suivi, il s’affiche en haut pour ne pas couvrir le bouton principal.
