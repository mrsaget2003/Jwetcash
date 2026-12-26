# JwetCash — task.md

Lejand: `[ ]` pa kòmanse · `[~]` an kou · `[x]` fini

## Phase 0 — Fondasyon
- [x] PRD, TRD, APPFLOW, DESIGN livre
- [ ] BACKEND doc
- [ ] PLAN doc
- [ ] Kreye repo GitHub (monorepo: `apps/web`, `apps/api`)
- [ ] Konfigire ESLint, Prettier, TypeScript, `.env.example`
- [ ] Kreye kont: Vercel, Railway, Supabase, Cloudflare R2, Resend, OneSignal, Sentry, PostHog, Uptime Robot

## Phase 1 — Frontend shell (Next.js 14 App Router)
- [ ] Inisyalize Next.js 14 + Tailwind
- [ ] Chaje fonts lokal: DM Sans (UI, chif), Poppins SemiBold (tit) — logo = imaj ofisyèl `public/_logo/`
- [ ] Design tokens (koulè, espasman, radius) dapre DESIGN
- [ ] Layout prensipal: header, navigasyon, betslip
- [ ] i18n 4 lang (pote soti nan prototip `jwetcash-final`)
- [ ] 6 paj prensipal (pote soti nan prototip)

## Phase 2 — Backend (Node.js + Fastify)
- [ ] Setup Fastify + estrikti modil
- [ ] Koneksyon Supabase PostgreSQL + migrasyon
- [ ] Schema: users, wallets, transactions, bets, games, events
- [ ] Better Auth (enskripsyon, koneksyon, sesyon)
- [ ] Middleware: rate limit, validation, error handling
- [ ] Deplwaye sou Railway

## Phase 3 — Paryaj espò
- [ ] Entegrasyon API-Football (kach pou respekte 100 req/jou)
- [ ] Fallback TheSportsDB
- [ ] Lis match, kòt (odds), betslip → plase parye
- [ ] Règleman parye (settlement) otomatik

## Phase 4 — Jwèt in-app
- [ ] Crash game
- [ ] Aviator
- [ ] Loterie rapide
- [ ] Mines
- [ ] Lojik RNG sèvè (pa janm fè konfyans kliyan)
- [ ] Istorik jwèt + verifikasyon ekitab

## Phase 5 — Peman
- [ ] MonCash (sandbox → pwodiksyon)
- [ ] Natcash (sandbox → pwodiksyon)
- [ ] Depo, retrè, istorik tranzaksyon
- [ ] Limit retrè + verifikasyon idantite (R2 pou dokiman)

## Phase 6 — Notifikasyon & IA
- [ ] Resend (imèl) + Brevo fallback
- [ ] OneSignal push
- [ ] Gemini 1.5 Flash (asistan / rekòmandasyon, 1 500 req/jou)

## Phase 7 — Monitoring & Lansman
- [ ] Sentry, PostHog, Uptime Robot
- [ ] Tès (unitè + end-to-end sou flux peman ak parye)
- [ ] Sekirite: jwèt responsab, limit depo, laj minimòm
- [ ] Beta fèmen
- [ ] Lansman piblik
- [ ] Revize free tiers → deklanche upgrade selon volim
