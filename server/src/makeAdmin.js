// Gives an existing user admin rights, on whichever database server/.env points to (production included):
//   npm run make-admin -- someone@email.com
// Asks for confirmation and records the change in the admin log.
import { createInterface } from "node:readline";
import mongoose from "mongoose";
import { connectDb } from "./db.js";
import { createId } from "./models/shared.js";

async function stop(message) {
  console.error(`\n✖ ${message}\n`);
  await mongoose.disconnect();
  process.exit(1);
}

// Resolves to the typed line, or "" when there's no input (e.g. not run from a terminal).
function ask(question) {
  return new Promise((resolve) => {
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    prompt.once("close", () => resolve(""));
    prompt.question(question, (answer) => {
      resolve(answer.trim());
      prompt.close();
    });
  });
}

const email = (process.argv[2] || "").trim().toLowerCase();
if (!email.includes("@")) await stop("Give the user's email: npm run make-admin -- someone@email.com");

await connectDb();
// Raw collections: loading the models would create indexes on this database.
const users = mongoose.connection.db.collection("users");
const matches = await users.find({ email }).toArray();
if (matches.length === 0) await stop(`No user with the email ${email} in "${mongoose.connection.name}". They need to sign up first.`);
if (matches.length > 1) await stop(`${matches.length} users share the email ${email}. Fix that first: nothing was changed.`);

const [user] = matches;
if (user.role === "admin") await stop(`${user.name} (${email}) is already an admin. Nothing was changed.`);
if (user.banned) await stop(`${user.name} (${email}) is banned. Unban them first: nothing was changed.`);

console.log(`\n  Database: ${mongoose.connection.name}`);
console.log(`  User:     ${user.name} (${email}, id ${user._id})`);
console.log("  They will be able to ban users, close reports and delete reviews. Admins don't take part in");
console.log("  swaps: they disappear from matches, and their requests and sessions are hidden from their partners.\n");
const answer = await ask('Make this user an admin? Type "yes" to confirm: ');
if (answer.toLowerCase() !== "yes") await stop("Cancelled. Nothing was changed.");

// The conditions are checked again, in case the account changed while waiting for the answer.
const changed = await users.updateOne({ _id: user._id, role: { $ne: "admin" }, banned: { $ne: true } }, { $set: { role: "admin" } });
if (changed.modifiedCount === 0) await stop("The account changed in the meantime. Nothing was changed by this command.");

const entry = {
  _id: createId("al"),
  adminId: "cli", // shown as "Command line" in the admin log
  action: "user.make-admin",
  targetId: user._id,
  details: "Promoted with npm run make-admin",
  createdAt: new Date().toISOString(),
};
try {
  await mongoose.connection.db.collection("adminlogs").insertOne(entry);
} catch (error) {
  // No admin without a trace: undo the promotion.
  await users.updateOne({ _id: user._id }, { $set: { role: user.role || "user" } });
  await stop(`Could not write the admin log (${error.message}). The promotion was undone.`);
}

console.log(`\n✔ ${user.name} (${email}) is now an admin on "${mongoose.connection.name}".`);
console.log(`✔ Recorded in the admin log (${entry._id}). They see the Admin page the next time they load the site.`);
await mongoose.disconnect();
