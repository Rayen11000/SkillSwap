// Rules shared by everything that depends on swipes.
import Swipe from "./models/Swipe.js";

// True when both users swiped right on each other.
export async function isMutualLike(userA, userB) {
  const likes = await Swipe.countDocuments({
    liked: true,
    $or: [
      { from: userA, to: userB },
      { from: userB, to: userA },
    ],
  });
  return likes === 2;
}
