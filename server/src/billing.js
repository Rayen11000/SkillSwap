// Payments. Uses Stripe in test mode when STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are set in server/.env;
// otherwise a "Demo upgrade" without payment takes its place.
import Stripe from "stripe";
import User from "./models/User.js";
import StripeEvent from "./models/StripeEvent.js";
import { HttpError } from "./errors.js";
import { PREMIUM_PRICE } from "./plans.js";

const secretKey = process.env.STRIPE_SECRET_KEY || "";
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";
const isTestKey = /^(sk|rk)_test_/.test(secretKey);
const stripe = isTestKey && webhookSecret ? new Stripe(secretKey) : null;

if (secretKey && !isTestKey) console.warn("  STRIPE_SECRET_KEY isn't a test key (sk_test_...), so Stripe is off. Only test mode is supported.");
else if (secretKey && !webhookSecret) console.warn("  STRIPE_WEBHOOK_SECRET is missing, so Stripe is off: payments couldn't be confirmed.");

// "stripe" | "demo" | "none". A public site must ask for the demo upgrade explicitly, or everyone gets Premium for free.
export function getBillingMode() {
  if (stripe) return "stripe";
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_UPGRADE === "true" ? "demo" : "none";
}

function requireStripe() {
  if (!stripe) throw new HttpError(503, "Payments aren't available right now.");
  return stripe;
}

// Runs a Stripe call; the details of a failure go to the server log, not to the user.
async function callStripe(action) {
  try {
    return await action(requireStripe());
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error("Stripe:", error.type || error.name, error.message);
    throw new HttpError(502, "The payment service didn't answer. Try again in a moment.");
  }
}

// Starts a monthly subscription and returns the Stripe page to send the user to.
export async function createCheckout(user) {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const session = await callStripe((s) =>
    s.checkout.sessions.create({
      mode: "subscription",
      client_reference_id: user._id,
      ...(user.stripeCustomerId ? { customer: user.stripeCustomerId } : {}),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: PREMIUM_PRICE.currency,
            unit_amount: PREMIUM_PRICE.cents,
            recurring: { interval: "month" },
            product_data: { name: "SkillSwap Premium" },
          },
        },
      ],
      subscription_data: { metadata: { userId: user._id } },
      success_url: `${clientUrl}/?checkout=success`,
      cancel_url: `${clientUrl}/?checkout=cancelled`,
    })
  );
  return session.url;
}

export const setCancelAtPeriodEnd = (subscriptionId, cancel) =>
  callStripe((s) => s.subscriptions.update(subscriptionId, { cancel_at_period_end: cancel }));

export const cancelSubscriptionNow = (subscriptionId) => callStripe((s) => s.subscriptions.cancel(subscriptionId));

const idOf = (value) => (value && typeof value === "object" ? value.id : value);

// Newer Stripe versions keep the period on the subscription's items.
function getPeriodEnd(subscription) {
  const items = subscription.items && Array.isArray(subscription.items.data) ? subscription.items.data : [];
  const ends = [subscription.current_period_end, ...items.map((item) => item.current_period_end)].filter(Number.isFinite);
  return ends.length ? new Date(Math.max(...ends) * 1000) : null;
}

async function handleSubscription(event) {
  const subscription = event.data.object;
  const userId = subscription.metadata && subscription.metadata.userId;
  if (typeof userId !== "string") return;

  const set = { stripeEventAt: event.created, stripeCustomerId: idOf(subscription.customer) };
  const update = { $set: set };
  const isActive = subscription.status === "active" || subscription.status === "trialing";
  const periodEnd = getPeriodEnd(subscription);
  if (event.type !== "customer.subscription.deleted" && isActive && periodEnd) {
    set.plan = "premium";
    set.stripeSubscriptionId = subscription.id;
    set.planCancelled = Boolean(subscription.cancel_at_period_end || subscription.cancel_at);
    update.$max = { premiumUntil: periodEnd }; // never shortens a longer grant
  } else if (event.type === "customer.subscription.deleted" || subscription.status === "canceled") {
    // Already paid time stays until premiumUntil.
    set.stripeSubscriptionId = null;
    set.planCancelled = true;
  }
  // Events can arrive out of order: an older one never overwrites a newer one.
  await User.updateOne(
    { _id: userId, $or: [{ stripeEventAt: null }, { stripeEventAt: { $lte: event.created } }] },
    update
  );
}

// POST /api/stripe/webhook: called by Stripe. The signature proves it's really Stripe.
export async function handleWebhook(req, res) {
  if (!stripe) throw new HttpError(404, "Not found.");
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.get("stripe-signature") || "", webhookSecret);
  } catch {
    throw new HttpError(400, "Invalid signature.");
  }
  if (event.livemode) throw new HttpError(400, "Only test mode is supported.");

  try {
    await StripeEvent.create({ _id: event.id });
  } catch (error) {
    if (error.code === 11000) return res.json({ received: true }); // already handled
    throw error;
  }
  try {
    if (/^customer\.subscription\.(created|updated|deleted)$/.test(event.type)) await handleSubscription(event);
  } catch (error) {
    await StripeEvent.deleteOne({ _id: event.id }); // so Stripe's retry is handled
    throw error;
  }
  res.json({ received: true });
}
