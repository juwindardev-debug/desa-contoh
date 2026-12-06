# Deploy checklist: Desa Contoh

Date: 2026-12-05   Go from user: pending

## Preflight (all must pass)

- [x] e2e API suite green — login, list(auth), create+upload, track, patch status, PDF, document download, oversize reject, logout (8/8 PASS)
- [x] no open S1 or S2 bugs
- [x] parity: must-haves 15/15 done, feature score **95.9**
- [x] rebrand sweep clean (`sweep.py` exit 0)
- [x] contrast: 8/8 pairs pass AA (main text AAA)
- [x] production build passes (`next build` OK, 7 API routes dynamic)
- [ ] store listing — N/A (web app, not a store app)
- [ ] privacy policy & terms pages — TODO before public launch
- [x] favicon, titles, OG meta are own
- [ ] account deletion / data retention policy — TODO

## Production (recommended: Vercel + Neon + GitHub)

- [ ] Neon project created; copy **pooled** connection string
- [ ] `DATABASE_URL` set in Vercel (Production + Preview)
- [ ] `AUTH_SECRET` set (openssl rand -base64 32)
- [ ] `ADMIN_USERNAME` / `ADMIN_PASSWORD` set for first-run seed
- [ ] (optional) SMTP_* and WA_* for real notifications
- [ ] separate production database, backups on (Neon point-in-time restore)
- [ ] migrations auto-run on first request (CREATE TABLE IF NOT EXISTS) — verified
- [ ] email sending domain verified (if SMTP enabled)

## Domain

- [ ] add custom domain in Vercel, follow DNS records
- [ ] HTTPS valid (Vercel automatic)
- [ ] canonical host chosen, the other redirects

## Watch

- [ ] Vercel error/logs enabled
- [ ] uptime check on `/` and `/api/auth/me`
- [ ] analytics (optional)
- [ ] core flow (ajukan → admin → PDF) tested on the live domain, desktop & phone
