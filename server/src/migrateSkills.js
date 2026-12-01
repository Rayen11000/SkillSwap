// Moves old data to structured skills:
//   users: skillsToTeach / skillsToLearn  "s1"  ->  { skillId: "s1", language, level }
//   exchange requests and sessions without a type  ->  type: "swap"
// Dry run (changes nothing):  npm run migrate:skills
// For real:                   npm run migrate:skills -- --apply
// Safe to run twice: anything already migrated is left alone.
import mongoose from "mongoose";
import { connectDb } from "./db.js";
import User from "./models/User.js";

// Old data doesn't say these, so users can correct them on their profile.
const DEFAULT_LANGUAGE = "English";
const DEFAULT_TEACH_LEVEL = "intermediate";
const DEFAULT_LEARN_LEVEL = "beginner";

const apply = process.argv.includes("--apply");
await connectDb();
const db = mongoose.connection.db; // raw collections: the old shape doesn't fit the new schema
console.log(`${apply ? "Migrating" : "Dry run on"} database "${mongoose.connection.name}"`);

const convert = (list = [], level) =>
  list.map((entry) => (typeof entry === "string" ? { skillId: entry, language: DEFAULT_LANGUAGE, level } : entry));
const isOld = (list = []) => list.some((entry) => typeof entry === "string");

let users = 0;
for (const user of await db.collection("users").find().toArray()) {
  if (!isOld(user.skillsToTeach) && !isOld(user.skillsToLearn)) continue;
  users += 1;
  if (!apply) continue;
  await db.collection("users").updateOne(
    { _id: user._id },
    {
      $set: {
        skillsToTeach: convert(user.skillsToTeach, DEFAULT_TEACH_LEVEL),
        skillsToLearn: convert(user.skillsToLearn, DEFAULT_LEARN_LEVEL),
      },
    }
  );
}
console.log(`  users: ${users}`);

for (const name of ["exchangerequests", "sessions"]) {
  const missing = { type: { $exists: false } };
  const count = await db.collection(name).countDocuments(missing);
  if (apply) await db.collection(name).updateMany(missing, { $set: { type: "swap" } });
  console.log(`  ${name}: ${count}`);
}

if (apply) await User.createIndexes();
console.log(apply ? "✔ Migrated" : "Nothing was changed. Run again with -- --apply to migrate.");
await mongoose.disconnect();
