import { Router } from "express";
import Swipe from "../models/Swipe.js";
import User from "../models/User.js";
import ExchangeRequest from "../models/ExchangeRequest.js";
import { HttpError, badRequest, requireId } from "../errors.js";
import { getSwapMatch } from "../matching.js";
import { getHiddenUserIds } from "../visibility.js";
import { isMutualLike } from "../swiping.js";
import { buildCards, getRatings, mayMatch } from "../cards.js";
import { requirePremium, requireVerified } from "../auth.js";
import { consume, getUsed } from "../usage.js";
import { FREE_LIMITS } from "../plans.js";
import { notify } from "../notify.js";
import { dataChanged } from "../realtime.js";
import { conversationIdOf } from "../chat.js";

const router = Router();
const DECK_SIZE = 20;

// People you already have a pending or accepted swap request with: another one couldn't be sent.
async function getOpenSwapPartnerIds(userId) {
  const requests = await ExchangeRequest.find({
    type: { $ne: "practice" }, // older requests have no type: they are swaps
    status: { $in: ["pending", "accepted"] },
    $or: [{ fromUserId: userId }, { toUserId: userId }],
  });
  return requests.map((r) => (r.fromUserId === userId ? r.toUserId : r.fromUserId));
}

async function getMe(req) {
  const me = await User.findById(req.userId);
  if (!me) throw new HttpError(404, "User not found.");
  return me;
}

// Ids that can't be in this user's deck: themselves, hidden people, open swaps and people already swiped.
async function getExcludedIds(me) {
  const [hidden, openSwaps, swiped] = await Promise.all([
    getHiddenUserIds(me._id),
    getOpenSwapPartnerIds(me._id),
    Swipe.distinct("to", { from: me._id }),
  ]);
  return { swiped, others: [me._id, ...hidden, ...openSwaps] };
}

// The last swipe can be undone while it hasn't become a match.
async function canUndo(me) {
  if (!me.undoableSwipeId) return false;
  const swipe = await Swipe.findById(me.undoableSwipeId);
  return Boolean(swipe) && !(swipe.liked && (await isMutualLike(swipe.from, swipe.to)));
}

// GET /api/swipes/deck -> { cards: [{ user, theyTeachMe, iTeachThem, score, fit, rating }], hasMore, canUndo }
router.get("/deck", async (req, res) => {
  const me = await getMe(req);
  const { swiped, others } = await getExcludedIds(me);
  const users = await User.find({
    _id: { $nin: [...others, ...swiped] },
    ...mayMatch(me),
  });
  const cards = await buildCards(me, users, { boostFirst: true });
  res.json({ cards: cards.slice(0, DECK_SIZE), hasMore: cards.length > DECK_SIZE, canUndo: await canUndo(me) });
});

// Premium. GET /api/swipes/likes -> cards of people who liked you and you haven't swiped yet
router.get("/likes", requirePremium, async (req, res) => {
  const me = await getMe(req);
  const { swiped, others } = await getExcludedIds(me);
  const likerIds = await Swipe.distinct("from", { to: me._id, liked: true });
  const users = await User.find({ _id: { $in: likerIds, $nin: [...others, ...swiped] } });
  res.json(await buildCards(me, users));
});

// GET /api/swipes/matches -> mutual likes, newest first: [{ user, theyTeachMe, iTeachThem, rating, matchedAt }]
// A pair whose skills no longer line up stays in the list, with empty skill lists.
router.get("/matches", async (req, res) => {
  const me = await getMe(req);
  const hidden = await getHiddenUserIds(me._id);
  const mine = await Swipe.find({ from: me._id, liked: true, to: { $nin: [...hidden] } });
  const theirs = await Swipe.find({ to: me._id, liked: true, from: { $in: mine.map((s) => s.to) } });
  const users = await User.find({ _id: { $in: theirs.map((s) => s.from) } });
  const ratingOf = await getRatings(users.map((user) => user._id));
  const list = users.map((user) => {
    const { theyTeachMe, iTeachThem } = getSwapMatch(me, user) || { theyTeachMe: [], iTeachThem: [] };
    const times = [mine.find((s) => s.to === user._id).createdAt, theirs.find((s) => s.from === user._id).createdAt];
    return { user, theyTeachMe, iTeachThem, rating: ratingOf(user._id), matchedAt: times.sort()[1] };
  });
  res.json(list.sort((a, b) => b.matchedAt.localeCompare(a.matchedAt)));
});

// POST /api/swipes { userId, liked } -> { matched, canUndo, swipesLeft (null: no limit) }
// Free users have a daily limit. Only for someone who could be in your deck right now, and only once per person.
router.post("/", requireVerified, async (req, res) => {
  const { userId, liked } = req.body;
  requireId(userId);
  if (typeof liked !== "boolean") throw badRequest("Liked must be true or false.");
  const me = await getMe(req);
  const { swiped, others } = await getExcludedIds(me);
  if (swiped.includes(userId)) throw new HttpError(409, "You've already swiped on this person.");
  const other = others.includes(userId) ? null : await User.findById(userId);
  if (!other || !getSwapMatch(me, other)) throw new HttpError(404, "This person isn't in your deck.");

  const giveBack = req.isPremium ? null : await consume(me._id, "swipes");
  let swipe;
  try {
    swipe = await Swipe.create({ from: me._id, to: other._id, liked, createdAt: new Date().toISOString() });
  } catch (error) {
    if (giveBack) await giveBack();
    if (error.code === 11000) throw new HttpError(409, "You've already swiped on this person.");
    throw error;
  }
  // Checked after saving: when both like at the same moment, at least one of them sees the match.
  const matched = liked && (await isMutualLike(me._id, other._id));
  await User.updateOne({ _id: me._id }, { undoableSwipeId: swipe._id });
  if (matched) {
    // The person swiping sees the match screen; the other one gets a notification.
    await notify(other._id, "match", { actorId: me._id, key: `match:${conversationIdOf(me._id, other._id)}` });
    dataChanged(other._id);
  }
  const swipesLeft = req.isPremium ? null : Math.max(0, FREE_LIMITS.swipes - (await getUsed(me._id, "swipes")));
  res.status(201).json({ matched, canUndo: !matched, swipesLeft });
});

// Premium. POST /api/swipes/undo -> { card } takes back the most recent swipe (one step only), unless it became a match.
// card is the person's card, or null when they can't be in the deck any more.
router.post("/undo", requirePremium, async (req, res) => {
  const me = await getMe(req);
  const swipe = me.undoableSwipeId ? await Swipe.findById(me.undoableSwipeId) : null;
  if (!swipe || swipe.from !== me._id) throw new HttpError(409, "There's no swipe to undo.");
  const matchedMessage = "It's already a match, so this swipe can't be undone.";
  if (swipe.liked && (await isMutualLike(swipe.from, swipe.to))) throw new HttpError(409, matchedMessage);

  // Only one of two simultaneous undo requests gets past this.
  const deleted = await Swipe.deleteOne({ _id: swipe._id });
  if (deleted.deletedCount === 0) throw new HttpError(409, "There's no swipe to undo.");
  // If they liked me back in that instant, they may have been shown the match: keep it.
  if (swipe.liked && (await Swipe.exists({ from: swipe.to, to: swipe.from, liked: true }))) {
    await Swipe.create(swipe.toObject());
    throw new HttpError(409, matchedMessage);
  }
  await User.updateOne({ _id: me._id, undoableSwipeId: swipe._id }, { undoableSwipeId: null });

  const { others } = await getExcludedIds(me);
  const other = others.includes(swipe.to) ? null : await User.findById(swipe.to);
  const [card = null] = other ? await buildCards(me, [other]) : [];
  res.json({ card });
});

export default router;
