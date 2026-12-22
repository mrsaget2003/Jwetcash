# JwetCash — TRD (Technical Requirements Document)

Nov 23, 2026 · @Gardy

---

## 1. Vue d'ensemble technique

## 1. Vue d'ensemble technique

JwetC   ash est construit sur une architecture **JAMstack découplée** : un frontend PWA servi par un CDN, un backend API REST stateless, et une base de données managée. Tous les services sont choisis pour leur **free tier généreux** et leur capacité à monter en charge sans refonte.

**Principes directeurs :**

- **Gratuit d'abord** — chaque service tourne sur son free tier au pilote ; l'upgrade est déclenché par le volume, pas par anticipation
- **Mobile-first** — PWA optimisée 3G haïtien, First Contentful Paint < 3 s, cache offline
- **Stateless backend** — API sans état, horizontalement scalable dès le premier jour
- **Sécurité par défaut** — HTTPS partout, JWT à durée courte, clés API jamais exposées côté client
- **Observabilité dès le départ** — Sentry + PostHog + Uptime Robot activés avant le premier utilisateur

**Stack retenu (résumé) :**

| Couche | Technologie | Hébergement | Free tier |
| --- | --- | --- | --- |
| Frontend | Next.js 14 (App Router) | Vercel | ✅ Illimité |
| Backend | Node.js + Fastify (ou Hono) | Railway | ✅ 500 h/mois |
| Base de données | PostgreSQL via Supabase | Supabase | ✅ 500 MB |
| Auth | Better Auth (self-hosted) | Railway (inclus) | ✅ Open source |
| Stockage fichiers | Cloudflare R2 | Cloudflare | ✅ 10 GB |
| CDN / DNS / WAF | Cloudflare (Free) | Cloudflare | ✅ Illimité |
| IA | Gemini 1.5 Flash | Google AI Studio | ✅ 1 500 req/j |
| Email | Resend | Resend | ✅ 3 000/mois |
| Push notifs | OneSignal | OneSignal | ✅ 10 K users |
| Monitoring | Sentry + PostHog | SaaS | ✅ Free tier |

## 2. Architecture système

## 2. Architecture système

&#91;embedded content: Architecture JwetCash — 3 couches + intégrations tierces\]

Le frontend PWA communique exclusivement avec le backend via HTTPS. Le backend est le seul à appeler les services tiers — les clés API ne sont jamais exposées au client. Cloudflare absorbe le trafic et protège contre les attaques DDoS avant que les requêtes atteignent Vercel ou Railway.

## 3. Frontend — PWA

## 3. Frontend — PWA

**Framework :** Next.js 14 avec App Router, déployé sur Vercel (free tier).

### Structure du projet

```
jwetcash-web/
├── app/                    # App Router (pages, layouts, routes API légères)
│   ├── (auth)/            # Groupe : login, inscription, KYC
│   ├── (betting)/         # Groupe : événements, match, ticket de pari
│   ├── (games)/           # Groupe : jeux in-app (Crash, Aviator, Loterie, Mines)
│   ├── (wallet)/          # Groupe : portefeuille, dépôt, retrait
│   └── (profile)/         # Groupe : profil, historique, paramètres
├── components/            # Composants UI réutilisables
├── lib/                   # API client, hooks, utils
├── public/                # Service Worker, icons PWA, manifest.json
└── styles/                # Tailwind CSS
```

### PWA — Configuration clé

| Paramètre | Valeur | Raison |
| --- | --- | --- |
| `display` | `standalone` | Expérience app native sur Android/iOS |
| Service Worker | Cache-first pour assets, Network-first pour API | Offline partiel sur 3G lent |
| Manifest theme | Couleur brand JwetCash | Barre de statut immersive |
| `viewport` | `width=device-width, initial-scale=1` | Mobile-first |
| Precache | Pages shell + cotes récentes | Chargement instantané au retour |

### Performance cibles

| Métrique | Cible | Levier |
| --- | --- | --- |
| First Contentful Paint | < 1,5 s (Wi-Fi) · < 3 s (3G) | SSR Next.js + CDN Cloudflare |
| Total Blocking Time | < 200 ms | Code splitting automatique App Router |
| Bundle JS initial | < 150 KB gzippé | Dynamic imports, tree shaking |
| Images | WebP, lazy load, next/image | Compression automatique Vercel |
| Fonts | Variable fonts via Google Fonts | 1 seule requête réseau |

### Internationalisation

- Langue par défaut : **français**
- Langue secondaire : **créole haïtien** (via `next-intl` ou dictionnaire JSON statique)
- Détection automatique via `Accept-Language`, override en profil utilisateur

## 4. Backend — API

## 4. Backend — API

**Runtime :** Node.js 20 LTS · **Framework :** Fastify (ou Hono si edge) · **Hébergement :** Railway (500 h/mois gratuit)

### Structure

```
jwetcash-api/
├── src/
│   ├── routes/
│   │   ├── auth.ts         # Inscription, login, refresh, logout
│   │   ├── events.ts       # Événements sportifs, cotes
│   │   ├── bets.ts         # Placement, historique, résultats
│   │   ├── wallet.ts       # Solde, dépôt, retrait, transactions
│   │   ├── games.ts        # Jeux in-app (seed, play, resolve)
│   │   ├── ai.ts           # Proxy Gemini (chatbot, résumés)
│   │   └── admin.ts        # Back-office (auth guard: admin only)
│   ├── services/           # Logique métier découplée des routes
│   ├── integrations/       # Clients API tiers (MonCash, Gemini, Resend…)
│   ├── middleware/         # Auth JWT, rate limit, logger
│   └── db/                 # Supabase client, requêtes SQL
└── tests/                  # Vitest — unitaires + intégration
```

### Endpoints principaux

| Méthode | Route | Description | Auth |
| --- | --- | --- | --- |
| POST | `/auth/register` | Inscription + envoi email vérification | Public |
| POST | `/auth/login` | Login → JWT + refresh token | Public |
| POST | `/auth/refresh` | Renouvellement token | Refresh token |
| GET | `/events` | Liste événements du jour + cotes | Utilisateur |
| GET | `/events/:id` | Détail match + stats | Utilisateur |
| POST | `/bets` | Placer un pari | Utilisateur |
| GET | `/bets/history` | Historique des paris | Utilisateur |
| GET | `/wallet/balance` | Solde en temps réel | Utilisateur |
| POST | `/wallet/deposit` | Init dépôt MonCash / Natcash | Utilisateur |
| POST | `/wallet/withdraw` | Demande de retrait | Utilisateur |
| POST | `/games/:gameId/play` | Jouer un mini-jeu | Utilisateur |
| POST | `/ai/chat` | Chatbot Gemini | Utilisateur |
| GET | `/admin/users` | Liste utilisateurs | Admin |

### Auth — flux JWT

- **Access token** : durée 15 min, signé HS256, payload `{ userId, role }`
- **Refresh token** : durée 7 jours, stocké en base (révocable)
- **Rotation** : chaque refresh génère un nouveau refresh token (rotation unique)
- **KYC flag** : champ `kyc_verified` dans le token — les routes de dépôt/retrait l'exigent

### Rate limiting

| Route | Limite | Fenêtre |
| --- | --- | --- |
| `/auth/login` | 10 req | 1 min par IP |
| `/ai/chat` | 20 req | 1 min par user |
| `/wallet/deposit` | 5 req | 1 min par user |
| Toutes autres | 100 req | 1 min par IP |

## 5. Base de données

## 5. Base de données

**Supabase** (PostgreSQL managé) · Free tier : 500 MB, 2 projets, 50 000 users auth.

### Entités principales

| Table | Colonnes clés | Relations |
| --- | --- | --- |
| `users` | id, email, phone, role, kyc\_verified, created\_at | — |
| `kyc_documents` | id, user\_id, doc\_type, file\_url (R2), status, reviewed\_at | → users |
| `wallets` | id, user\_id, balance, currency (HTG), updated\_at | → users |
| `transactions` | id, wallet\_id, type (deposit/withdraw/bet/win), amount, status, ref\_external | → wallets |
| `events` | id, sport, league, home\_team, away\_team, starts\_at, status, source\_id | — |
| `odds` | id, event\_id, market (1X2/over\_under…), selection, value, updated\_at | → events |
| `bets` | id, user\_id, event\_id, odds\_id, amount, potential\_win, status, settled\_at | → users, events, odds |
| `bet_selections` | id, bet\_id, odds\_id, selection, odds\_value | → bets (pour combinés) |
| `games` | id, slug (crash/aviator/loterie/mines), name, min\_bet, max\_bet, active | — |
| `game_rounds` | id, game\_id, user\_id, bet\_amount, result, multiplier, resolved\_at | → games, users |
| `notifications` | id, user\_id, channel (push/email), type, payload\_json, sent\_at | → users |

### Règles critiques

- **Transactions atomiques** : tout mouvement de solde (`wallets.balance`) passe par une fonction PostgreSQL avec `BEGIN / COMMIT` — jamais de UPDATE direct depuis l'API
- **Soft delete** : les paris et transactions ne sont jamais supprimés (`deleted_at` nullable)
- **Audit trail** : toute modification de `wallets` crée une ligne dans `transactions`
- **Index** : `bets(user_id, created_at)`, `events(starts_at, status)`, `odds(event_id)`, `transactions(wallet_id, created_at)`
- **RLS Supabase** : Row Level Security activé — un utilisateur ne peut lire que ses propres lignes

## 6. Intégrations tierces

## 6. Intégrations tierces

Toutes les intégrations sont appelées **exclusivement côté backend**. Les clés API ne transitent jamais vers le client.

### 6.1 Données sportives

| Service | Usage | Free tier | Clé requise | Fallback |
| --- | --- | --- | --- | --- |
| **API-Football** (RapidAPI) | Fixtures, cotes, ligues, résultats | 100 req/jour | Oui | Cache DB 1 h |
| **TheSportsDB** | Logos équipes, historiques | Illimité | Non (open) | — |
| **OpenLigaDB** | Bundesliga / ligues EU open | Illimité | Non | — |

**Stratégie cache :** les cotes sont mises en cache Redis (ou table `odds`) avec TTL 5 min. En cas de dépassement quota, la dernière valeur en cache est servie avec un badge « cotes non actualisées ».

### 6.2 Paiements — MonCash & Natcash

```
# Flux dépôt MonCash
1. Client → POST /wallet/deposit { amount, provider: 'moncash' }
2. Backend → MonCash API : createPayment({ amount, orderId })
3. MonCash → retourne paymentUrl
4. Backend → renvoie paymentUrl au client
5. Client → redirigé vers page MonCash (hors app)
6. MonCash → webhook POST /webhooks/moncash { status, orderId }
7. Backend → vérifie signature HMAC → crédite wallet (transaction atomique)
```

- Webhook vérifié par signature HMAC avant tout crédit
- Idempotence : chaque `orderId` est unique, doublon ignoré
- Sandbox disponible pour tests sans argent réel

### 6.3 IA — Gemini 1.5 Flash

```
# Appel type (backend uniquement)
POST https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
Headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY }
Body: { contents: [{ role: 'user', parts: [{ text: prompt }] }] }
```

- **Quota** : 15 req/min · 1 500 req/jour (gratuit)
- **Fallback** : réponse statique prédéfinie si quota dépassé
- **Sécurité** : les données personnelles (nom, solde, historique) ne sont jamais envoyées à Gemini — le prompt ne contient que le contexte sportif et la question de l'utilisateur
- **Langues** : Gemini 1.5 Flash supporte le créole haïtien nativement

### 6.4 Email — Resend

```
# SDK Resend (Node.js)
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);
await resend.emails.send({
  from: 'JwetCash <noreply@jwetcash.com>',
  to: user.email,
  subject: 'Votre pari a été placé',
  html: emailTemplate('bet_placed', { amount, event }),
});
```

- **Free tier** : 3 000 emails/mois · 100/jour
- **Templates** : confirmation pari, résultat gagné/perdu, dépôt reçu, retrait initié, bienvenue
- **Fallback** : Brevo (300/jour gratuits) si quota Resend atteint

### 6.5 Push notifications — OneSignal

- SDK PWA (Service Worker) + API backend pour envoi ciblé
- **Free tier** : illimité jusqu'à 10 000 subscribers
- **Triggers** : résultat de pari, nouveau match disponible, promotion, retrait validé
- Opt-in demandé après le premier pari (meilleur taux d'acceptation)

## 7. Sécurité

## 7. Sécurité

| Couche | Mesure | Implémentation |
| --- | --- | --- |
| **Transport** | HTTPS obligatoire, TLS 1.3 | Cloudflare (terminaison TLS) |
| **Authentification** | JWT HS256, access 15 min, refresh 7 j | Better Auth |
| **Mots de passe** | Argon2id (min. 12 caractères) | Better Auth |
| **KYC** | Vérification nom + date naissance + numéro | Manuel back-office au pilote |
| **2FA retrait** | OTP SMS avant tout retrait | Africa's Talking (sandbox) |
| **Rate limiting** | Par IP et par utilisateur (Fastify) | Voir section 4 |
| **CORS** | Whitelist `jwetcash.com` uniquement | Fastify CORS plugin |
| **Webhook** | Vérification HMAC signature (MonCash) | Backend middleware |
| **Clés API** | Variables d'env Railway, jamais dans le code | `.env` + Railway secrets |
| **Données sensibles** | Numéros de téléphone, soldes chiffrés at-rest | Supabase (AES-256) |
| **Logs** | Aucune donnée personnelle dans les logs | Sentry — PII scrubbing activé |
| **DDoS** | Cloudflare WAF + rate limit réseau | Cloudflare Free |
| **Jeux aléatoires** | PRNG côté serveur uniquement, seed signé | Backend — résultat vérifiable |

**Responsible gambling :**

- Vérification âge ≥ 18 ans au KYC (obligatoire avant tout dépôt)
- Limite de mise quotidienne configurable par l'utilisateur
- Détection de patterns suspects via Gemini (feature H5) — alerte back-office
- Mention légale visible sur chaque ticket de pari

## 8. Infrastructure & Déploiement

## 8. Infrastructure & Déploiement

### Environnements

| Env | Frontend | Backend | Base de données |
| --- | --- | --- | --- |
| **Dev** | `localhost:3000` | `localhost:3001` | Supabase local (Docker) |
| **Preview** | Vercel preview URL | Railway dev service | Supabase dev project |
| **Production** | `jwetcash.com` (Vercel) | Railway prod service | Supabase prod project |

### CI/CD — GitHub Actions

```
# .github/workflows/deploy.yml (résumé)
on: push: branches: [main]
jobs:
  test:
    - npm run lint
    - npm run typecheck
    - npm run test          # Vitest
  deploy-frontend:
    needs: test
    - Vercel CLI deploy --prod
  deploy-backend:
    needs: test
    - Railway deploy (via Railway CLI ou GitHub integration)
```

- **Branche `main`** → déploiement automatique prod
- **Pull Requests** → preview automatique Vercel + tests
- **Rollback** → Vercel Instant Rollback (1 clic) · Railway redeploy

### DNS & Domaine

| Sous-domaine | Pointe vers | Usage |
| --- | --- | --- |
| `jwetcash.com` | Vercel (CNAME) | PWA frontend |
| `api.jwetcash.com` | Railway (CNAME) | Backend REST API |
| `cdn.jwetcash.com` | Cloudflare R2 | Assets statiques, images KYC |

### Coût mensuel estimé — pilote

| Service | Plan | Coût |
| --- | --- | --- |
| Vercel | Hobby (Free) | $0 |
| Railway | Starter ($5 crédit offert) | $0 – $5 |
| Supabase | Free tier | $0 |
| Cloudflare (CDN + R2) | Free | $0 |
| Resend | Free (3 000/mois) | $0 |
| OneSignal | Free (10 K users) | $0 |
| Gemini API | Free tier | $0 |
| Sentry | Free (5 K errors/mois) | $0 |
| **Total estimé** |  | **$0 – $5/mois** |

## 9. Performances & NFRs

## 9. Performances & NFRs

| Exigence | Cible | Comment mesurer |
| --- | --- | --- |
| FCP (3G haïtien) | < 3 s | Vercel Analytics · Lighthouse CI |
| FCP (Wi-Fi) | < 1,5 s | Vercel Analytics |
| API p95 (placement pari) | < 500 ms | Railway metrics · Sentry perf |
| Uptime | ≥ 99,5 % | Uptime Robot (check / 5 min) |
| Offline partiel | Cotes + matchs du jour en cache | Lighthouse PWA score |
| Bundle JS gzippé | < 150 KB | `next build` output + Bundle Analyzer |
| Erreurs JS (Sentry) | < 0,1 % des sessions | Sentry dashboard |
| Disponibilité MonCash webhook | Retry 3× avec backoff exponentiel | Logs Railway |
| Quota Gemini | Alerte si > 1 200 req/jour (80 %) | PostHog custom event |
| Quota Resend | Alerte si > 2 500 emails/mois (83 %) | Resend dashboard webhook |

## 10. Décisions techniques ouvertes

## 10. Décisions techniques ouvertes

| # | Question | Options | Impact | Délai |
| --- | --- | --- | --- | --- |
| T1 | Framework backend : Fastify vs Hono ? | Fastify = mature, plugins riches · Hono = edge-ready, ultra-léger | Faible — API identique | Avant dev sprint 1 |
| T2 | Jeux in-app : logique serveur ou provably fair ? | Serveur seul (simple) · Provably fair (seed haché, vérifiable) | Moyen — confiance utilisateur | Avant dev section jeux |
| T3 | Cache cotes : Redis vs table PostgreSQL ? | Redis = rapide, service supplémentaire · PostgreSQL = gratuit, suffisant au pilote | Faible au pilote | Sprint 1 |
| T4 | SMS OTP : Africa's Talking vs Twilio ? | AT = Caraïbes natif, sandbox gratuit · Twilio = $15 crédit offert | Faible — interface identique | Avant beta |
| T5 | KYC : manuel back-office vs API tierce ? | Manuel = $0, lent · Smile Identity / Veriff = coûteux mais scalable | Élevé à l'échelle | Acceptable au pilote |
| T6 | Monnaie interne : HTG ou USD ? | HTG = local, inflation · USD = stable, conversion à l'affichage | Élevé — expérience et comptabilité | Avant tout dépôt |
| T7 | App store (phase 2) : PWA only vs React Native ? | PWA = coût 0, déjà livré · RN = meilleure expérience, +6 mois | Hors pilote | Phase 2 |

**Actions avant le premier sprint :** T1, T3, T6 doivent être tranchés. T2 et T4 peuvent être décidés en cours de sprint 2.
