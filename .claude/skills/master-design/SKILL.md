---
name: master-design
description: "Sous-skill de saga-better-ui : construit l'identité visuelle d'un projet qui n'en a pas (ou la remet à plat) en posant des questions — vue d'ensemble, vision et mission, valeurs, positionnement, proposition unique, public, position sur le marché, concurrents, règles d'usage de la marque, ton, objectifs, usages (print, digital, packaging), produit ou service — puis en étudiant la concurrence (diversité, prix, publicité, après-vente, canaux de vente, qualité, durabilité, apparence) et en choisissant les couleurs (règle 60-30-10, versions claire et sombre tirées de l'accent), les polices et le ton. Se déclenche sur : master-design, identité visuelle, charte graphique, brand identity, choisir les couleurs, choisir une police, palette, 60-30-10, ton de marque, étude de la concurrence, nouveau projet sans charte."
---

# master-design — l'identité visuelle par questions

SAGA (25 nov. 2026, `prototype/FIX/_FIX-2.md`) : un skill qui aide à gérer l'identité visuelle des
projets en posant des questions, étudie la concurrence, puis **choisit en fonction des réponses**
les couleurs (60-30-10, versions claire et sombre tirées de l'accent), les polices et le ton.

Si le projet a déjà une charte (`docs/design-*.md`, skill d'UI du projet) : ne rien rechoisir,
seulement **vérifier** qu'elle répond aux questions ci-dessous et signaler les trous.

## 1. Les questions (posées par petits groupes, 3 à la fois au plus)

On ne pose que ce que les documents du projet ne disent pas déjà. Ordre :

1. **Business overview** — que vend-on, à qui, comment on gagne de l'argent ?
2. **Vision & mission** — le monde visé dans 5 ans ; ce qu'on fait chaque jour pour y aller.
3. **Core values** — 3 valeurs, chacune avec un comportement concret (« fiable » → « l'argent est
   protégé jusqu'au retrait »).
4. **Positioning** — face à qui, sur quel axe (prix, proximité, qualité, rapidité…).
5. **Unique selling point** — la phrase qu'aucun concurrent ne peut dire.
6. **Target audience** — 2 ou 3 profils réels : âge, lieu, téléphone, budget, ce qui les inquiète.
7. **Market position** — leader, challenger, niche, nouveau venu.
8. **Competitors** — 3 à 5 noms, directs et indirects.
9. **SOP (brand use)** — qui peut utiliser le logo, où, ce qui est interdit (déformer, recolorer…).
10. **Tone of voice** — tutoiement ou vouvoiement, 3 adjectifs, 3 mots interdits.
11. **Goals & next steps** — ce que l'identité doit permettre dans les 6 prochains mois.
12. **Use cases** — print (affiche, carte, sac), digital (app, réseaux, e-mail), packaging.
13. **Product / service** — ce qu'on touche ou utilise : photos, captures, objets.

## 2. L'étude de la concurrence

Pour chaque concurrent, une ligne par critère, notée et sourcée (capture, lien) — jamais inventée :

| Critère | Ce qu'on regarde |
|---|---|
| Diversity | largeur et profondeur de l'offre |
| Price | niveau de prix, promotions, frais cachés |
| Advertisement | où et comment il communique, avec quel ton |
| After-sales services | retours, support, garanties |
| Sales channel | boutique, site, app, réseaux, revendeurs |
| Quality | perçue et réelle (avis) |
| Product durability | combien de temps ça dure |
| Appearance | couleurs, polices, photos, logo |

Conclusion en trois lignes : ce que **tous** font (à ne pas copier pour se distinguer), ce
qu'**aucun** ne fait (l'espace libre), ce que **nous** faisons mieux.

## 3. Les choix

### Couleurs — 60-30-10
- **60 %** neutre de fond, légèrement teinté vers le monde du produit (pas de gris pur).
- **30 %** couleur secondaire : texte, surfaces sombres, structure.
- **10 %** accent : actions, liens, repères. Une seule couleur d'accent dans le chrome.
- L'accent vient du **monde** du produit (un lieu, une matière), jamais d'une mode (violet → bleu
  « IA », crème + terre « post-IA ») ni d'un concurrent.
- **Rampe de l'accent** en OKLCH, 100 → 900, pas de luminosité réguliers :
  - **version claire** : fond 60 % clair, accent 500-700 pour les actions, 100 pour les fonds doux ;
  - **version sombre** tirée de la même rampe : fond 900-950, texte clair, accent 300-400
    (l'accent 500 manque de contraste sur fond sombre).
- Couleurs d'état (succès, erreur, avertissement) accordées à la rampe ; vérifier 4,5:1 sur le
  texte et 3:1 sur les éléments graphiques, dans les deux versions.
- Couleurs de graphiques à part (4 à 5 catégories), jamais seules porteuses d'information.

### Polices
- Une police d'**interface** (lisible à 12-14 px, chiffres tabulaires, accents français et
  créoles complets) + au plus une police de **titre** au caractère tiré du ton.
- Vérifier la licence (web, app, print) et le poids (2 graisses chargées au plus par famille).

### Ton
- 3 adjectifs concrets (pas « moderne », « épuré », « premium »), 3 phrases d'exemple
  « on dit / on ne dit pas », le registre (vouvoiement…).

## 4. Le livrable

Un document `docs/design-<projet>.md` : réponses aux questions, étude de la concurrence, palette
(valeurs hex + OKLCH, rôles, contrastes vérifiés, versions claire et sombre), polices, ton, règles
d'usage du logo, puis des tokens CSS prêts (`:root { --color-… }`). Les points non tranchés y sont
marqués ouverts, jamais décidés à la place du porteur du projet.
