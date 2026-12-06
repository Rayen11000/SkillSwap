import { Router } from "express";
import User from "../models/User.js";
import { HttpError } from "../errors.js";
import { requirePremium } from "../auth.js";
import { BOOST_EVERY, BOOST_LENGTH, DAY, FREE_LIMITS, PREMIUM_DAYS, PREMIUM_PRICE, isPremium } from "../plans.js";
import { getResetTime, getUsed } from "../usage.js";
import { createCheckout, getBillingMode, setCancelAtPeriodEnd } from "../billing.js";

const router = Router();

async function getMe(req) {
  const me = await User.findById(req.userId);
  if (!me) throw new HttpError(404, "User not found.");
  if (me.role === "admin") throw new HttpError(403, "Admins don't have a plan.");
  return me;
}

async function planJson(me) {
  const premium = isPremium(me);
  const [swipes, requests, undos] = await Promise.all(["swipes", "requests", "undos"].map((kind) => getUsed(me._id, kind)));
  const left = (kind, used) => (premium ? null : Math.max(0, FREE_LIMITS[kind] - used));
  const nextBoost = me.lastBoostAt ? new Date(me.lastBoostAt.getTime() + BOOST_EVERY) : null;
  return {
    premium,
    premiumUntil: premium ? me.premiumUntil : null,
    cancelled: premium && me.planCancelled,
    renews: premium && Boolean(me.stripeSubscriptionId) && !me.planCancelled,
    swipesLeft: left("swipes", swipes), // null: no limit
    requestsLeft: left("requests", requests),
    undosLeft: left("undos", undos),
    limits: FREE_LIMITS,
    resetsAt: getResetTime(),
    boost: {
      activeUntil: premium && me.boostedUntil && me.boostedUntil > new Date() ? me.boostedUntil : null,
      nextAt: nextBoost && nextBoost > new Date() ? nextBoost : null,
    },
    billing: getBillingMode(), // "stripe" | "demo" | "none"
    price: PREMIUM_PRICE.label,
    demoDays: PREMIUM_DAYS,
  };
}

// GET /api/plan -> the current user's plan, what's left today, boost and how upgrading works
router.get("/", async (req, res) => {
  const me = await User.findById(req.userId);
  if (!me) throw new HttpError(404, "User not found.");
  res.json(await planJson(me));
});

// POST /api/plan/checkout -> { url } of the Stripe page
router.post("/checkout", async (req, res) => {
  const me = await getMe(req);
  if (getBillingMode() !== "stripe") throw new HttpError(404, "Card payments aren't set up.");
  if (me.stripeSubscriptionId && isPremium(me)) throw new HttpError(409, "You already have a Premium subscription.");
  res.json({ url: await createCheckout(me) });
});

// POST /api/plan/demo-upgrade -> Premium without payment, only while Stripe isn't set up
router.post("/demo-upgrade", async (req, res) => {
  const me = await getMe(req);
  if (getBillingMode() !== "demo") throw new HttpError(404, "The demo upgrade isn't available.");
  if (isPremium(me) && !me.planCancelled) throw new HttpError(409, "You already have Premium.");
  const until = new Date(Date.now() + PREMIUM_DAYS * DAY);
  const keep = isPremium(me) && me.premiumUntil > until ? me.premiumUntil : until;
  me.set({ plan: "premium", premiumUntil: keep, planCancelled: false });
  await me.save();
  res.json(await planJson(me));
});

// POST /api/plan/cancel and /resume -> Premium stays until premiumUntil; nothing is refunded
for (const [path, cancelled] of [["/cancel", true], ["/resume", false]]) {
  router.post(path, async (req, res) => {
    const me = await getMe(req);
    if (!isPremium(me)) throw new HttpError(409, "You don't have Premium.");
    if (me.planCancelled === cancelled) throw new HttpError(409, cancelled ? "Premium is already cancelled." : "Premium isn't cancelled.");
    if (me.stripeSubscriptionId) await setCancelAtPeriodEnd(me.stripeSubscriptionId, cancelled);
    me.planCancelled = cancelled;
    await me.save();
    res.json(await planJson(me));
  });
}

// POST /api/plan/boost -> first in other people's decks for a day, once a week
router.post("/boost", requirePremium, async (req, res) => {
  const now = Date.now();
  const boosted = await User.updateOne(
    { _id: req.userId, $or: [{ lastBoostAt: null }, { lastBoostAt: { $lte: new Date(now - BOOST_EVERY) } }] },
    { lastBoostAt: new Date(now), boostedUntil: new Date(now + BOOST_LENGTH) }
  );
  if (boosted.modifiedCount === 0) throw new HttpError(409, "You've used this week's boost.");
  res.json(await planJson(await User.findById(req.userId)));
});

export default router;
