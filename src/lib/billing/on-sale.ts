// Whether this deployment sells Plus. Deliberately free of "server-only" and of
// Stripe itself, so the public pages (and the landing-site generator, which
// bundles them) can ask without pulling in the payment client.
//
// STRIPE_SECRET_KEY is the switch: setting it is the deployment saying it
// charges for Plus, and /api/ai enforces it from then on.

export function plusOnSale(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

// Whether a student can actually subscribe on this deployment: billing is on
// (STRIPE_SECRET_KEY), checkout and the webhook have their Stripe settings, and
// accounts exist to sign in to, attach the subscription to and record it
// against. The public pricing page and the Settings card may only say Plus is
// for sale when this is true; /api/ai keeps enforcing on STRIPE_SECRET_KEY
// alone (billingEnabled) so a half-configured deployment never gives cloud AI
// away.
export function plusPurchasable(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY &&
      process.env.STRIPE_WEBHOOK_SECRET &&
      process.env.STRIPE_PRICE_PLUS_MONTHLY &&
      process.env.STRIPE_PRICE_PLUS_YEARLY &&
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

// Whether accounts exist on this deployment. Without them the app is a single
// local profile (Settings → Account says so) and nothing syncs, so the public
// pricing page may not list sync as included.
export function accountsConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
