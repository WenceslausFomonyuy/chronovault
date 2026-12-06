# Chronos & Co. — Luxury Pre-Owned Watch Storefront

Original, editorial storefront for pre-owned timepieces. Guest checkout with real Stripe payments and a "contact to proceed" email capture on the payment step.

## Scope

**Pages / routes**
- `/` — Home: hero, featured watches grid, brand story strip, footer
- `/collection` — Full grid with basic filters (maker, price range)
- `/watch/$id` — Product detail: gallery, specs, add-to-cart
- `/cart` — Cart summary + line items + proceed to checkout
- `/checkout` — 4-step flow (Contact → Delivery → Payment → Review)
- `/checkout/success` — Order confirmation
- `/api/public/stripe-webhook` — Stripe webhook (signature verified)

**Checkout steps**
1. **Contact** — email, phone (validated)
2. **Delivery** — insured shipping address
3. **Payment** — Stripe card element (real payment via PaymentIntent) **plus** an "Confirmation Email" field with the note: *"Contact us to proceed with payment."* This mirrors the selected design — high-value inventory pattern where the concierge follows up after the deposit/hold.
4. **Review** — order summary, T&Cs checkbox, submit

## Design (from selected "Editorial monograph" direction)

- Palette: `#f9f8f6` background, `#1a1a1a` foreground, `#8c7355` accent, `#e5e3de` border, `#717171` muted. All added to `src/styles.css` as `oklch` tokens.
- Type: Playfair Display (display, italic where indicated), Inter (body), JetBrains Mono (eyebrows/labels). Loaded via `<link>` in `__root.tsx`.
- Motion: subtle `fade-up` on scroll, `slide-in` on checkout drawer/panels (defined as `@utility` / keyframes in `styles.css`).
- Composition faithfully ports the prototype: sticky minimal nav, hero split 7/5, product detail split 50/50 with thumbnail grid, footer centered on stone-50, checkout with 4-segment progress bar.

## Backend (Lovable Cloud + Stripe)

Enable Lovable Cloud and Stripe (built-in seamless payments).

**Tables (public schema, RLS + GRANTS):**
- `watches` — id, maker, model, reference, year, material, price_cents, description, images (text[]), sold (bool). Public `SELECT` for `anon` + `authenticated`. Seeded with ~9 fictional pieces via migration.
- `orders` — id, stripe_payment_intent_id, status, contact_email, contact_phone, shipping_address (jsonb), line_items (jsonb), subtotal_cents, total_cents, created_at. **No public read.** Insert via server function only; service_role for webhook updates.

**Server functions (`src/lib/*.functions.ts`):**
- `listWatches`, `getWatch(id)` — public read via server publishable client
- `createCheckoutIntent({ items, contact, shipping, confirmationEmail })` — Zod-validated; creates Stripe PaymentIntent; inserts pending order; returns client_secret. No auth (guest), but validates prices server-side against DB (never trust client price).
- `getOrderBySession(paymentIntentId)` — for the success page

**Server route:**
- `/api/public/stripe-webhook` — verifies `stripe-signature` HMAC, updates order status on `payment_intent.succeeded` / `.failed` using `supabaseAdmin`.

## Security

- **Server-side price recomputation** — cart totals recalculated from DB in `createCheckoutIntent`; client values ignored.
- **Zod validation** on every input (email, phone, address, quantities, ids).
- **Rate-limit consideration** noted but not implemented (Lovable has no standard primitive; called out only).
- **Stripe webhook signature verification** with timing-safe compare.
- **RLS**: `watches` public read only; `orders` no public read, writes via service role in server code only.
- **Grants** included in every migration.
- **No PII** returned from public endpoints; success page confirms by PaymentIntent id only.
- **Secrets** stored via Lovable Cloud: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`. Publishable key inlined.
- **SSR-safe cart** — Zustand cart persisted to localStorage read inside `useEffect`/`useHydrated` (no hydration mismatch).
- **Head metadata** — real title/description on each route; og tags on __root plus per-route where meaningful.

## Assets

Generate 6 watch photos + 1 hero macro shot via `imagegen` (fast tier, jpg), saved under `src/assets/`.

## Order of build

1. Enable Lovable Cloud + Stripe payments; add secrets.
2. Migration: `watches`, `orders`, grants, RLS, seed data.
3. Design tokens + fonts in `styles.css` and `__root.tsx` head.
4. Generate images.
5. Routes: `/`, `/collection`, `/watch/$id`, `/cart`, cart store.
6. Checkout stepper, server functions, Stripe Elements integration.
7. Webhook route + success page.
8. Verify with Playwright: home → add to cart → checkout → Stripe test card → success.

## Out of scope

- User accounts / order history (guest only, per your answer).
- Real inventory management, admin panel, returns flow.
- Any copy, imagery, or design copied from Watchfinder — this is an original build inspired by the luxury pre-owned watch category.
