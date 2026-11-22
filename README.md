# Cath Burley Jewellery (`cathburley.co.uk`)

One-of-a-kind contemporary jewellery storefront and studio admin dashboard built with **Next.js (App Router)**, **Neon Postgres**, **Vercel Blob**, and **Stripe Checkout**.

## Stack
- **Hosting & Framework:** Next.js 16 + Tailwind CSS v4 on Vercel (`cathburley-co-uk`)
- **Database:** Neon Postgres (`lhr1` London) via Drizzle ORM (`@neondatabase/serverless`)
- **Media:** Vercel Blob (`lhr1` London, public CDN) for studio photography
- **Payments:** Stripe Hosted Checkout (GBP, Apple Pay, Google Pay, UK Royal Mail shipping options) + Webhooks
- **Inventory Model:** Every variant (e.g. each letter pendant `A`–`Z`, or a single one-of-a-kind piece) has `stock = 1` with atomic 30-minute checkout reservations so two buyers can never purchase the same piece.

## Local Development

```bash
npm install
npx vercel env pull .env.local --yes
npm run db:push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront and [http://localhost:3000/admin](http://localhost:3000/admin) for the studio admin dashboard.

## Environment Variables

Most variables (`DATABASE_URL`, `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `BLOB_READ_WRITE_TOKEN`) are managed automatically by Vercel Marketplace integrations.

You only need to add two variables in Vercel Project Settings (and pull them locally with `npx vercel env pull .env.local --yes`):

- `ADMIN_PASSWORD` — Password used to sign in at `/admin/login`.
- `STRIPE_WEBHOOK_SECRET` — Signing secret (`whsec_...`) for `/api/webhooks/stripe` (listening to `checkout.session.completed` and `checkout.session.expired`).

## Going Live with Stripe & `cathburley.co.uk`

1. **Claim your Stripe Sandbox** (or swap in your live UK Stripe account keys):
   ```bash
   npx vercel integration resource claim cathburley-stripe
   ```
2. **Add Stripe Webhook** pointing to `https://cathburley.co.uk/api/webhooks/stripe` with events:
   - `checkout.session.completed`
   - `checkout.session.expired`
   Then add the signing secret as `STRIPE_WEBHOOK_SECRET` in Vercel.
3. **Connect Custom Domain:** Add `cathburley.co.uk` and `www.cathburley.co.uk` in Vercel Project Settings → Domains and update DNS records at your registrar.
