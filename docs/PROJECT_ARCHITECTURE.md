# DopeBooking — Project Architecture (Phase 01)

Status: **Approved for Phase 02** (2026-10-19). Nothing in this document is built yet.
Date: 2026-10-19

Platform: a premium international psytrance artist agency and festival services platform. It covers artist booking, events and media, a multi-vendor marketplace, event promotion, catering, and photo/video/aftermovie production.

---

## 1. Repository audit

| Area                           | Finding                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------ |
| Repository                     | `github.com/erfantech200/dopebooking`, branch `main`, **no commits, no files** |
| Framework / version            | None                                                                           |
| Package manager / dependencies | None (no `package.json`, no lockfile)                                          |
| Routes / pages                 | None                                                                           |
| UI components / styling        | None                                                                           |
| Authentication / authorization | None                                                                           |
| Database / migrations          | None                                                                           |
| API / backend                  | None                                                                           |
| File & media storage           | None                                                                           |
| Payments                       | None                                                                           |
| Environment variables          | None defined (no `.env*` files present)                                        |
| Tests / lint / type checking   | None                                                                           |
| Deployment / build             | No config; nothing to build                                                    |

**Local machine toolchain (inspected 2026-10-19):** `git 2.50.1` only. Not installed: Node.js, npm/pnpm/yarn/bun, GitHub CLI, Supabase CLI, Stripe CLI, Vercel CLI, Docker. Node.js must be installed before Phase 02.

Since the repository is empty, everything below is a **clean proposed architecture**. None of it describes existing infrastructure.

## 2. Existing vs. missing functionality

- **Existing:** nothing beyond an empty git remote.
- **Missing:** all of it. That includes the app scaffold, design system, auth, database, storage, all seven product areas, payments, email, tests, CI, and deployment.

---

## 3. Proposed route map

Legend: **P** = public · **A** = any signed-in user · **R:role** = restricted to role(s) · **S** = server-to-server (signature-verified)

### 3.1 Public marketing

| Route                                                                                             | Access | Purpose                                                     |
| ------------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------------- |
| `/`                                                                                               | P      | Home: hero, featured artists, upcoming events, services CTA |
| `/about`                                                                                          | P      | Agency story, team, territories                             |
| `/contact`                                                                                        | P      | General contact form (rate-limited, captcha)                |
| `/services`                                                                                       | P      | Overview of promotion, catering, production                 |
| `/services/promotion`                                                                             | P      | Promotion offering + request CTA                            |
| `/services/catering`                                                                              | P      | Festival catering offering + request CTA                    |
| `/services/production`                                                                            | P      | Photo / video / aftermovie offering + request CTA           |
| `/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/legal/seller-terms`, `/legal/booking-terms` | P      | Legal                                                       |

### 3.2 Artist directory

| Route                       | Access | Purpose                                                        |
| --------------------------- | ------ | -------------------------------------------------------------- |
| `/artists`                  | P      | Directory: filter by sub-genre, country, availability          |
| `/artists/[slug]`           | P      | Profile: bio, media, links, upcoming events, "Request booking" |
| `/artists/[slug]/press-kit` | P      | Public EPK (public assets only)                                |

### 3.3 Events & media

| Route             | Access | Purpose                            |
| ----------------- | ------ | ---------------------------------- |
| `/events`         | P      | Upcoming / past events             |
| `/events/[slug]`  | P      | Event detail, lineup, gallery link |
| `/gallery`        | P      | Photo galleries index              |
| `/gallery/[slug]` | P      | Gallery detail (lightbox)          |
| `/videos`         | P      | Video & aftermovie index           |
| `/videos/[slug]`  | P      | Video detail                       |

### 3.4 Marketplace

| Route                                      | Access | Purpose                                                     |
| ------------------------------------------ | ------ | ----------------------------------------------------------- |
| `/shop`                                    | P      | Catalog                                                     |
| `/shop/[productSlug]`                      | P      | Product detail                                              |
| `/shop/sellers/[slug]`                     | P      | Seller storefront                                           |
| `/cart`                                    | P      | Cart (client state, persisted for signed-in users)          |
| `/checkout`                                | P      | Redirects to Stripe Checkout (guest checkout allowed)       |
| `/checkout/success`, `/checkout/cancelled` | P      | Return pages (display only; source of truth is the webhook) |
| `/sell`                                    | P      | "Become a seller" landing + application CTA                 |

### 3.5 Booking & service requests

| Route                 | Access | Purpose                                 |
| --------------------- | ------ | --------------------------------------- |
| `/book/[artistSlug]`  | A      | Artist booking request form             |
| `/request/promotion`  | A      | Promotion request form                  |
| `/request/catering`   | A      | Catering request form                   |
| `/request/production` | A      | Photo / video / aftermovie request form |

Forms are visible to everyone, but **submitting requires an account**. This prevents spam and keeps request history attached to a user.

### 3.6 Authentication

| Route                                                      | Access                                                           |
| ---------------------------------------------------------- | ---------------------------------------------------------------- |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | P (redirect if signed in)                                        |
| `/auth/confirm`                                            | P (email link verification)                                      |
| `/auth/verify`                                             | P                                                                |
| `/onboarding`                                              | A (choose intent: promoter / buyer / artist / seller / provider) |

### 3.7 Role-specific dashboards (`/dashboard/*`)

| Route                                                               | Access                                                            |
| ------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `/dashboard`                                                        | A (role-aware overview)                                           |
| `/dashboard/account`, `/dashboard/notifications`                    | A                                                                 |
| `/dashboard/bookings`, `/dashboard/bookings/[id]`                   | A (own requests)                                                  |
| `/dashboard/requests`, `/dashboard/requests/[id]`                   | A (own promotion/service requests)                                |
| `/dashboard/orders`, `/dashboard/orders/[id]`                       | A (own purchases)                                                 |
| `/orders/[id]?token=…`                                              | P (guest order lookup via signed, expiring link emailed to buyer) |
| `/dashboard/artist/profile`, `/media`, `/bookings`, `/availability` | R:artist (members of that artist only)                            |
| `/dashboard/seller/products`, `/orders`, `/payouts`, `/settings`    | R:seller (approved sellers)                                       |
| `/dashboard/provider/requests`, `/portfolio`, `/quotes`             | R:provider                                                        |

### 3.8 Admin (`/admin/*`)

| Route                                                                 | Access         |
| --------------------------------------------------------------------- | -------------- |
| `/admin`                                                              | R:staff, admin |
| `/admin/artists`, `/admin/events`, `/admin/galleries`, `/admin/media` | R:staff, admin |
| `/admin/bookings`, `/admin/promotions`, `/admin/services`             | R:staff, admin |
| `/admin/sellers`, `/admin/products`, `/admin/orders`                  | R:staff, admin |
| `/admin/commissions`, `/admin/payouts`                                | R:admin        |
| `/admin/users`, `/admin/roles`                                        | R:admin        |
| `/admin/audit-log`, `/admin/settings`                                 | R:admin        |

### 3.9 API & webhooks

Most mutations should be **Server Actions**. Route handlers exist only where an external caller needs them.

| Endpoint                                   | Access                | Purpose                                        |
| ------------------------------------------ | --------------------- | ---------------------------------------------- |
| `POST /api/webhooks/stripe`                | S                     | Stripe events (signature-verified, idempotent) |
| `POST /api/webhooks/email`                 | S                     | Email provider bounces/complaints (if used)    |
| `POST /api/stripe/connect/onboarding-link` | R:seller              | Create Account Link                            |
| `POST /api/checkout`                       | P                     | Create Checkout Session (signed-in or guest)   |
| `POST /api/uploads/sign`                   | A (+ ownership check) | Signed upload URL                              |
| `GET /api/health`                          | P                     | Liveness for uptime monitoring                 |

Enforcement happens in layers:

1. `src/proxy.ts` (Next.js 16 renamed Middleware to Proxy) refreshes the session and redirects unauthenticated users away from `/dashboard` and `/admin`.
2. Server components and actions check the role again.
3. Database RLS is the final boundary.

Hiding something in the UI never counts as authorization.

---

## 4. Proposed application architecture

**A modular monolith, deployed as one Next.js app.** There are no microservices, because no current requirement needs independent scaling or deployment.

| Concern         | Recommendation                                                                                                                    | Notes / alternatives                                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Language        | TypeScript (strict)                                                                                                               | —                                                                                                                                                         |
| Framework       | Next.js (App Router), latest stable at Phase 02, pinned                                                                           | React Server Components for public pages (SEO, performance)                                                                                               |
| Package manager | npm                                                                                                                               | Chosen in Phase 02 (ships with Node.js)                                                                                                                   |
| Styling         | Tailwind CSS + CSS-variable design tokens                                                                                         | Small in-house component set; Radix primitives for accessible dialogs, menus, tabs                                                                        |
| Database        | Supabase Postgres                                                                                                                 | Relational data fits well; RLS gives defense in depth                                                                                                     |
| Data access     | `@supabase/ssr` + generated TS types; Postgres functions (RPC) for multi-step state changes                                       | Drizzle can be added later if query complexity grows                                                                                                      |
| Migrations      | Supabase CLI SQL migrations in `supabase/migrations`, committed                                                                   | Seed data in `supabase/seed.sql`                                                                                                                          |
| Auth            | Supabase Auth (email + magic link; Google optional)                                                                               | Roles live in our `user_roles` table, not only in JWT claims                                                                                              |
| Media           | Supabase Storage + image transformations for photos; **video via paid streaming (Mux or Cloudflare Stream — choose in Phase 04)** | Approved: branded streaming instead of YouTube/Vimeo. Upload via direct signed upload; playback via signed/public playback IDs; webhook marks asset ready |
| Payments        | Stripe Checkout + Stripe Connect (account type and charge model **to be verified**, see §7)                                       | Test mode only until legal/tax review                                                                                                                     |
| Email           | Resend (approved) + React Email templates, sent via an `email_outbox` table                                                       | Outbox makes sends retryable and auditable                                                                                                                |
| Validation      | Zod schemas shared by forms and server actions                                                                                    | Never trust client input; re-validate on the server                                                                                                       |
| Errors          | Typed `Result` returns from actions; error boundaries per route segment; user-safe messages                                       | Internal details logged, never shown                                                                                                                      |
| Testing         | Vitest (unit), Playwright (e2e on critical flows), pgTAP or SQL tests for RLS policies                                            | RLS tests are mandatory, not optional                                                                                                                     |
| Lint / format   | ESLint + Prettier, `tsc --noEmit` in CI                                                                                           | —                                                                                                                                                         |
| CI              | GitHub Actions: install → lint → typecheck → unit → build; e2e on preview                                                         | —                                                                                                                                                         |
| Hosting         | Vercel (app) + Supabase (DB/Auth/Storage)                                                                                         | Region choice depends on main audience (decision)                                                                                                         |
| Observability   | Sentry (errors), Vercel Analytics / Speed Insights, structured logs, uptime check on `/api/health`                                | —                                                                                                                                                         |

### Proposed folder structure

```
src/
  app/                    # routes only (thin)
    (marketing)/  (directory)/  (media)/  (shop)/  (requests)/
    (auth)/  dashboard/  admin/  api/
  modules/                # domain logic, one folder per domain
    artists/  events/  media/  bookings/  marketplace/
    promotion/  services/  notifications/  auth/  admin/
      ├─ actions.ts       # server actions
      ├─ queries.ts       # read functions
      ├─ schemas.ts       # zod
      └─ components/      # domain UI
  components/ui/          # design-system primitives
  lib/                    # supabase clients, stripe, email, env, logger
  styles/                 # tokens.css, globals.css
supabase/
  migrations/  seed.sql  tests/
docs/
```

`lib/env.ts` validates every environment variable with Zod at startup. The app fails fast if one is missing.

### Planned environment variable names (no values)

`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (server only), `STRIPE_SECRET_KEY` (server only), `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `SENTRY_DSN`. A `.env.example` with names only will be committed. `.env*.local` will be gitignored.

---

## 5. Proposed database model

Conventions:

- `uuid` primary keys.
- `created_at` and `updated_at` timestamps.
- Money stored as **integer minor units + ISO currency code**.
- Statuses as Postgres enums.
- `slug` unique where public.
- Soft states (`draft` / `published` / `archived`) instead of deletes for content.

### 5.1 Users & roles

- **profiles** (`id` = `auth.users.id`, display_name, avatar_path, country, phone 🔒, marketing_opt_in)
- **user_roles** (user_id → profiles, role enum `customer | promoter | artist | seller | provider | staff | admin`, granted_by, created_at). PK (user_id, role). A user can hold several roles.

### 5.2 Artists & media

- **artists** (slug ⓤ, stage_name, bio, country, genres text[], status, featured, sort)
- **artist_members** (artist_id, user_id, member_role `owner | manager`). Links accounts to artist profiles; one artist can have several managers.
- **artist_private** 🔒 (artist_id PK/FK, fee_range_min/max, currency, technical_rider_path, hospitality_rider_path, contact_email, internal_notes). Kept in a separate table so RLS stays simple.
- **artist_links** (artist_id, platform, url)
- **media_assets** (type `image | video | audio | document`, storage_bucket, storage_path **or** external_url, alt_text, credit, width, height, sort, visibility `public | private`; nullable FKs artist_id, gallery_id, product_id, provider_id). Check constraint: exactly one owner FK is set. Check: storage_path xor external_url.

### 5.3 Events & galleries

- **events** (slug ⓤ, title, starts_at, ends_at, timezone, venue_name, city, country, status, ticket_url)
- **event_artists** (event_id, artist_id, set_starts_at, stage). PK (event_id, artist_id).
- **galleries** (slug ⓤ, title, event_id nullable, cover_asset_id, status, published_at)

### 5.4 Booking requests

- **booking_requests** 🔒 (artist_id, requester_id, event_name, event_date, city, country, venue, expected_attendance, set_length_minutes, budget_amount, currency, message, status, assigned_staff_id)
  - status enum: `submitted → under_review → quoted → negotiating → confirmed → completed`, plus terminal `declined | cancelled | expired`
- **booking_status_history** (booking_id, from_status, to_status, changed_by, note, created_at). Append-only.
- **booking_messages** (booking_id, author_id, body, internal bool). Internal notes are visible only to staff.

Status changes go only through a Postgres function such as `transition_booking(id, to_status, note)`. The function validates the allowed transition, writes history, and inserts a notification. Clients cannot `UPDATE status` directly.

### 5.5 Marketplace

- **sellers** (owner_user_id ⓤ, slug ⓤ, display_name, country, status `pending | approved | suspended`, commission_rate_bps nullable override)
- **seller_stripe** 🔒 (seller_id PK, stripe_account_id ⓤ, charges_enabled, payouts_enabled, details_submitted, requirements jsonb). Written **only** by the webhook (service role).
- **products** (seller_id, slug, title, description, product_type `physical | digital`, status, currency). Unique (seller_id, slug).
- **product_variants** (product_id, sku ⓤ, options jsonb, price_amount, stock, active)
- **orders** 🔒 (buyer_id nullable for guests, guest_email 🔒, guest_access_token_hash, status `pending_payment | paid | partially_fulfilled | fulfilled | refunded | cancelled`, currency, subtotal, shipping, tax, total, stripe_checkout_session_id ⓤ, stripe_payment_intent_id ⓤ, shipping_address jsonb 🔒)
- **seller_orders** (order_id, seller_id, status, subtotal, tracking_number). One per seller per order, so each vendor fulfils only its part.
- **order_items** (seller_order_id, variant_id, title_snapshot, unit_price, quantity, line_total). Prices are snapshotted at purchase.
- **commission_rules** (scope `global | seller`, seller_id nullable, rate_bps, effective_from)
- **commissions** (seller_order_id ⓤ, gross_amount, rate_bps, commission_amount, seller_amount, stripe_transfer_id, status `pending | transferred | reversed`)
- **stripe_events** (id = Stripe event id PK, type, received_at, processed_at). Gives webhook idempotency.

### 5.6 Promotion

- **promotion_requests** 🔒 (requester_id, event_id nullable, event_name, event_date, channels text[], budget_amount, currency, brief, status, assigned_staff_id)
- **promotion_status_history**: same pattern as bookings
- **promotion_campaigns** (request_id, name, starts_at, ends_at, status, deliverables jsonb, results jsonb)

### 5.7 Catering & production services

- **service_providers** (user_id, type `photographer | videographer | caterer | production`, slug ⓤ, display_name, bio, regions text[], status)
- **service_requests** 🔒 (requester_id, service_type `catering | photography | videography | aftermovie`, event_name, event_date, location, guest_count, details jsonb validated per type with Zod, budget_amount, currency, status, assigned_provider_id, assigned_staff_id)
- **service_request_status_history**: same pattern
- **service_quotes** (request_id, provider_id, amount, currency, valid_until, status `draft | sent | accepted | rejected | expired`)

### 5.8 Notifications & audit

- **notifications** (user_id, type, payload jsonb, read_at)
- **email_outbox** (to_user_id, to_email, template, payload, status, attempts, last_error, sent_at, provider_message_id)
- **audit_logs** (bigserial id, actor_id, action, entity_type, entity_id, before jsonb, after jsonb, created_at). Append-only. Written by triggers or security-definer functions. Readable only by admins.

🔒 = private field/table · ⓤ = unique

### 5.9 Row Level Security strategy (Supabase)

1. **RLS enabled on every table.** Tables start with no policies (deny by default), and access is added deliberately.
2. Helper functions are `security definer`, `stable`, and use a fixed `search_path`:
   - `has_role(role)`
   - `is_staff()` (staff or admin)
   - `is_artist_member(artist_id)`
   - `is_seller_owner(seller_id)`
3. **Public content** (artists, events, galleries, products, public media): `SELECT` where `status = 'published'`/`'active'`. Writes allowed for staff, plus members/owners for their own rows.
4. **Private tables** (`artist_private`, `seller_stripe`, requests, orders): `SELECT` only by the owner/requester, the assigned staff/provider, or admin. No anonymous access.
5. **Status columns and money columns** are never client-writable. They change through RPC functions or the service-role webhook handler.
6. **Secret key** (`SUPABASE_SECRET_KEY`, formerly the service role key) is used only in server code (webhooks, admin jobs) and never reaches the browser.
7. **Storage buckets:**
   - `public-media`: public read, writes restricted by path `artists/{artist_id}/…` + `is_artist_member()`
   - `private-docs`: riders, contracts, invoices. No public read; signed URLs with short expiry.
8. **RLS tests** in `supabase/tests` cover each role against each table, for both allowed and denied cases.

---

## 6. Role & permission matrix

Abbreviations: **R** read · **C** create · **U** update · **own** = only own/linked rows · **asg** = only assigned rows · **pub** = published only · — none

| Resource                      | Guest | Customer / Promoter | Artist (member)      | Seller              | Provider               | Staff          | Admin         |
| ----------------------------- | ----- | ------------------- | -------------------- | ------------------- | ---------------------- | -------------- | ------------- |
| Artist profiles               | R pub | R pub               | R pub, U own         | R pub               | R pub                  | R/C/U all      | all           |
| Artist private (fees, riders) | —     | —                   | R/U own              | —                   | —                      | R/U            | all           |
| Events, galleries, media      | R pub | R pub               | R pub, C/U own media | R pub               | R pub, C own portfolio | R/C/U          | all           |
| Booking requests              | —     | C, R own            | R own artist's       | —                   | —                      | R/U all        | all           |
| Promotion requests            | —     | C, R own            | C, R own             | C, R own            | —                      | R/U all        | all           |
| Service requests              | —     | C, R own            | C, R own             | —                   | R/U asg                | R/U all        | all           |
| Service quotes                | —     | R on own requests   | —                    | —                   | C/U own                | R/U            | all           |
| Products                      | R pub | R pub               | R pub                | C/U own             | R pub                  | R/U (moderate) | all           |
| Orders                        | —     | C, R own            | —                    | R own seller_orders | —                      | R              | all + refunds |
| Seller Stripe status          | —     | —                   | —                    | R own               | —                      | R              | R             |
| Commissions / payouts         | —     | —                   | —                    | R own               | —                      | R              | R/U rules     |
| Users & roles                 | —     | R/U own profile     | R/U own profile      | R/U own profile     | R/U own profile        | R              | all           |
| Audit log                     | —     | —                   | —                    | —                   | —                      | —              | R             |

---

## 7. Security & payment risks

### Payments (all items need verification. Nothing here is assumed.)

1. **Stripe Connect eligibility.** Platform country: **Germany (EEA)**. Checked on 2026-10-19 against [Stripe cross-border payouts](https://docs.stripe.com/connect/cross-border-payouts):
   - Platforms in the US, UK, EEA, Canada or Switzerland can pay out to connected accounts in **any of those regions**.
   - Self-serve cross-border payouts are **not supported** to sellers outside those regions. Those sellers would need Stripe sales or another payout method.
   - Cross-border payouts work only with _separate charges and transfers_ or _destination charges_ **without `on_behalf_of`**.
   - The page also says cross-border payouts are not available to accounts on the _recipient_ service agreement. Confirm this detail with Stripe before building Phase 08.
   - Still to verify: the list of countries sellers and artists are actually in, and VAT/OSS obligations for a German entity.
2. **Charge model.** Multi-vendor carts point toward _separate charges and transfers_. Single-seller checkout could use _destination charges_. The choice affects who is merchant of record, refund/dispute liability, and statement descriptors. **Decision required.**
3. **Connect account type** (Express vs. Standard vs. Custom). This affects onboarding effort, compliance burden, and branding. Express is a likely default, **pending verification**.
4. **Tax / VAT.** Selling physical and digital goods internationally creates VAT/sales-tax obligations. Stripe Tax and legal advice are needed before going live.
5. **Webhook integrity.** Verify signatures. Store each event id for idempotency. Treat the webhook as the only source of truth for payment state, never the success redirect.
6. **Price tampering.** The server recomputes all totals from the DB. It never trusts cart amounts sent by the client.
7. **Refunds, disputes, and chargebacks.** Commission reversal and transfer reversal logic must exist before going live.
8. **Artist booking deposits and fees** are out of scope for the first payment phase. Bookings stay request → quote → offline contract until legal terms exist.

### Application security

- Broken access control is the main risk. Mitigations: RLS on every table, server-side role checks, and RLS tests.
- Spam and abuse on public forms: rate limiting, captcha (e.g. Cloudflare Turnstile), and sign-in required to submit.
- Upload abuse: MIME and size limits, image re-encoding, private bucket for documents, no SVG uploads from users.
- Secret handling: service role and Stripe secret keys stay server only. `.env.example` holds names only. Keys rotate if ever exposed.
- PII and GDPR: riders, phone numbers, addresses, and budgets are private. Privacy policy, data export and deletion process, cookie consent for non-essential analytics.
- Auth hardening: email verification, admin roles granted only by admin (logged in `audit_logs`), MFA for staff/admin (Supabase supports TOTP).
- Security headers: CSP, HSTS, frame-ancestors, referrer-policy.

---

## 8. Visual design direction

**Concept: "Kaleidoscope"** (redesign, October 2026, chosen from three live mock-ups; replaces "Blacklight string art"). Festival photos seen through a lens. The signature is a live kaleidoscope (`src/components/site/kaleidoscope.tsx`) that mirrors a photo into a turning mandala and follows the pointer or a dragging finger: on the home hero (with a lens-opening reveal on load), in small round lenses on page headers, and behind each artist's page built from their own photo. Headlines use Tilt Warp, whose 3D rotation axes turn the letters toward the pointer (`tilt-heading.tsx`). Everything else stays calm.

### Palette (tokens in `src/styles/tokens.css`; WCAG AA checked by the axe tests)

| Token                      | Value                 | Use                                       |
| -------------------------- | --------------------- | ----------------------------------------- |
| `--bg`                     | `#06171A`             | Page background (deep lagoon)             |
| `--surface-1/2`            | `#0B2326` / `#123134` | Panels, raised                            |
| `--line` / `--line-strong` | `#1D3B3B` / `#4E706A` | Decorative borders / form borders (3.4:1) |
| `--text` / `--text-muted`  | `#EEF6F1` / `#9DB8B1` | Text                                      |
| `--accent`                 | `#FFB13B`             | Saffron: main buttons, focus, numbers     |
| `--uv`                     | `#B39BFF`             | UV violet: hover, secondary highlights    |
| `--thread-cyan`            | `#5CE1D6`             | Artwork only                              |

### Typography

- **Tilt Warp** for headlines (`font-display`), with `XROT`/`YROT` driven by `--tilt-x`/`--tilt-y`. Card titles turn slightly on hover (`tilt-on-hover`).
- **Onest** for body, UI and small facts (`font-label` = Onest medium with even figures). Sentence case, no all-caps labels.

### Shapes and motion

- Artists are round "lenses" with a ring that opens on hover; split heroes and story images use the same lens. Event dates sit in a saffron disc. Cards and panels use a 1rem radius; buttons are pills that lean slightly on hover.
- One orchestrated moment: the hero lens opens on load. Pointer-driven motion only answers the visitor. An artist's lens morphs into their page (React `<ViewTransition>`). All motion stops for `prefers-reduced-motion`; the kaleidoscope pauses off-screen.

### Layout & imagery

- Full-bleed hero photography with a subtle grain and a dark gradient scrim for legible text. Captions credit the photographers.
- Editorial grid: asymmetric 12-column layout on desktop, single column on mobile, generous negative space.
- Artist cards: tall portrait crop, name set in the display serif, genre and country in mono.

### Motion (performance-conscious)

- CSS transitions and the View Transitions API between directory and profile pages. Animation libraries are used only where they earn their place.
- Scroll reveals are subtle (opacity and 8–16px translate), with no parallax on mobile.
- Hero video: muted, poster frame first, lazy-loaded, paused when off-screen, size-capped. Audio never autoplays.
- `prefers-reduced-motion` turns off all non-essential motion.
- Budgets: LCP < 2.5s on 4G mobile, CLS < 0.1, JS per public route kept minimal (RSC by default).

### Navigation & conversion

- Top nav: **Artists · Events · Media · Services · Shop**, plus a persistent **"Book an artist"** CTA.
- Mobile: full-screen menu, CTA kept within thumb reach.
- Every artist and service page ends in one clear request action.

### Things to avoid

Generic "neon rave" gradients, glassmorphism stacks, heavy WebGL backgrounds, low-contrast grey-on-black text, and stock template layouts.

---

## 9. Phased implementation plan

| Phase                       | Scope                                                                                                                                                                                     | Exit criteria                                                                                        |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **02 Foundation**           | Scaffold, tooling, CI, design tokens + base UI, layout shell, Supabase project, first migration (profiles, user_roles, helpers), auth flows, route guards, `.env.example`, Vercel preview | Sign up, log in, and log out work; `/dashboard` and `/admin` are guarded; CI green; preview URL live |
| **03 Artists**              | Artist schema + RLS, admin artist CMS, media upload, directory + profile pages, SEO                                                                                                       | Staff can publish an artist; public profile renders; RLS tests pass                                  |
| **04 Events & media**       | Events, lineups, galleries, video embeds                                                                                                                                                  | Event and gallery pages live                                                                         |
| **05 Booking workflow**     | Booking requests, status transitions, messages, notifications, email outbox                                                                                                               | End-to-end request → staff quote → status history                                                    |
| **06 Promotion & services** | Promotion, catering, and production requests; providers; quotes                                                                                                                           | All request types flow to admin and providers                                                        |
| **07 Marketplace catalog**  | Seller applications, products, variants, storefronts, cart (no payments)                                                                                                                  | Approved seller can list products                                                                    |
| **08 Payments (test mode)** | Stripe Checkout, Connect onboarding, webhooks, commissions, transfers, refunds                                                                                                            | Full test-mode purchase incl. refund; idempotent webhooks                                            |
| **09 Hardening & launch**   | Security review, a11y audit, performance, legal pages, monitoring, go-live checklist                                                                                                      | Sign-off; live keys only after legal/tax approval                                                    |

---

## 10. Exact next actions for Phase 02

**Prerequisites (owner action):**

1. Install Node.js LTS on the development machine.
2. Create a Supabase project, choosing a region near the main audience. Keep the keys in a password manager and do not paste them into chat.
3. Create a Vercel account and connect it to the GitHub repo. Create a Stripe account in **test mode only**, needed by Phase 08.
4. Answer the open decisions below.

**Engineering steps:**

1. `create-next-app` with TypeScript, App Router, Tailwind, ESLint, `src/` directory; pin versions; add `.nvmrc`.
2. Add Prettier, a strict `tsconfig`, Vitest, Playwright, and scripts for `lint`, `typecheck`, `test`, `build`.
3. Add `lib/env.ts` (Zod-validated), `.env.example`, `.gitignore` for `.env*.local`.
4. Add design tokens (`styles/tokens.css`), fonts, and base primitives (Button, Link, Input, Container, Heading).
5. Build the layout shell: header with nav and CTA, mobile menu, footer, placeholder home page.
6. `supabase init`; first migration with `profiles`, `user_roles`, the role enum, the `has_role` / `is_staff` helpers, and a trigger that creates a profile on signup. Enable RLS and add the first RLS tests.
7. Add the `@supabase/ssr` clients (browser and server), `proxy.ts` for session refresh and route guards, and the auth pages.
8. Add GitHub Actions CI and a Vercel preview deployment.
9. Make the first commit on a feature branch and open a PR for review.

### Decisions requiring approval

1. ✅ **Approved 2026-10-19:** Next.js + Supabase + Vercel + Stripe.
2. ✅ **Approved 2026-10-19:** Business country is Germany. Pending: the main countries sellers will be in.
3. ✅ **Approved 2026-10-19:** Both physical and digital goods; guest checkout allowed. (Digital delivery uses signed, expiring download links.)
4. Charge model and Connect account type. Proposal: separate charges & transfers with Express accounts, pending verification.
5. ✅ **Approved 2026-10-19:** Paid streaming. Pending: Mux vs. Cloudflare Stream (compare pricing in Phase 04).
6. ✅ **Approved 2026-10-19:** Resend (with React Email templates).
7. ✅ **Approved 2026-10-19:** English only at launch; keep UI strings centralised so i18n can be added later.
8. ✅ **Approved 2026-10-19:** Brand name is DopeBooking. Pending: domain.
9. ✅ **Approved 2026-10-19:** Visual direction in §8 (palette and type), preliminary; contrast verified in Phase 02.

---

## Phase 02 status (2026-10-20)

Branch `phase-02-foundation`. Built:

- **Stack:** Next.js 16.4.2 (App Router, Turbopack, Cache Components, Partial Prefetching), React 19.3, TypeScript strict, Tailwind CSS 4, npm, Node.js 24 LTS (`.nvmrc`).
- **Tooling:** ESLint, Prettier (with Tailwind class sorting), Vitest unit tests, Playwright end-to-end tests (desktop and mobile), GitHub Actions CI (`.github/workflows/ci.yml`).
- **Config:** `src/lib/env.ts` validates env vars lazily with Zod and reports names only, never values. `.env.example` lists names only.
- **Design system:** tokens in `src/styles/tokens.css` (contrast-checked), next/font (Instrument Serif, Inter Tight, JetBrains Mono), `Button`/`ButtonLink`, `Field`, `Container`, `Meta`. Layout shell with header, mobile menu, footer, skip link, home page and placeholder section pages.
- **Auth:** Supabase SSR clients, `src/proxy.ts` session refresh plus optimistic guards for `/dashboard` and `/admin`, a Data Access Layer (`src/lib/auth/dal.ts`) re-checking user and role on the server, sign in / sign up / forgot / reset pages with Server Actions, `/auth/confirm` email-link handler, open-redirect protection on `?next=`.
- **Database:** `supabase/migrations/20261020000000_profiles_and_roles.sql` (profiles, user_roles, `has_role`/`is_staff`, signup trigger, RLS, column-level grants) and pgTAP tests in `supabase/tests/database/`.
- **Security headers:** nosniff, frame DENY, referrer policy, permissions policy, HSTS, no `X-Powered-By`.

Verified locally: lint, typecheck, format check, 20 unit tests, production build, and 11 Playwright tests (desktop and mobile, repeated 3×) all pass.

**Not verified yet:**

- The migration and RLS tests have **not been run**. They need a Supabase project, or Docker for a local stack.
- Real sign-up and sign-in have **not been tested**. They need the Supabase project and its email templates (see README).
- CI has not run on GitHub yet.
- No Vercel deployment yet.

**Known issues:**

- `npm audit` reports a high-severity `braces` advisory, reached only through the dev-only ESLint config. The suggested fix downgrades `eslint-config-next` to v14, so it is deferred until an upstream fix.
- `napi-postinstall` is pinned to 0.3.4 (`overrides`). 0.3.5 was published minutes before install and was not downloadable. Review before unpinning.
- A nonce-based Content-Security-Policy is deferred to the hardening phase.

---

## Phase 03 status (2026-10-20)

Branch `phase-03-artists`. Built:

- **Database** (`supabase/migrations/20261021000000_artists.sql`, applied to the Supabase project):
  - `artists`, `artist_members`, `artist_private`, `artist_links`, `media_assets`
  - Genre list enforced in the database
  - Auto `published_at`
  - RLS: the public sees published only; private info is visible to staff and the artist's own team only; staff write
  - Storage buckets `public-media` (images, 8 MB, no SVG) and `private-docs` (PDF)
- **Admin** (`/admin/artists`): list, create draft, edit details, status and featured, photo upload with alt text and credit, choose portrait, delete photo, links editor, private booking info.
  - Photos upload straight from the browser to Storage, then the server checks the file and records it.
- **Public:**
  - `/artists` directory with genre filter
  - `/artists/[slug]` profile: portrait, bio, links, gallery
  - SEO: metadata, Open Graph and MusicGroup JSON-LD
  - `sitemap.xml` and `robots.txt`
  - Public reads are cached with `use cache` and refreshed instantly after admin edits (`updateTag("artists")`).
- **CI** now builds against the real Supabase project with its public URL and publishable key, because public pages are prerendered from the database.

Verified on a clean copy:

- Passing: lint, typecheck, format check, 34 unit tests, production build, 15 Playwright tests.
- Database checks over the API: tables exist; the public sees published content only; private tables are blocked.

**Not verified yet:**

- The admin flows (create, upload, publish) need a staff login. They are on the review checklist.
- pgTAP tests have not been run (needs Docker).

**Deferred:**

- Artist self-service dashboard (`/dashboard/artist/*`)
- Rider PDF uploads
- Adding members from the admin UI

---

## Phase 04 status (2026-10-20)

Branch `phase-04-events-media` (stacked on `phase-03-artists`). Built:

- **Database** (`supabase/migrations/20261022000000_events_galleries_videos.sql`, applied):
  - `events`, `event_artists` (lineup), `galleries`, `videos`
  - `media_assets` can now belong to an artist, event, gallery or video (exactly one)
  - RLS: the public sees published items only; lineup rows need both the event and the artist published; staff write
- **Video (provider-agnostic):** admins paste a Mux, Cloudflare Stream, YouTube or Vimeo link. `src/lib/video.ts` accepts only known hosts and safe ids.
  - Players use privacy modes (youtube-nocookie, Vimeo `dnt`) behind a click-to-play poster, so nothing third-party loads until play.
  - **Decision still open:** Mux vs Cloudflare Stream for self-hosted streaming. Either works with no code change; direct uploads to the chosen provider come later.
- **Time zones:** events are entered and shown in their own IANA zone and stored in UTC (`src/lib/datetime.ts`, DST-tested).
- **Admin:**
  - `/admin/events`: details, lineup editor with running order and set times, cover image
  - `/admin/galleries`: bulk photo upload with a shared description, choose cover
  - `/admin/videos`: link, event/artist, poster, live preview
- **Public:**
  - `/events` (upcoming and past), `/events/[slug]` with lineup, tickets, related photos and videos, MusicEvent JSON-LD
  - `/gallery`, `/gallery/[slug]` with a full-screen keyboard photo viewer
  - `/videos`, `/videos/[slug]`
  - Artist profiles now list upcoming shows and videos
  - Sitemap covers all content
- **Shared building blocks:** `modules/media` (uploader, grid, server checks), `lib/validation`, `components/admin/admin-ui`.

Verified on a clean copy against the real database:

- Passing: lint, typecheck, format check, 78 unit tests, production build, 23 Playwright tests.
- Database checks over the API: the new tables exist and the public can read only published rows.

**Not verified yet:**

- Admin create/upload flows (need a staff login; on the review checklist)
- pgTAP tests (need Docker)

---

## Phase 05 status (2026-10-20)

Branch `phase-05-bookings` (stacked on `phase-04-events-media`). Built:

- **Database** (`supabase/migrations/20261023000000_bookings.sql`, applied):
  - `booking_requests` with a short reference like `BK-1A2B3C4D`; private phone, plus an email copied from the account by a trigger
  - `booking_status_history` (append-only), `booking_messages` (with staff-only internal notes), `notifications`, `email_outbox`
  - **The workflow lives in the database.** `transition_booking()` checks every step (staff: submitted → under review → quoted ⇄ negotiating → confirmed → completed, or declined, expired or cancelled; requesters may only cancel open requests). It also writes history and queues the notification and email. `add_booking_message()` does the same for messages.
  - Clients can't update status, quotes or messages directly.
  - Rate limits: 5 requests and 30 messages per user per hour.
  - RLS: requesters see their own requests only; staff see everything; internal notes are staff-only; `email_outbox` is service-role only.
- **Request form** at `/book/[slug]` (sign-in required; sign-up returns to the form).
- **Requester dashboard:** `/dashboard/bookings` list and detail with quote, timeline, messages and cancel. `/dashboard/notifications` with mark-all-read.
- **Admin:** `/admin/bookings` inbox (open, confirmed, completed, all) and detail with private contact info, the artist's private fee range, assign to me, a status control with a quote form, and conversation with internal notes.
- **Email:** escaped HTML and text templates (`src/lib/email`), sent through Resend from the outbox.
  - Sends run right after the triggering action (`after()`), with a daily Vercel Cron backup at `/api/cron/email`, protected by `CRON_SECRET`.
  - Sends are idempotent per outbox row and retried with backoff.
  - **Sending is off until** `SUPABASE_SECRET_KEY`, `RESEND_API_KEY` and `EMAIL_FROM` are set. Until then emails wait in the queue and in-app notifications work.

Verified on a clean copy against the real database:

- Passing: lint, typecheck, format check, 90 unit tests (including a check that the UI's step list mirrors the SQL), production build, 27 Playwright tests.
- Database checks over the API: all booking tables and functions refuse anonymous access.

**Not verified yet:**

- The end-to-end booking flow with real accounts (on the review checklist)
- Actual email delivery (needs Resend)
- pgTAP tests (need Docker)

---

## Phase 06 status (2026-10-20)

Branch `phase-06-services` (stacked on `phase-05-bookings`). Built:

- **Database** (`supabase/migrations/20261024000000_service_requests.sql`, applied):
  - One `service_requests` table for promotion, catering, photography, videography and aftermovies. Type-specific answers sit in `details` (JSON object, size-capped).
  - History, messages with internal notes, and a `service_providers` directory (staff-only).
  - Workflow in `transition_service_request()`: like bookings, plus the requester can **accept a quote** (quoted → accepted), and staff then confirm.
  - Same rate limits, account-copied email, notifications and email queue as bookings.
- **Per-service questions:** declared once in `src/modules/services/schemas.ts` (`DETAIL_FIELDS`) and used to render the form, validate the answers and display them to staff.
- **Public:** `/services` overview and `/services/promotion | catering | production` with request forms. Production lets the requester choose photo, video or aftermovie, and only that service's questions are submitted.
- **Requester:** `/dashboard/requests` list and detail with quote, **Accept quote**, cancel, timeline and messages.
- **Admin:** `/admin/services` inbox and detail (status control with quote, assign staff, assign a provider, conversation with internal notes). `/admin/providers` lets staff add and edit caterers and photo/video teams.
- **Refactor:** timeline, status badge, status control and message form now live in `src/modules/workflow` and are shared by bookings and services.
- **Route change from the Phase 01 plan:** request forms live on the `/services/*` pages instead of separate `/request/*` routes.

Verified on a clean copy against the real database:

- Passing: lint, typecheck, format check, 96 unit tests (including the SQL workflow mirror), production build, 33 Playwright tests.
- Database checks over the API: all new tables and functions refuse anonymous access.

**Deferred:**

- Provider portal (providers sign in to see and answer their assigned jobs)
- Promotion campaign tracking (deliverables and results)

**Not verified yet:**

- The end-to-end flows with real accounts (on the review checklist)
- pgTAP tests (need Docker)

---

## Phase 07 status (2026-10-20)

Branch `phase-07-marketplace` (stacked on `phase-06-services`). Built:

- **Database** (`supabase/migrations/20261025000000_marketplace.sql`, applied):
  - `sellers` (public storefront data) and `seller_private` (application note, commission, review trail)
  - `products` (globally unique slugs; physical or digital) and `product_variants` (price in cents, stock where null means unlimited)
  - Product images and seller logos in `media_assets`
  - `review_seller()` (staff only) approves, rejects or suspends a seller, grants or removes the `seller` role, and notifies them. A trigger stops sellers changing their own status, owner or URL.
  - RLS: the public sees only published products of approved sellers; only approved sellers can create or edit products; owners manage their own options and images.
  - Storage lets sellers write only to `products/<their product>/` and `sellers/<their shop>/`.
- **Seller flow:** `/sell` landing and application → `/admin/sellers` review (with commission %) → `/dashboard/seller` shop profile and logo, products, product editor (details, options and prices, photos, delete drafts).
- **Public:**
  - `/shop` with a physical/digital filter, `/shop/[slug]` product page with option picker and Product JSON-LD, `/shop/sellers/[slug]` storefront
  - Header cart link with item count
  - `/cart`: the cart is kept in the browser; the server re-prices every line and removes unknown or hidden items, stock limits apply
  - **Checkout is not live yet**
- **Currency:** EUR only for now (`SHOP_CURRENCY`). The cart already groups subtotals by currency in case that changes.

Verified on a clean copy against the real database:

- Passing: lint, typecheck, format check, 113 unit tests, production build, 39 Playwright tests (including a forged cart item being discarded).
- Database checks over the API: public tables readable, private seller data blocked, review restricted to staff.

**Not verified yet:**

- The full seller journey with real accounts (on the review checklist)
- pgTAP tests (need Docker)

**Next (Phase 08):**

- Stripe Checkout, Stripe Connect onboarding, orders, commissions and digital delivery, all in test mode

---

## Phase 08 status (2026-10-20)

Branch `phase-08-payments` (stacked on `phase-07-marketplace`). Built; **live Stripe testing is postponed until the Stripe account exists** (owner's decision).

- **Payment model** (checked against Stripe's docs on 2026-10-20):
  - **Separate charges and transfers.** The platform charges the buyer once with Stripe Checkout (cards incl. Apple Pay and Google Pay), then transfers each seller their share using `source_transaction`. Supported for a Germany platform; cross-border transfers are possible within the US, CA, UK, EEA and CH.
  - **Seller accounts:** Stripe Accounts v2 with the Recipient configuration and the Express Dashboard. The platform carries fees and losses, and Stripe collects identity details (KYC).
  - SDK `stripe@23.0.0`, API version `2026-09-30.endive`.
- **Money math** (`src/modules/orders/split.ts`, unit-tested):
  - Commission applies to items only (default **15%**, per-seller override); flat shipping per seller per order.
  - Seller share = items − commission + shipping.
  - Refunds take sellers' shares back proportionally, and in full on a full refund.
- **Database** (`supabase/migrations/20261026000000_orders_payments.sql`, applied):
  - `orders`, `seller_orders`, `order_items` (price snapshots), `seller_stripe`, `stripe_events` (idempotency), `product_files`, private `digital-goods` bucket, `sellers.shipping_flat_amount`
  - `apply_order_stock()` (detects overselling) and `mark_seller_order_shipped()`
  - Orders are written only by the server with the service role. Buyers, sellers and staff read through RLS.
- **Flows:**
  - **Checkout:** the cart is re-priced and checked against the database (stock, approved seller, active payouts) → pending order → Stripe Checkout (30-min expiry, idempotent).
  - **Webhook** `/api/webhooks/stripe`: signature-verified and idempotent. On payment it marks the order paid, lowers stock, transfers to sellers, and notifies buyer and sellers. It also handles expiry and refunds.
  - **Guest checkout:** a private order link (only a sha256 of the token is stored).
  - **Buyers:** `/dashboard/orders` and `/orders/[id]?token=`, with 15-minute signed download links for digital items.
  - **Sellers:** payout onboarding (`/dashboard/seller` → Stripe), Stripe dashboard link, shipping fee, `/dashboard/seller/orders` with "Mark as shipped" and tracking.
  - **Admin:** `/admin/orders` (paid, needs attention), finance breakdown, full or partial refunds with transfer reversals, retry failed transfers.
- **Safety while not configured:**
  - Without `STRIPE_SECRET_KEY` the cart shows "Checkout opens soon", the webhook returns 503, and order pages show "not found".
  - Without `SUPABASE_SECRET_KEY`, order lookups are refused.

Verified on a clean copy:

- Passing: lint, typecheck, format check, 121 unit tests (money math, templates), production build, 43 Playwright tests.
- Order tables are locked to the public. The Supabase secret key was verified on the owner's machine.

**Not verified yet:**

- Any real Stripe call: Checkout, transfers, Accounts v2 onboarding, refunds, webhook events. They need the Stripe test account (see the review checklist).
- pgTAP tests (need Docker)

**Still open / legal:**

- VAT/OSS for goods and digital products (consider Stripe Tax and an accountant)
- Seller terms, refund policy
- Live keys only after legal review

---

## Phase 09 status (2026-10-20)

Branch `phase-09-launch` (stacked on `phase-08-payments`; contains Phases 03–09). Built:

- **Security:**
  - Content-Security-Policy without nonces, which keeps static shells. It blocks plugins, framing, foreign forms and unknown hosts, and allows only Supabase, the four video players and Stripe redirects. Checked in the browser with no violations.
  - Audit: no committed secrets; every secret-key file is server-only; JSON-LD is escaped.
  - All 18 tables and storage refuse anonymous writes (probed live).
  - `npm audit --omit=dev`: 0 vulnerabilities. The remaining `braces` advisory is in dev-only lint tooling.
- **Resilience:** friendly `error.tsx` and `global-error.tsx` (Next 16 `retry` API); `/api/health` reports app and database status for uptime monitors.
- **Legal (drafts):**
  - Imprint (Impressum), privacy policy, terms, shop terms, seller terms, cookies; linked in the footer and sitemap
  - Written to match the real data flows: Supabase in Frankfurt, Vercel, Stripe, Resend, click-to-load videos, essential storage only so no consent banner is needed
  - Placeholders and lawyer notes in `[BRACKETS]`; a visible "Draft" note stays while `LEGAL_DRAFT = true`
- **Home:** featured artists, upcoming events, latest videos and shop products appear automatically when published.
- **Branding:** default share image (`opengraph-image`) and app icon (replaces the Next.js favicon).
- **Accessibility:** axe WCAG 2.1 AA checks on 13 key pages (desktop and mobile) are now part of the e2e suite.
- **Launch guide:** `docs/LAUNCH.md` covers Vercel, environment variables, domain, Supabase production settings, Resend SMTP, Stripe live switch and webhook, and the final checks.

Verified on a clean copy against the real database:

- Passing: lint, typecheck, format check, 121 unit tests, production build (77 routes), 69 Playwright tests including accessibility.

**Open, needs the owner:**

- Stripe, Resend and Vercel accounts and keys
- Legal review and company details
- Real content
- Merging `phase-09-launch` into `main`

## Phase 10 status: CMS and cinematic redesign (2026-10-22)

**Content model.** Public pages are lists of typed sections (`src/modules/cms/schema.ts`): hero, artists, events, gallery, videos, products, services, editorial, packages, stats, steps, call to action, portfolio, FAQ, contact, plus built-in blocks (directories and forms) that pages must keep. Each type has a strict Zod schema; links accept only site paths, anchors, https, mailto and tel; images are media ids resolved at render time. No HTML is stored or rendered.

**Storage.** `site_pages` and `site_settings` hold a `draft` and a `published` JSON document each. Editors save drafts; only `publish_site_page()` / `publish_site_settings()` copy a draft live, and a trigger blocks direct writes to `published`. Visitors read through `get_published_page()` / `get_published_settings()`, never the tables. Pages without a row fall back to the defaults in `src/modules/cms/pages.ts`, so the site never renders empty.

**Permissions.** `role_permissions` maps roles to permissions (`content.manage`, `pages.edit`, `pages.publish`, `settings.manage`, `demo.manage`, `users.manage`, `audit.view`). `has_permission()` is used in RLS policies and `requirePermission()` in every admin page and server action. Admin (super admin) has all; staff can edit content and drafts but not publish, manage users or see the audit log. Sellers, artists and providers keep row-level access to their own records only.

**Audit log.** Triggers on content, settings, roles and permissions write who changed which columns (no values) to `audit_log`.

**Media library.** `media_assets.library = 'site'` rows are reusable images with a focal point (`focal_x`, `focal_y`) that becomes `object-position` everywhere the image is cropped.

**Demo content.** `is_demo` on artists, events, galleries, videos, sellers, products, categories and media. `scripts/demo/seed.mjs` creates it with generated artwork (`scripts/demo/art.mjs`); `delete_demo_content()` removes it (records with bookings or orders are archived instead). A site setting shows a "Demo" label on demo records.

**Verified.** Migration applied to Supabase; RLS and publish rules tested against all migrations in an in-memory Postgres (PGlite): 18 checks (anonymous, plain user, staff, admin, seller). Unit tests cover every default page, every new section type and link safety. Browser and accessibility tests pass on a production build.

**Not verified yet.** The signed-in admin screens (page builder, media library, settings, users) were type-checked and built but not clicked through with a real admin session.

## Phase 11 status: music marketplace (2026-11-03)

**Catalogue.** Artists on the roster sell tracks, EPs, albums and bundles from `/dashboard/music`. Releases (`music_releases`) hold metadata, price and status; tracks (`music_tracks`) hold a public preview path; full-quality files (`music_track_files`) live in the private `music-masters` bucket; bundles list other releases by the same artist (`music_bundle_items`). Covers use `media_assets` like every other image. Genres and styles (`music_genres`) are admin-managed. The `formats` column on releases is kept in sync by trigger so visitors see formats without reading the private file table.

**Workflow.** `draft → in_review → published` (or `rejected` with a note, or `archived`). Artists can't touch review fields, can't edit during review and can only change price, availability and texts while live (`guard_music_release`). `submit_music_release()` checks artwork, price, genre, files and previews and records the rights confirmation; `review_music_release()` needs `music.manage` and notifies the artist's team.

**Previews.** The artist's browser decodes the master and renders a 60-second mono clip (`src/modules/music/preview-audio.ts`), uploaded to the public `music-previews` bucket. Masters are never public. One audio element (`PlayerProvider`, `PlayerBar` in the root layout) plays previews across pages.

**Buying.** Music shares the shop's cart (a second local list of release ids), orders and Stripe Checkout. `createCheckout` re-prices music from the database and writes music lines with `seller_order_id = null` and a snapshot of the commission (artist override in `artist_private.music_commission_bps`, else `platform_settings.music.commission_bps`). Buyers can't pay twice for a release they own.

**Earnings.** Only the Stripe webhook (`fulfilPaidSession`) calls `credit_music_sales()`, which grants downloads (`music_entitlements`) and writes one `sale` entry per line to the append-only `artist_ledger` (a unique index makes repeated webhooks harmless). Credits become available after `hold_days`. Refunds (`syncChargeRefund`, `refundOrder`) call `sync_music_refunds()`, which reverses the artist share proportionally once and revokes downloads on a full refund. `artist_balance()` derives pending, available, in-payout and paid-out figures from the ledger.

**Payouts.** No new payment provider: artists add bank details and request a withdrawal (`request_withdrawal()` reserves the money with a negative entry); `finance.manage` approves, sends the bank transfer and marks it paid with a reference (`decide_withdrawal()`), or rejects it (the money returns). Manual adjustments go through `add_ledger_adjustment()`. Stripe Connect transfers to artists can replace the manual transfer later.

**Downloads.** `/api/music/download` checks the purchase (account or guest order token), the file's release (or bundle), a daily limit, logs `music_downloads`, then redirects to a 5-minute signed link.

**Permissions.** New: `music.manage` (admin, staff) for review, featuring, genres and artist teams; `finance.manage` (admin) for commission, payouts and adjustments. Artists see only their own releases, masters, ledger, payout details and withdrawals (RLS on every table and storage path).

**Verified.** Migrations applied to Supabase. Database rules run in PGlite against all migrations: 41 + 24 scenario checks, and `supabase/tests/database/music.test.sql` (26 pgTAP assertions, run through a pgTAP stand-in). Unit tests cover the forms, IBAN check, file handling and checkout pricing. Production build, browser and accessibility tests pass; store cards, record animation, tracklist and player were checked in the browser with local sample data.

**Not verified yet.** No Stripe keys yet, so a real purchase, webhook credit and refund have not run end to end in the app (the database side of each was tested). The signed-in screens (My music, uploads, review, finance) were type-checked and built but not clicked through with real accounts.

## Phase 12 status: Peppino Gallery (2026-11-21)

**What it is.** A section for the collaborative art galleries DopeBooking curates at festivals: `/art-gallery` (landing), `/art-gallery/exhibitions` (now on view, upcoming, archive by year), `/art-gallery/exhibitions/[slug]`, `/art-gallery/artists` (discipline filter), `/art-gallery/artists/[slug]`, `/art-gallery/works/[slug]` and `/art-gallery/collaborate`. "Peppino Gallery" sits in the main menu (with a dropdown) and the footer.

**Data model** (`supabase/migrations/20261121000100_art_gallery.sql`, additive only):

- `art_artists`: one profile per visual artist or collective (`kind`), with disciplines from a fixed list, statement, biography, techniques, links (`art_artist_links`) and an optional link to the same person on the music roster (`music_artist_id`), so nobody is entered twice.
- `art_collective_members`: collectives list individual profiles (a trigger forbids nesting and changing the type while linked).
- `art_festivals`: groups exhibitions (several editions of one festival). Public only once a published exhibition names it.
- `art_exhibitions`: festival, optional DopeBooking event, place, calendar dates (empty = to be announced), summary, overview, concept, accent colour (decorative only), cover and phone cover. Now on view / upcoming / archive is derived from the dates, never stored.
- `art_exhibition_artists`: who took part, with up to four roles for that show (curator, featured, installation, live painter, exhibiting, collaborator, guest, technical) and a note.
- `art_artworks` + `art_artwork_credits` (one or more creators, with credit lines) + `art_exhibition_artworks` (a work can travel; each show has its own order).
- `art_exhibition_partners`: partners, sponsors, supporters, media partners, optional logos.
- Images stay in `media_assets` (new owners `art_artist_id`, `art_exhibition_id`, `art_artwork_id`; `art_collection` sorts exhibition photography into installations, close-ups, atmosphere and behind the scenes). Videos stay in `videos` (new `art_artist_id`, `art_exhibition_id`).
- RLS: visitors read published rows only (line-ups and credits only when both sides are published); `content.manage` edits. Visitors read columns one by one, never `created_by`. Audit triggers on the main tables; `delete_demo_content()` covers the Peppino Gallery.

**Collaboration inquiries** reuse the service request workflow: `service_type = 'art_gallery'` (`20261121000000_art_gallery_enum.sql`), so they get the reference number, quotes, conversation, notifications, emails and rate limit, and staff answer them in Admin → Service requests (also listed under Peppino Gallery → Inquiries). "Invite to your festival" on a profile pre-fills the artist. Sign-in is required, as for every other request form.

**Design.** The Peppino Gallery keeps the Kaleidoscope tokens and adds its own vocabulary: arch-shaped portraits (a gallery niche), museum wall labels with titles in Instrument Serif italic (loaded only where used), artworks shown uncropped at their own shape, a salon-wall hero of featured works that drifts with the pointer, a "Made together" collaboration map drawn as string art (threads between artists who shared shows or works, with a list view), curated photo sets instead of one long grid, and a full-screen viewer with zoom, swipe, keys and the wall label. Scroll reveals use CSS scroll timelines (no JS); everything stops for reduced motion.

**Admin** (`/admin/art`): overview with counts and latest inquiries; artists (profile, images, links, members, videos, where used); exhibitions (details, line-up with roles, collection order, cover/phone cover, photo sets, partners and logos, videos); artworks (wall label, credits, images, exhibitions); festivals; featured order; inquiries. One-click publish / unpublish / archive. Every upload field shows the Peppino Gallery image specs (seven placements in `image-specs.ts`, group "Peppino Gallery"): size, ratio, formats, 8 MB limit, desktop/tablet/mobile crops and a preview of the chosen photo. Landing-page texts, hero, section order and SEO are edited in Pages (a new "Peppino Gallery" section type shows live exhibitions, artists, works, highlights, the collaboration map or festivals).

**Demo content.** `scripts/demo/art-gallery.mjs` (run by `seed.mjs`) adds nine fictional artists, four exhibitions at three fictional festivals and twelve generated artworks, all flagged demo and described as fictional. It skips itself until the migration is applied.

**Verified.** Migrations applied in order to an in-memory Postgres (PGlite) with Supabase stubs: 19 scenario checks (published-only reads, no `created_by` for visitors, plain users can't write, list and date checks, collective rules, single media owner, inquiries as service requests with label and staff notification, video links, cascades, audit, demo removal). `supabase/tests/database/art_gallery.test.sql` holds the pgTAP version. Unit tests cover the vocabulary mirroring the SQL, timing, formatting, form schemas and collaboration derivation. All public pages were checked in the browser on desktop (1440 px) and mobile (375 px) with demo data, including the viewer, filters and map; image-spec sizes were measured in the browser.

**Not verified yet.** The migrations are not applied to the Supabase project (no database credentials here); until they are, public pages show empty states and the admin shows a notice. The signed-in admin screens and a real inquiry submission were not clicked through with an admin account (the forms were rendered and checked with sample rows).

## Phase 13 status: Super Admin CMS upgrade (2026-11-22)

**Audit.** Most content already had admin screens (pages, settings, image library, artists, events, galleries, videos by link, Peppino Gallery, music review/finance, bookings, requests, sellers, orders, users, audit log). Missing: news/blog; non-image media (video, audio, documents) and library search, filters, replace and usage-safe delete; uploaded videos, video order and delete; admin creation and editing of products and music releases; deleting events and galleries; editable legal pages (hard-coded with placeholders); announcement banner and logo; an editable permission matrix; artist availability and press kits; a grouped admin navigation and dashboard.

**Database** (`20261122000000_cms_upgrade_enums.sql`, `20261122000100_cms_upgrade.sql`, additive only):

- `media_type` gains `video`, `audio`, `document` (library only, enforced by a check); `media_assets` gains `mime_type`, `size_bytes`, `original_name`, `duration_seconds`, `updated_at`. New public bucket `site-files` (50 MB; MP4/WebM/MOV, MP3/M4A/AAC/WAV/OGG/FLAC, PDF; no SVG or HTML), writable under `library/` by `pages.edit` or `content.manage`.
- `video_provider` gains `file`; `videos.file_asset_id` (restrict: a playing file can't be deleted) and `sort_order`.
- Staff (`content.manage`) may create and delete products and manage variants, download files and the `digital-goods/products/` folder. Ordered products stay protected by `order_items` (restrict).
- `posts`: news with draft/published/archived, scheduling (`published_at` in the future), category, tags, cover from the library, related artist/event, SEO. Visitors read published, past posts only; `created_by` stays hidden.
- `artist_availability` (date windows with status, location, note, public flag) and `artists.press_kit_asset_id` (library PDF, restrict).
- `guard_role_permissions`: the admin role can never lose `users.manage`.
- Audit triggers on the new tables.

The app works before the migration is applied: new columns and tables are detected (`src/lib/supabase/schema-errors.ts`), public pages fall back to the old shape, and admin screens explain what the update unlocks. Legal pages, settings, the permission matrix, music uploads by staff and event/gallery deletion need no migration.

**Media library.** `src/modules/media/library-*.ts`: browser uploads go straight to Storage with progress (XHR, so storage policies apply), then a server action checks the path, type and size and records the file. Usage is derived from page drafts and live pages, settings, legal pages, news, videos and press kits; deletion is refused while anything uses a file, and only page editors (who can see page usage) may delete. Replacing keeps the id, so every reference shows the new file.

**News.** `src/modules/posts`: bodies are plain text with light markup (`## heading`, lists, quotes, bold/italic/code, safe links, `[[photo|video|audio|file:<id>]]` embeds, a lone YouTube/Vimeo link becomes a player). Nothing is rendered as HTML; links are limited to site paths, anchors, https and mailto. `/news` is a CMS page with a built-in post list; a "Latest news" section can go on any page. New image spec `news-cover` (1920 × 1080, cards crop to 3:2).

**Legal pages.** `src/modules/legal`: stored in `site_pages` as `legal-<doc>` with the same draft/publish functions; the original pages render until a version is published. Starting text was converted from the original pages.

**Verified.** All migrations applied in order to PGlite with Supabase stubs: 35 scenario checks and `supabase/tests/database/cms_upgrade.test.sql` (20 pgTAP assertions through a stand-in); the existing database test files give the same results before and after the migration. 250 unit tests, type check, lint and production build pass; the build and a browser pass ran against the live project without the migration (fallbacks work). Public pages checked in the browser.

**Not verified yet.** The migration is not applied to the Supabase project (no database credentials here), and the signed-in admin screens (uploads, news, products, music upload, legal and permission edits) have not been clicked through with an admin account.
