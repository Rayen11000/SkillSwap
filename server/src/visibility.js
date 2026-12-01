// Who can see whom. Every route that shows or contacts other users goes through here.
import User from "./models/User.js";
import Block from "./models/Block.js";
import { HttpError } from "./errors.js";

// Ids this user must not see: blocked in either direction, banned accounts and admins (never themselves).
export async function getHiddenUserIds(userId) {
  const [blocks, accounts] = await Promise.all([
    Block.find({ $or: [{ blockerId: userId }, { blockedId: userId }] }),
    User.find({ $or: [{ banned: true }, { role: "admin" }] }, { _id: 1 }),
  ]);
  const hidden = new Set(accounts.map((user) => user._id));
  for (const block of blocks) hidden.add(block.blockerId === userId ? block.blockedId : block.blockerId);
  hidden.delete(userId);
  return hidden;
}

// Throws 404 (the same as for an unknown user, so a block isn't revealed) when `otherId` is hidden.
export async function requireVisible(userId, otherId) {
  const hidden = await getHiddenUserIds(userId);
  if (hidden.has(otherId)) throw new HttpError(404, "User not found.");
}
