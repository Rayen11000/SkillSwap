import { Router } from "express";
import Swipe from "../models/Swipe.js";
import User from "../models/User.js";
import Review from "../models/Review.js";
import ExchangeRequest from "../models/ExchangeRequest.js";
import { HttpError, badRequest, requireId } from "../errors.js";
import { getSwapMatch } from "../matching.js";
import { getHiddenUserIds } from "../visibility.js";
import { isMutualLike } from "../swiping.js";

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

async function getRatings(userIds) {
  const rows = await Review.aggregate([
    { $match: { revieweeId: { $in: userIds } } },
    { $group: { _id: "$revieweeId", average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  return (id) => {
    const row = rows.find((r) => r._id === id);
    return row ? { average: Math.round(row.average * 10) / 10, count: row.count } : { average: null, count: 0 };
  };
}

// Cards for these users, best match first: score, then fit, then rating, then name.
// Nothing in a card says whether that person liked you.
async function buildCards(me, users) {
  const ratingOf = await getRatings(users.map((user) => user._id));
  return users
    .flatMap((user) => {
      const match = getSwapMatch(me, user);
      return match ? [{ user, ...match, rating: ratingOf(user._id) }] : [];
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.fit - a.fit ||
        (b.rating.average || 0) - (a.rating.average || 0) ||
        a.user.name.localeCompare(b.user.name)
    );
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
    "skillsToLearn.skillId": { $in: me.skillsToTeach.map((entry) => entry.skillId) },
    "skillsToTeach.skillId": { $in: me.skillsToLearn.map((entry) => entry.skillId) },
  });
  const cards = await buildCards(me, users);
  res.json({ cards: cards.slice(0, DECK_SIZE), hasMore: cards.length > DECK_SIZE, canUndo: await canUndo(me) });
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

// POST /api/swipes { userId, liked } -> { matched, canUndo }
// Only for someone who could be in your deck right now, and only once per person.
router.post("/", async (req, res) => {
  const { userId, liked } = req.body;
  requireId(userId);
  if (typeof liked !== "boolean") throw badRequest("Liked must be true or false.");
  const me = await getMe(req);
  const { swiped, others } = await getExcludedIds(me);
  if (swiped.includes(userId)) throw new HttpError(409, "You've already swiped on this person.");
  const other = others.includes(userId) ? null : await User.findById(userId);
  if (!other || !getSwapMatch(me, other)) throw new HttpError(404, "This person isn't in your deck.");

  let swipe;
  try {
    swipe = await Swipe.create({ from: me._id, to: other._id, liked, createdAt: new Date().toISOString() });
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, "You've already swiped on this person.");
    throw error;
  }
  // Checked after saving: when both like at the same moment, at least one of them sees the match.
  const matched = liked && (await isMutualLike(me._id, other._id));
  await User.updateOne({ _id: me._id }, { undoableSwipeId: swipe._id });
  res.status(201).json({ matched, canUndo: !matched });
});

// POST /api/swipes/undo -> { card } takes back the most recent swipe (one step only), unless it became a match.
// card is the person's card, or null when they can't be in the deck any more.
// TODO(Phase 5): Premium only. Add requirePremium here; until plans exist everyone can use it.
router.post("/undo", async (req, res) => {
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
