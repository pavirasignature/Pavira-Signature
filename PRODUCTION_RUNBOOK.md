# Pavira Signature — Production Operations, Deployment & Scaling Runbook

This runbook documents environment variables, database migrations, staging/production deployment, AWS scaling options, load testing, rollback steps, and the production release checklist.

---

## 1. Environment Variables Reference

Never commit `.env`, `.env.local`, or `.env.production` to Git. Configure all variables inside your hosting provider (Vercel Project Settings -> Environment Variables or AWS Secrets Manager / Parameter Store).

| Scope | Variable | Required | Purpose |
| :--- | :--- | :--- | :--- |
| Server / DB | `SUPABASE_URL` | Yes | Supabase project URL |
| Server / DB | `SUPABASE_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`) | Yes | Server-side Supabase credential (never expose in `NEXT_PUBLIC_*`) |
| Client / Public | `NEXT_PUBLIC_SUPABASE_URL` | Yes | Public Supabase project URL for SSR pages |
| Client / Public | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public read-only anon key |
| Auth | `JWT_SECRET` | Yes | 32+ char random secret for signing API JWTs |
| Auth | `NEXTAUTH_SECRET` | Yes | 32+ char random secret for NextAuth session encryption |
| Auth | `NEXTAUTH_URL` | Yes | Canonical URL (`https://www.pavirasignature.in`) |
| Auth | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth credentials |
| Payments | `RAZORPAY_KEY_ID` / `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Yes | Razorpay checkout public key ID |
| Payments | `RAZORPAY_KEY_SECRET` | Yes | Razorpay server secret (HMAC verification & captures) |
| Payments | `RAZORPAY_WEBHOOK_SECRET` | Yes | Dedicated Razorpay webhook signing secret |
| Payments | `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional | Stripe payments (if enabled) |
| Email | `EMAIL_SERVICE`, `EMAIL_USER`, `EMAIL_PASSWORD`, `EMAIL_FROM` | Yes | SMTP / Gmail app credentials for order & auth emails |
| Email | `EMAIL_SAFE_MODE` | Optional | `"false"` in production; `"true"` in tests/staging |
| Caching / CORS | `REDIS_URL`, `FRONTEND_URL`, `ALLOWED_ORIGINS` | Optional | Redis cache + BullMQ workers and explicit CORS origins |

---

## 2. Database Migration & Backup Instructions

### Applying Non-Destructive Migrations
Run migrations in order inside the **Supabase SQL Editor** or via `psql` against staging first, then production:

1. `migrations/001_add_isActive_to_products.sql`
2. `migrations/002_add_verification_token_to_users.sql`
3. `migrations/003_create_redirects_table.sql`
4. `migrations/004_add_session_id_to_users.sql`
5. `backend/phase3_migrations.sql`
6. `backend/phase4_indexes.sql`
7. `migrations/005_production_indexes_and_constraints.sql`

### Backup Strategy
- **Point-in-Time Recovery (PITR) & Daily Backups**: Enable Supabase Pro daily automated backups + PITR for zero-data-loss recovery.
- **Pre-Migration Logical Snapshot**: Before any production schema change, capture a logical backup:
  ```bash
  pg_dump "$SUPABASE_DB_CONNECTION_STRING" --no-owner --no-acl -Fc -f "backup_$(date +%Y%m%d_%H%M%S).dump"
  ```

---

## 3. Deployment & Hosting Architecture

### Current Active Platform: Vercel + Supabase (`bom1` Mumbai region)
- Configured in `vercel.json` (`regions: ["bom1"]`, clean URLs, security headers).
- Frontend runs on Next.js 15 App Router; backend API routes execute inside `frontend/pages/api/[...all].ts` and `frontend/pages/api/auth/[...nextauth].ts`.
- Ensure **Vercel Preview / Staging** environment uses sandbox payment keys (`rzp_test_*`, `sk_test_*`) and `EMAIL_SAFE_MODE=true`.

### Target Horizontal AWS Architecture Plan (Do Not Auto-Migrate Without Approval)
When traffic outgrows serverless cold starts or requires persistent BullMQ background workers and dedicated connection pooling:
- **DNS & Edge**: Amazon Route 53 + CloudFront CDN + AWS WAF (rate limiting, managed OWASP rules) + ACM TLS certificates.
- **Compute**: Application Load Balancer (HTTPS 443) -> Auto Scaling Group of ECS Fargate or EC2 containers (`frontend` Next.js + `backend` Express Docker images already defined in `frontend/Dockerfile` and `backend/Dockerfile`).
- **Data & Cache**: Amazon RDS PostgreSQL (Multi-AZ with automated snapshots + PgBouncer/RDS Proxy) + Amazon ElastiCache Redis (for shared rate-limiting store, product cache, and BullMQ email/cleanup workers).
- **Media & Observability**: Amazon S3 (or Cloudinary) behind CloudFront + Amazon CloudWatch Logs (ingesting JSON logs from `backend/utils/logger.js`) + Secrets Manager.
- **Estimated AWS Baseline Monthly Cost (Staging/Small-Medium Prod)**: ~\$130–\$220/month (2x `t3.small` / Fargate tasks, single/Multi-AZ RDS `db.t4g.micro`–`small`, ElastiCache `cache.t4g.micro`, ALB, S3/CloudFront).

---

## 4. Staging Load Testing (`k6`)

Run **only** against an authorized staging deployment (the script aborts if pointed at live production without explicit override):

```bash
# 100 virtual users
k6 run -e STAGING_BASE_URL=https://staging.pavirasignature.in -e PROFILE=100 tests/load/staging-load.js

# 500 virtual users
k6 run -e STAGING_BASE_URL=https://staging.pavirasignature.in -e PROFILE=500 tests/load/staging-load.js

# 1,000 virtual users (verify Supabase/RDS connection pool limits first)
k6 run -e STAGING_BASE_URL=https://staging.pavirasignature.in -e PROFILE=1000 tests/load/staging-load.js
```

Target thresholds enforced in script: `<1%` HTTP error rate and `p95 < 800ms`.

---

## 5. Rollback Procedures

1. **Application Code Rollback (Vercel)**:
   - Open Vercel Dashboard -> Deployments -> select the last known healthy deployment -> **Promote to Production** (instant zero-downtime rollback).
2. **Git Rollback**:
   ```bash
   git revert <commit_sha>
   git push origin main
   ```
3. **Database Index Rollback**:
   - All Phase D indexes are purely additive (`idx_*`) and can be dropped safely without affecting table data (`DROP INDEX IF EXISTS idx_name;`).
   - For data recovery, restore from the pre-migration `pg_dump` or Supabase PITR checkpoint.

---

## 6. Production Release Checklist

- [ ] Rotate any legacy Supabase `service_role` keys previously exposed in git history before setting production Vercel env vars.
- [ ] Verify `JWT_SECRET`, `NEXTAUTH_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` are strong 32+ char secrets in production env.
- [ ] Verify `EMAIL_SAFE_MODE=false` in production and `true` in staging/testing.
- [ ] Run `migrations/005_production_indexes_and_constraints.sql` in Supabase SQL Editor.
- [ ] Run `npm test -w backend`, `npm run lint -w frontend`, and `npm run build -w frontend` cleanly in CI.
- [ ] Verify `https://www.pavirasignature.in/api/health` returns `{"status":"ok"}`.
- [ ] Execute a live ₹1 or sandbox Razorpay checkout + webhook confirmation test and verify order status & PDF invoice download.
