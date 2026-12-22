# JwetCash — APPFLOW

Nov 26, 2026 · @Gardy

Flux applicatif complet — basé sur le prototype jwetcash-final. Pilote PWA Next.js 14.

## 1. Pages et routes

## 1. Pages & routes

| Page | Route Next.js | Fichier prototype | `data-page` | Description |
| --- | --- | --- | --- | --- |
| Accueil | `/` | `index.html` | `home` | Héro 3 slides, ticker gagnants, matchs suggérés, jeux rapides, promotions |
| Paris sportifs | `/sports` | `sports.html` | `sports` | Liste événements pré-match, cotes, filtre sport/ligue, betslip |
| Live / An Dirèk | `/live` | `live.html` | `live` | Événements en cours, cotes temps réel, cash-out |
| Jeux rapides | `/games` | `games.html` | `games` | 6 jeux : Avyatè, Crash Infinity, Min Dyaman, Plinko, Dè Rapid, Keno 80 |
| Kazino | `/casino` | `casino.html` | `casino` | Slots, table, live casino, jackpot — 70+ jeux |
| Promotions | `/promotions` | `promotions.html` | `promos` | Bonis byenveni 100%, cashback, tournois |

**Composants partagés (shell) :** `<TopBar>`, `<MainNav>`, `<Drawer>` (mobile), `<TabBar>` (mobile), `<Rail>` (raccourcis compte), `<Footer>` — tous injectés par `JC_SHELL.mount()` via le champ `data-page` du `<body>`.

**Layouts Next.js :**

```
app/
├── layout.tsx          # Shell global (TopBar, MainNav, TabBar, Footer, Modals)
├── page.tsx            # Accueil
├── sports/page.tsx
├── live/page.tsx
├── games/page.tsx
├── casino/page.tsx
├── promotions/page.tsx
└── (auth)/             # Groupe — login, register, KYC (pages dédiées ou modales)
```

**Pages hors prototype à ajouter en Next.js :**

| Route | Usage |
| --- | --- |
| `/account` | Redirect → panel compte (SSR, auth guard) |
| `/account/bets` | Historique des paris |
| `/account/wallet` | Dépôt, retrait, historique transactions |
| `/account/kyc` | Upload documents KYC |
| `/account/settings` | Paramètres, langue, responsible gambling |

## 2. Navigation globale

## 2. Navigation globale

### 2.1 TopBar (desktop & mobile)

| Élément | Desktop | Mobile | Action |
| --- | --- | --- | --- |
| Burger | Caché | Visible | Ouvre le Drawer |
| Logo JwètCash | Visible | Visible | → Accueil |
| Icône Promotions | Visible | Caché | → `/promotions` |
| Niveau fidélité (dropdown) | Visible | Caché | Affiche tiers Bwonz/Ajan/Lò |
| Icône Betcode | Visible | Caché | Ouvre modal `mBetcode` |
| Solde + bouton Depo | Visible | Visible | Ouvre modal `mDeposit` |
| Bouton Konekte / Enskri | Visible | Visible (Enskri only) | Ouvre modal `mAuth` |
| Sélecteur langue | Visible | Visible | Dropdown HAT / FR / EN / ES |
| Horloge | Visible | Caché | Temps réel HH:MM:SS |
| Avatar / Bouton compte | Visible | Caché | Ouvre panel compte |
| Notifications (dropdown) | Visible | Caché | Affiche 3 dernières notifs |
| Bouton Rail (⋮) | Visible | Visible | Ouvre le rail de raccourcis |

### 2.2 MainNav (desktop uniquement)

Barre de navigation principale avec sous-menus déroulants :

- **Paryaj Espò** → sous-menu : Pre-Match, Rezilta, Kalandriye, Tounwa, Estatistik
- **An Dirèk** → sous-menu : Match an dirèk, Rezilta, Kalandriye
- **Kazino** → sous-menu : Tout jeux, Kazino Live, Nouvèl, Tounwa Kazino
- **Avyatè** (tag HOT) → `/games#crash`
- **Kazino Live** → `/casino#live`
- **Tounwa** → sous-menu : Tounwa Espò, Tounwa Kazino
- **E-Sport** → `/games`
- **Pwomosyon** → `/promotions`
- **Premye Balon** (tag NOUVO) → `/games#plinko`
- **Jwèt Rapid** → sous-menu : Avyatè, Crash Infinity, Min Dyaman, Plinko, Dè Rapid, Keno 80
- **PLIS** (dropdown droit) → E-Sport, Pwomosyon, Espò Vityèl, Wou Chans, Betcode, Èd/FAQ

### 2.3 TabBar mobile (bottom navigation)

5 onglets fixes en bas d'écran :

| Tab | Icône | Route |
| --- | --- | --- |
| Akèy | 🏠 house | `/` |
| Espò | ⚽ futbol | `/sports` |
| Dirèk | 🔴 circle-dot | `/live` |
| Kazino | 🎲 dice | `/casino` |
| Jwèt | 🎮 gamepad | `/games` |

### 2.4 Drawer mobile (menu latéral)

Ouvert par le burger. Sections :

1. Boutons **Enskri** / **Konekte** → modal `mAuth`
2. Barre de recherche
3. Paryaj : Espò, Dirèk, Espò Vityèl, Tounwa
4. Jwèt : Avyatè, Jwèt Rapid, Kazino, Kazino Live
5. Kont : Profil, Notifikasyon, Bonis, Istorik, Pwen fidelite, Jwe responsab, Depo/Retrait, Pwomosyon, Betcode, Sipò
6. Lang : Kreyòl / Français / English / Español

### 2.5 Rail de raccourcis (côté droit)

Ouvert par le bouton ⋮. 8 actions rapides : Istorik paryaj · Notifikasyon · Ekip favori · Mesaj · Bonis · Paramèt · Jwe responsab · Paryaj mwen yo.

## 3. Flow Authentification

## 3. Flow : Authentification

&#91;embedded content: Flow authentification — inscription, connexion, OTP, KYC\]

**Point d'entrée :** modal `mAuth` déclenché par n'importe quel bouton Enskri / Konekte sur le site. Deux onglets : Konekte (défaut) / Enskri.

**Données du formulaire inscription :** Prenon + Non fanmi · Nimewo telefòn · Email · Modpas (8 car. min) · Code pwomosyon (optionnel) · Case à cocher 18 ans + CGU · Case opt-in SMS/email.

**Sécurité :** Rate limit 10 tentatives/min par IP · Blocage 15 min après 3 échecs · Argon2id pour les mots de passe · Sessions JWT 15 min + refresh 7 j.

## 4. Flow Paris sportifs

## 4. Flow : Paris sportifs (pré-match)

### Étape 1 — Découverte de l'événement

1. L'utilisateur accède à `/sports` (onglet Espò du TabBar ou nav principale)
2. La page charge la liste des événements via `GET /events?mode=pre&date=today`
3. Filtres disponibles : Sport (Foutbòl / Baskètbòl / Tenis / Bèzbòl) · Ligue · Date
4. Chaque carte d'événement affiche : équipes, heure, 3 cotes principales (1 / X / 2)

### Étape 2 — Sélection d'une cote (ajout au betslip)

1. L'utilisateur clique sur une cote → `JCSlip.toggle(sel)` ajoute la sélection
2. La cote sélectionnée s'affiche en surbrillance (`.is-on`)
3. Un seul choix par match autorisé (remplace l'ancien si même `matchId`)
4. Le FAB coupon (🧾) affiche le compteur de sélections

### Étape 3 — Betslip (coupon de pari)

Ouvert par le FAB ou depuis la colonne droite (desktop). Trois modes :

| Mode | Description | Bonus |
| --- | --- | --- |
| Senp (Simple) | Chaque sélection = mise séparée | Aucun |
| Miltip (Combiné) | Toutes les sélections multipliées | +5% à +20% selon nb sélections |
| Sistèm | Combinaisons partielles | — |

**Barème bonus accumulateur (extrait du prototype) :**

| Nb sélections ≥ | Bonus |
| --- | --- |
| 2 | +5 % |
| 3 | +7 % |
| 4 | +10 % |
| 6 | +12 % |
| 8 | +15 % |
| 10 | +20 % |

### Étape 4 — Validation et confirmation

1. L'utilisateur saisit la mise (minimum 100 G)
2. Mises rapides disponibles : 500 / 1 000 / 5 000 / 10 000 G
3. Le gain potentiel est calculé en temps réel
4. Clic **Valide paryaj la** → `POST /bets { selections, stake, mode }`
5. Backend vérifie : solde suffisant, cotes toujours valides, utilisateur non banni
6. Toast de confirmation + email de confirmation (Resend) + push notification (OneSignal)
7. Solde débité, pari visible dans l'historique

### Étape 5 — Résultat du pari

- Match terminé → backend règle les paris (`settled_at`)
- Push notification : « Ou genyen 1 250 G! » ou « Paryaj ou pèdi »
- Email de résultat envoyé
- Solde crédité si gagné

**Betcode :** Un coupon peut être partagé via code `JWC-XXXXXX`. Un autre utilisateur entre le code dans la modal `mBetcode` pour charger le même coupon dans son betslip.

## 5. Flow Jeux rapides

## 5. Flow : Jeux rapides in-app

Les 6 jeux du prototype, tous accessibles via `/games` :

| Jeu | ID (`gameid`) | Section | Description |
| --- | --- | --- | --- |
| Avyatè | `avyate` | `#crash` | Courbe multiplicatrice — cash-out avant le crash |
| Crash Infinity | `crash` | `#crash` | Variante du crash, x infini |
| Min Dyaman | `mine` | `#mines` | Grille de cases cachées — éviter les mines |
| Plinko | `plinko` | `#plinko` | Bille qui descend une pyramide de multiplicateurs |
| Dè Rapid | `dice` | `#dice` | Lancer de dés avec seuil personnalisable |
| Keno 80 | `keno` | `#keno` | Tirage de 20 numéros sur 80 |

### Flow de lancement (commun à tous les jeux)

1. L'utilisateur clique sur un jeu (carte dans `/games`, nav, héro ou lien direct)
2. **Si non connecté** → modal `mGame` s'ouvre avec deux options :
   - **Mòd demo** → jeu lancé localement (résultat généré côté client, sans enjeu réel)
   - **Jwe ak lajan reyèl** → modal `mDeposit` si solde insuffisant, sinon formulaire de mise
3. **Si connecté** → modal `mGame` affiche directement le formulaire de mise

### Flow de partie (exemple : Avyatè / Crash)

1. L'utilisateur saisit la mise (minimum 25 G)
2. Clic **Mize** → `POST /games/avyate/play { bet_amount, seed_client }`
3. Backend génère `seed_server` (hash signé) + `multiplier_max` → renvoie `round_id`
4. La courbe monte en temps réel (animation canvas)
5. L'utilisateur clique **Kach** avant le crash → `POST /games/{round_id}/cashout`
6. Gain = `mise × multiplicateur_au_clic`
7. Toast résultat + solde mis à jour + historique

### Provably Fair

- Chaque partie génère un `seed_server` (SHA-256, signé par le backend) avant la mise
- L'utilisateur peut vérifier post-partie : `hash(seed_server + seed_client + round_id)` → multiplicateur
- Badge **Provably Fair** visible sur toutes les modales de jeu

### Mode démo

- Résultat calculé localement (PRNG client, non signé)
- Aucune transaction, aucun compte requis
- Badge « Mòd demo » toujours visible — pas de cash-out réel possible

## 6. Flow Portefeuille

## 6. Flow : Portefeuille (Dépôt & Retrait)

### 6.1 Dépôt (modal `mDeposit`)

La modal est déclenchée par le bouton **+** (topbar), **Depo** (panel compte) ou tout lien `data-open="mDeposit"`.

**Méthodes disponibles (chips) :**

| Méthode | Icône | Flux |
| --- | --- | --- |
| MonCash | mobile-screen | OAuth redirect MonCash |
| NatCash | mobile-screen-button | OAuth redirect NatCash |
| Kat bankè (Visa/MC) | cc-visa | Formulaire carte (sandbox) |
| Kripto | bitcoin | Adresse wallet (phase 2) |

**Flux MonCash / NatCash (principal) :**

1. Utilisateur choisit MonCash, saisit le montant (min 25 G, max 250 000 G)
2. Mises rapides disponibles : 500 · 1 000 · 5 000 · 10 000 G
3. Toggle bonis byenveni 100% (si éligible, activé par défaut)
4. Clic **Kontinye** → `POST /wallet/deposit { amount, provider: 'moncash' }`
5. Backend crée l'ordre MonCash → retourne `paymentUrl`
6. Utilisateur redirigé vers la page MonCash (hors app)
7. MonCash envoie webhook `POST /webhooks/moncash { orderId, status }`
8. Backend vérifie signature HMAC → crédite le wallet (transaction atomique)
9. Toast + email + push notification : « Depo 1 500 G resevwa »

### 6.2 Retrait (panel compte → section `withdraw`)

1. Utilisateur accède au panel compte → **Fè yon retrè**
2. Saisie du montant (minimum à définir) + sélection méthode (MonCash / NatCash)
3. **2FA requis** : OTP SMS envoyé avant validation
4. Clic **Konfime** → `POST /wallet/withdraw { amount, provider, phone }`
5. Backend vérifie : solde ≥ montant + KYC vérifié + OTP valide
6. Retrait initié → statut `pending` (traitement manuel au pilote, automatique ensuite)
7. Email + notification : « Demann retrè soumèt »

### 6.3 Solde en temps réel

- Affiché dans la topbar (`.balance b.mono`)
- Mis à jour après chaque transaction via WebSocket ou polling 10 s
- Solde principal + solde bloqué (mises en cours) affichés séparément dans le panel compte

## 7. Flow Panel compte

## 7. Flow : Panel compte

Le panel compte est un slide-over (aside `.acct`) ouvert par le bouton avatar (desktop) ou `data-acct` (drawer/rail). Il comporte une colonne de navigation à gauche et un contenu dynamique à droite.

### Sections disponibles

| Section (`data-acct`) | Titre affiché | Contenu |
| --- | --- | --- |
| `profile` | Pwofil mwen | Formulaire nom, email, téléphone, username, photo |
| `wallet` | Paramèt balans | Solde principal, solde bloqué, bonis, boutons Depo/Retrè |
| `withdraw` | Fè yon retrè | Formulaire retrait |
| `bonus` | Bonis yo | Liste des bonis actifs (sport, casino), conditions |
| `bets` / `history` | Istorik paryaj | Historique des paris (ouverts, fermés, gagnés, perdus) |
| `msg` | Mesaj | Messages de l'équipe JwetCash |
| `notif` | Notifikasyon | Toutes les notifications push/email |
| `fav` | Ekip favori | Équipes suivies (raccourci vers leurs matchs) |
| `loyalty` | Pwen fidelite | Niveau (Bwonz/Ajan/Lò), points, avantages, barre de progression |
| `responsible` | Jwe responsab | Limites de dépôt/mise/perte, Time-Out, auto-exclusion |
| `settings` | Paramèt | Langue, notifications, 2FA, changer mot de passe |
| `logout` | Dekonekte | Confirmation → destruction JWT + redirect accueil |

### Programme de fidélité (3 niveaux)

| Niveau | Points requis | Avantages |
| --- | --- | --- |
| Bwonz | 0–999 | Accès standard |
| Ajan | 1 000–4 999 | Cashback 5% · Retraits prioritaires |
| Lò | 5 000+ | Cashback 10% · Managè dédié · Limites augmentées |

Points accumulés sur chaque mise réelle (sport + casino + jeux). Le panel affiche la barre de progression et le prochain niveau.

## 8. Flow Live betting

## 8. Flow : Live betting

Accessible via `/live` (onglet **Dirèk** du TabBar ou nav principale). Le même composant `sbRoot` que `/sports` mais avec `data-mode="live"`.

**Différences clés vs pré-match :**

| Aspect | Pré-match | Live |
| --- | --- | --- |
| Cotes | Stables jusqu'au match | Fluctuent en temps réel (WebSocket) |
| Acceptation changement | Toggle « Aksepte chanjman kòt » dans betslip | Obligatoire (cotes bougent entre clic et validation) |
| Marchés disponibles | Complets (1X2, O/U, HC, etc.) | Réduits (1X2, prochaine équipe à marquer) |
| Cash-out | Non (pré-match) | Oui — bouton **Kach-out** sur paris ouverts |
| Délai de validation | Immédiat | 3–5 s (vérification backend anti-arbitrage) |

**Hors périmètre pilote** : le live betting est listé dans le prototype mais marqué phase 2 dans le TRD (complexité élevée). La page `/live` affiche les scores en direct sans possibilité de parier au pilote (badge « Byento »).

## 9. Modales et overlays

## 9. Modales & overlays

Tout le site partage les mêmes modales injectées par `JC_SHELL`. Comportements communs : fermeture par `×`, clic sur `.overlay`, ou touche `Echap` · piège de focus (accessibilité) · `body overflow: hidden` quand ouverte.

| ID modal | Déclencheur(s) | Contenu | Auth requis |
| --- | --- | --- | --- |
| `mAuth` | Boutons Enskri / Konekte partout | Onglets Login / Register (3 étapes) + social login | Non |
| `mDeposit` | Bouton + topbar · Depo panel · liens depo | Choix méthode paiement + montant + toggle bonis | Oui |
| `mGame` | Clic sur un jeu (cards, nav, héro) | Infos jeu + boutons Mòd demo / Jwe reyèl | Non |
| `mBetcode` | Icône barcode topbar · tiroir | Saisie code `JWC-XXXXXX` pour charger coupon | Non |
| `mHelp` | Liens Sipò / FAQ · footer · drawer | WhatsApp · Telegram · Email · Chat direct + jeu responsable | Non |
| `mPromo` | Lien « Kondisyon yo » héro | Conditions d'un bonis spécifique | Non |

**Panel compte** (`#acct`) : aside slide-over (pas une modal). S'ouvre par l'avatar ou `data-acct`. Fermeture par `×`, clic scrim, ou `Echap`.

**Drawer mobile** (`#drawer`) : aside slide-left. Ouvert par burger, fermé par `×` ou clic scrim.

## 10. Etats UI globaux

## 10. États UI globaux

### Toasts (`#toasts`)

Notifications temporaires (3,6 s) en bas à droite. 3 types :

| Type | Icône | Usage |
| --- | --- | --- |
| `ok` | ✅ circle-check | Pari validé, dépôt reçu, langue changée |
| `err` | ❌ circle-exclamation | Erreur réseau, solde insuffisant, OTP invalide |
| `info` | ℹ️ circle-info | Informations générales |

### États de chargement

- **Skeleton loaders** sur les cartes d'événements (pré-match et live)
- **Boutons disabled + spinner** pendant les soumissions de formulaires
- **Indicateur de mise à jour des cotes** : animation flash sur la cote quand elle change en live

### État hors-ligne (PWA offline)

- Service Worker sert les assets en cache
- Les cotes affichées portent le badge « Dènye kòt konnen » (dernière valeur en cache)
- Les actions de pari, dépôt, retrait affichent une bannière « Pa gen koneksyon » et sont désactivées
- Reconnexion automatique détectée → reload silencieux des cotes

### Empty states

| Contexte | Message |
| --- | --- |
| Aucun match disponible | « Pa gen match disponib jodi a » |
| Betslip vide | « Chwazi yon kòt pou kòmanse » |
| Historique paris vide | « Ou poko fè okenn paryaj » |
| Notifications vides | « Pa gen notifikasyon pou kounye a » |

### Bandeau consentement cookies

Affiché au premier chargement. Deux options : **Esansyèl sèlman** · **Mwen dakò**. Stocké en `localStorage`. Mention légale : âge minimum 18 ans.

### Ticker gagnants (accueil)

Bandeau défilant affichant les gains récents des utilisateurs (données live ou mockées au pilote). Renforce la preuve sociale.
