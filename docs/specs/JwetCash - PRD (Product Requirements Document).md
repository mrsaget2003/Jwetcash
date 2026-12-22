# JwetCash — PRD (Product Requirements Document)

Nov 21, 2026 · @Gardy

---

## 1. Vue d'ensemble

## 1. Vue d'ensemble

JwetCash est une plateforme de paris sportifs en ligne destinée au marché haïtien, accessible via un PWA sur **jwetcash.com**. La plateforme permet aux utilisateurs de consulter des événements sportifs, des cotes en temps réel, des pronostics, et de placer des paris sur des matchs et des jeux intégrés.

**Vision :** Devenir la référence des paris sportifs en Haïti — moderne, accessible sur mobile, et adaptée aux réalités locales (connectivité, moyens de paiement).

**Utilisateurs cibles :**

| Segment | Profil | Besoin principal |
| --- | --- | --- |
| Parieurs occasionnels | 18–35 ans, smartphone, crédit mobile | Simplicité, cotes claires, dépôt rapide |
| Parieurs réguliers | Connaisseurs foot/basket | Statistiques, live betting, historique |
| Joueurs in-app | Amateurs de mini-jeux | Jeux de hasard rapides intégrés |

**Périmètre pilote :** Paris sportifs + jeux de paris in-app sur PWA (phase 1).

## 2. Problème & Proposition de valeur

## 2. Problème & Proposition de valeur

**Problème :** Les Haïtiens qui veulent parier sur le sport n'ont pas d'option locale fiable. Les plateformes internationales (Bet365, 1xBet) ne proposent pas de paiements locaux (MonCash, Natcash), sont en anglais ou en français non adapté, et chargent via des réseaux lents sans mode offline.

**Proposition de valeur JwetCash :**

| Douleur actuelle | Solution JwetCash |
| --- | --- |
| Pas de paiement mobile haïtien | Intégration MonCash / Natcash dès le pilote |
| Interface non adaptée au marché local | PWA en créole / français, UX mobile-first |
| Lenteur sur réseau 3G/4G faible | PWA légère, cache offline, assets optimisés |
| Pas de pronostics locaux | Cotes sur ligue haïtienne + championnats majeurs |
| Pas de jeux rapides intégrés | Mini-jeux de paris in-app (phase 1) |

## 3. Périmètre du pilote

## 3. Périmètre du pilote

Le pilote cible un MVP déployé sur **jwetcash.com** en PWA (Progressive Web App), installable sur Android et iOS sans passer par les stores.

**Dans le périmètre pilote :**

- Authentification utilisateur (inscription / connexion / KYC simplifié)
- Consultation d'événements sportifs avec cotes en temps réel
- Placement de paris pré-match
- Portefeuille virtuel (dépôt, retrait, historique)
- Paiement via MonCash / Natcash
- Mini-jeux de paris in-app (au moins 1 jeu au lancement)
- Notifications push (résultats, promotions)
- Interface bilingue français / créole haïtien

**Hors périmètre pilote (phases suivantes) :**

- Live betting (paris en cours de match)
- Application native iOS / Android
- Programme de fidélité / parrainage avancé
- Streaming vidéo des matchs
- Paris multiples complexes (système)

## 4. Fonctionnalités priorisées

## 4. Fonctionnalités priorisées

Légende — **Statut :** ✅ Confirmé · 🔵 Ouvert (à décider) · 💡 Suggestion · **Priorité :** 🔴 Must · 🟠 Should · 🟢 Could

### 4.1 Authentification & Profil utilisateur

| # | Fonctionnalité | Statut | Priorité | Notes |
| --- | --- | --- | --- | --- |
| A1 | Inscription email + mot de passe | ✅ Confirmé | 🔴 Must | Base de tout compte |
| A2 | Connexion par numéro de téléphone (OTP SMS) | 🔵 Ouvert | 🔴 Must | Adapté au marché local — à confirmer |
| A3 | KYC simplifié (nom, date de naissance, numéro) | ✅ Confirmé | 🔴 Must | Requis pour dépôt/retrait |
| A4 | Profil utilisateur (avatar, pseudo, historique) | ✅ Confirmé | 🔴 Must |  |
| A5 | Authentification sociale (Google / Facebook) | 💡 Google | 🟢 Could | Réduire friction à l'inscription |
| A6 | 2FA par SMS pour retrait | 💡 Email | 🟠 Should | Sécurité compte |

### 4.2 Événements sportifs & Cotes

| # | Fonctionnalité | Statut | Priorité | Notes |
| --- | --- | --- | --- | --- |
| B1 | Liste des événements du jour / à venir | ✅ Confirmé | 🔴 Must | Foot en v1, basket, baseball minimum |
| B2 | Cotes en temps réel (pré-match) | ✅ Confirmé | 🔴 Must | Via API sport data |
| B3 | Fiche match (équipes, stats, historique) | 🔵 Ouvert | 🟠 Should | Niveau de détail à définir |
| B4 | Recherche et filtre par sport / ligue / date | ✅ Confirmé | 🔴 Must |  |
| B5 | Ligue haïtienne de football incluse | ✅ Confirmé | 🟠 Should | Différenciateur local fort |
| B6 | Pronostics éditoriaux (tips de la maison) | 💡 Suggestion | 🟢 Could | Engagement, contenu |
| B7 | Live scores (résultats en direct, sans pari) | 🔵 Ouvert | 🟠 Should | Utile même sans pari en cours |

### 4.3 Placement de paris

| # | Fonctionnalité | Statut | Priorité | Notes |
| --- | --- | --- | --- | --- |
| C1 | Paris simple (1 sélection) | ✅ Confirmé | 🔴 Must |  |
| C2 | Paris combiné / accumulateur | 🔵 Ouvert | 🟠 Should | Populaire — complexité back à évaluer |
| C3 | Ticket de pari (récapitulatif avant validation) | ✅ Confirmé | 🔴 Must |  |
| C4 | Confirmation et reçu de pari | ✅ Confirmé | 🔴 Must |  |
| C5 | Cash-out (rachat de pari avant résultat) | ✅ Confirmé | 🟢 Could | Phase 2 recommandée |
| C6 | Paris en direct (live betting) | 🔵 Ouvert | 🟢 Could | Hors pilote — complexité élevée |
| C7 | Limite de mise par utilisateur (responsible gambling) | 💡 Suggestion | 🟠 Should | Conformité et image |

### 4.4 Portefeuille & Paiements

| # | Fonctionnalité | Statut | Priorité | Notes |
| --- | --- | --- | --- | --- |
| D1 | Dépôt via MonCash | ✅ Confirmé | 🔴 Must | Paiement mobile #1 en Haïti |
| D2 | Dépôt via Natcash | ✅ Confirmé | 🔴 Must |  |
| D3 | Retrait vers MonCash / Natcash | ✅ Confirmé | 🔴 Must |  |
| D4 | Solde en temps réel dans l'app | ✅ Confirmé | 🔴 Must |  |
| D5 | Historique des transactions | ✅ Confirmé | 🟠 Should |  |
| D6 | Dépôt par carte bancaire (Visa/Mastercard) | 🔵 Ouvert | 🟢 Could | Faisabilité locale à vérifier |
| D7 | Bonus de bienvenue / crédit de pari | 💡 Suggestion | 🟠 Should | Acquisition utilisateurs |
| D8 | Crypto (USDT) | 💡 Suggestion | 🟢 Could | Phase 2 — marché de niche |

### 4.5 Jeux de paris in-app

| # | Fonctionnalité | Statut | Priorité | Notes |
| --- | --- | --- | --- | --- |
| E1 | 2 mini-jeux au lancement (Crash game + Aviator) | &#32;✅ Confirmé | 🔴 Must | 2 jeux confirmés au lancement — Crash game & Aviator |
| E2 | Jeu de loterie rapide (tirage virtuel) — 3e jeu | 💡 Suggestion | 🟠 Should | 3e jeu pilote — simple à implémenter |
| E3 | Jeu de Mines (cases cachées) — 4e jeu | 💡 Suggestion | 🔴 Must |  |
| E4 | Roulette virtuelle | 💡 Suggestion | 🟢 Could |  |
| E5 | Jackpot / cagnotte commune | 💡 Suggestion | 🟢 Could | Fort levier d'engagement |

### 4.6 Notifications & Engagement

| # | Fonctionnalité | Statut | Priorité | Notes |
| --- | --- | --- | --- | --- |
| F1 | Notifications push (résultats de paris) | ✅ Confirmé | 🔴 Must | Via PWA push API |
| F2 | Notifications push (promotions, nouveaux matchs) | 🔵 Ouvert | 🟠 Should |  |
| F3 | Notifications SMS (résultats critiques) | 💡 Suggestion | 🟢 Could | Coût à évaluer |
| F6 | Notifications Email (confirmation pari, résultat, dépôt/retrait, promo) | ✅ Confirmé | 🔴 Must | Resend (3 000 emails/mois gratuits) ou Brevo (300/jour gratuits) — confirmation pari, alerte retrait/dépôt, résultat |
| F4 | Programme de parrainage | 💡 Suggestion | 🟢 Could | Croissance organique |
| F5 | Tableau de bord des performances du parieur | 💡 Suggestion | 🟠 Should | Rétention |

### 4.8 IA & Assistance utilisateur (Gemini API)

Intégration de l'API **Gemini** (Google AI — free tier) pour enrichir l'expérience utilisateur et réduire la charge du support.

| # | Fonctionnalité | Statut | Priorité | Notes |
| --- | --- | --- | --- | --- |
| H1 | Chatbot assistant (questions règles, cotes, paris) | ✅ Confirmé | 🔴 Must | Gemini API free tier — réduit le support humain |
| H2 | Explication intelligente d'une cote (pourquoi cette cote ?) | 💡 Suggestion | 🟠 Should | Pédagogie, rétention des nouveaux parieurs |
| H3 | Résumé automatique d'un match (avant le pari) | 💡 Suggestion | 🟠 Should | Gemini + données API sport data |
| H4 | Pronostics IA (tip automatique par match) | 💡 Suggestion | 🟢 Could | Doit être clairement labellisé « suggestion IA » |
| H5 | Détection d'anomalies (comportement suspect / jeu problématique) | 💡 Suggestion | 🟠 Should | Responsible gambling — analyse de patterns |
| H6 | Support multilingue IA (créole haïtien via Gemini) | 💡 Suggestion | 🟠 Should | Gemini supporte le créole — différenciateur fort |

**Modalités techniques :**

- API : Google Gemini 1.5 Flash — gratuit (15 req/min, 1 500 req/jour, 0 $/mois) | upgrade : Gemini 1.5 Pro (\~$0.00125/1K tokens input)
- Intégration côté backend uniquement (clé API jamais exposée au client)
- Fallback texte statique si quota dépassé
- Données personnelles jamais envoyées à Gemini (prompt engineering strict)

### 4.7 Administration & Back-office

| # | Fonctionnalité | Statut | Priorité | Notes |
| --- | --- | --- | --- | --- |
| G1 | Dashboard admin (users, paris, transactions) | ✅ Confirmé | 🔴 Must |  |
| G2 | Gestion des événements et des cotes | ✅ Confirmé | 🔴 Must | Manuel + auto via API |
| G3 | Outils KYC / vérification d'identité | ✅ Confirmé | 🔴 Must |  |
| G4 | Rapports financiers (revenus, marges) | confirme | 🟠 Should |  |
| G5 | Gestion des limites et signalement abus | confirme | 🟠 Should | Conformité |
| G6 | CMS pour bannières et promotions | confirme | 🟢 Could | Flexibilité marketing |

## 5. Exigences non-fonctionnelles

## 5. Exigences non-fonctionnelles

| Catégorie | Exigence | Cible |
| --- | --- | --- |
| **Performance** | Chargement initial (3G haïtien) | < 3 secondes |
| **Performance** | Temps de réponse API (placement pari) | < 500 ms |
| **Disponibilité** | Uptime plateforme | ≥ 99,5 % |
| **Sécurité** | Chiffrement des données en transit | HTTPS / TLS 1.3 |
| **Sécurité** | Stockage mots de passe | Hashé (bcrypt / argon2) |
| **Sécurité** | Sessions et tokens | JWT + refresh token, expiration courte |
| **Accessibilité** | Langues supportées | Français + Créole haïtien |
| **Mobile** | PWA installable | Android ≥ 8, iOS ≥ 14 (Safari) |
| **PWA** | Mode offline partiel | Cache des matchs et cotes récents |
| **Conformité** | Âge légal | Vérification ≥ 18 ans au KYC |
| **Scalabilité** | Architecture | Stateless, horizontalement scalable |
| **SEO / Découvrabilité** | PWA indexable | Open Graph, sitemap, meta tags |

## 6. Hypothèses, Contraintes & Risques

## 6. Hypothèses, Contraintes & Risques

### Hypothèses

- Les utilisateurs ont un smartphone avec accès à internet (3G/4G ou Wi-Fi).
- MonCash et Natcash restent les moyens de paiement dominants en Haïti pendant la phase pilote.
- Une API de données sportives tierce (ex. API-Football, SportRadar free tier) couvre les ligues cibles à coût minimal.
- Le cadre légal local permet l'exploitation de paris en ligne avec enregistrement approprié.

### Contraintes

| Type | Détail |
| --- | --- |
| Budget | Startup — coûts d'infrastructure minimaux (Vercel/Netlify, Cloudflare R2, Better Auth) |
| Équipe | Petite équipe — développement itératif, MVP d'abord |
| Réseau | Connexion instable — PWA doit fonctionner sur 3G lent |
| Légal | Conformité jeux d'argent en Haïti à clarifier avant lancement public |
| Paiement | Pas de Stripe / PayPal local — dépendance MonCash / Natcash |

### Risques

| Risque | Probabilité | Impact | Mitigation |
| --- | --- | --- | --- |
| API sport data trop chère ou limitée | Moyenne | Élevé | Évaluer 2–3 fournisseurs, prévoir fallback manuel |
| Conformité légale bloquante | Moyenne | Élevé | Consulter un juriste local avant lancement |
| Faible adoption (UX trop complexe) | Faible | Élevé | Tests utilisateurs dès le prototype |
| Fraude / abus de bonus | Élevée | Moyen | Règles de bonus strictes, KYC obligatoire |
| Instabilité réseau MonCash | Moyenne | Élevé | Retry automatique, file d'attente de transactions |
| Sécurité (piratage de comptes) | Faible | Élevé | 2FA, monitoring, rate limiting API |

## 7. Métriques de succès

## 7. Métriques de succès

| KPI | Définition | Cible pilote (3 mois) |
| --- | --- | --- |
| Utilisateurs inscrits | Comptes créés avec KYC validé | ≥ 500 |
| Utilisateurs actifs (DAU) | Connexions quotidiennes uniques | ≥ 100 / jour |
| Taux de conversion inscription → 1er dépôt | % users qui déposent après inscription | ≥ 30 % |
| Volume de paris placés | Nombre total de tickets validés | ≥ 2 000 / mois |
| Valeur moyenne d'un pari | Mise moyenne par ticket | À mesurer (baseline) |
| Taux de rétention D7 | % users actifs 7 jours après inscription | ≥ 40 % |
| Uptime | Disponibilité effective de la plateforme | ≥ 99,5 % |
| Temps de chargement p95 | 95e percentile du First Contentful Paint | < 3 s |
| Incidents de sécurité | Violations, fuites, intrusions | 0 |
| NPS (Net Promoter Score) | Satisfaction utilisateur | ≥ 30 |

## 8. Prochaines étapes

## 9. Stack & Services — Free Tiers prioritaires

Principe : **gratuit d'abord**. Chaque service est choisi pour son free tier généreux. L'upgrade ne se fait que si le volume dépasse les quotas du pilote.

### 9.1 Infrastructure & Hébergement

| Service | Usage | Free tier | Limite gratuite | Upgrade si |
| --- | --- | --- | --- | --- |
| **Vercel** | Frontend PWA (Next.js) | ✅ Oui | Bandwidth illimitée, 100 GB-hrs/mois | Trafic enterprise |
| **Railway / Render** | Backend API (Node.js) | ✅ Oui | 500h/mois (Railway) · 750h/mois (Render) | > 500 users actifs |
| **Supabase** | Base de données PostgreSQL + Auth | ✅ Oui | 500 MB DB, 50 000 users auth, 2 GB transfer | > 50 000 users |
| **Cloudflare R2** | Stockage fichiers (photos KYC, assets) | ✅ Oui | 10 GB stockage, 1M opérations/mois | > 10 GB |
| **Cloudflare CDN** | Cache, DDoS, DNS | ✅ Oui | Illimité sur plan Free | Jamais (Free suffit) |

### 9.2 Authentification & Sécurité

| Service | Usage | Free tier | Limite gratuite | Upgrade si |
| --- | --- | --- | --- | --- |
| **Better Auth** | Auth maison (JWT, sessions, OAuth) | ✅ Open source | Illimité (self-hosted) | — |
| **Supabase Auth** | Alternative auth intégrée | ✅ Oui | 50 000 users actifs/mois | > 50 000 users |
| **Resend** | Emails transactionnels | ✅ Oui | 3 000 emails/mois, 100/jour | > 3 000/mois |
| **Brevo (Sendinblue)** | Emails + SMS | ✅ Oui | 300 emails/jour, 9 000/mois | > 9 000/mois |

### 9.3 Données sportives

| Service | Usage | Free tier | Limite gratuite | Upgrade si |
| --- | --- | --- | --- | --- |
| **API-Football** (RapidAPI) | Matchs, cotes, stats, ligues | ✅ Oui | 100 req/jour | > 100 req/jour |
| **TheSportsDB** | Équipes, logos, historiques | ✅ Oui | Illimité (Patreon pour live) | Live data |
| **Sportmonks** | Cotes + fixtures | 🔵 Trial | 14 jours gratuits | Dès pilote public |
| **OpenLigaDB** | Ligues européennes (Bundesliga etc.) | ✅ Gratuit | Illimité, open data | — |

### 9.4 Intelligence Artificielle

| Service | Usage | Free tier | Limite gratuite | Upgrade si |
| --- | --- | --- | --- | --- |
| **Google Gemini 1.5 Flash** | Chatbot, résumés, pronostics IA | ✅ Oui | 15 req/min · 1 500 req/jour | > 1 500 req/jour |
| **Google Gemini 1.5 Pro** | Analyses complexes (optionnel) | ❌ Payant | — | Besoin ponctuel |
| **Hugging Face Inference API** | Modèles NLP alternatifs | ✅ Oui | Accès gratuit modèles publics | Latence / volume |

### 9.5 Notifications & Communication

| Service | Usage | Free tier | Limite gratuite | Upgrade si |
| --- | --- | --- | --- | --- |
| **Resend** | Email transactionnel | ✅ Oui | 3 000/mois | > 3 000/mois |
| **Brevo** | Email + SMS marketing | ✅ Oui | 300 emails/jour | > 9 000/mois |
| **OneSignal** | Push notifications PWA | ✅ Oui | Illimité (10 000 users gratuits) | > 10 000 users |
| **Twilio** | SMS critiques | ❌ Payant | Crédit $15 à l'inscription | Dès utilisation |
| **Africa's Talking** | SMS Haïti / Caraïbes | 🔵 Sandbox | Sandbox gratuit, payant en prod | Dès prod SMS |

### 9.6 Monitoring & Observabilité

| Service | Usage | Free tier | Limite gratuite | Upgrade si |
| --- | --- | --- | --- | --- |
| **Sentry** | Suivi erreurs frontend + backend | ✅ Oui | 5 000 erreurs/mois | > 5 000/mois |
| **Uptime Robot** | Monitoring disponibilité | ✅ Oui | 50 monitors, checks /5min | > 50 monitors |
| **Posthog** | Analytics produit (DAU, funnels) | ✅ Oui | 1M events/mois | > 1M events |
| **Vercel Analytics** | Web vitals PWA | ✅ Oui | Inclus plan Free Vercel | — |

### 9.7 Paiements (Haïti)

| Service | Usage | Free tier | Coût prod | Notes |
| --- | --- | --- | --- | --- |
| **MonCash API** | Dépôt / retrait mobile | ✅ Sandbox gratuit | Commission % | Dominant en Haïti |
| **Natcash API** | Dépôt / retrait mobile | ✅ Sandbox gratuit | Commission % | Alternative locale |

> **Coût infrastructure estimé au pilote (mois 1–3) : \~$0 à $20/mois** selon le volume de SMS et les dépassements éventuels de quotas.

## 8. Prochaines étapes

Le PRD valide les exigences produit. Les documents suivants complètent le dossier de conception JwetCash :

| Document | Contenu | Dépend de |
| --- | --- | --- |
| **TRD** (Technical Requirements Doc) | Stack technique, architecture, APIs, infrastructure, sécurité | PRD ✅ |
| **APPFLOW** | Parcours utilisateurs, wireflows, états et transitions d'écran | PRD ✅ |
| **DESIGN** | Système de design, palette, typographie, composants, maquettes | APPFLOW |
| **BACKEND** | Modèle de données, endpoints API, logique métier paris, paiements | TRD + PRD |
| **PLAN** | Roadmap de développement, sprints, jalons, équipe, budget | Tous |

**Actions immédiates à confirmer avant la suite :**

- [ ] Valider la liste des fonctionnalités Must (section 4) — statuts 🔵 Ouvert à trancher
- [ ] Confirmer le type de mini-jeu in-app pour le lancement (E1)
- [ ] Identifier l'API sport data retenue (coût, couverture ligue haïtienne)
- [ ] Clarifier le cadre légal des jeux d'argent en Haïti
- [ ] Confirmer la langue principale de l'interface (français seul ou bilingue dès le pilote)
