// Fills the database with the starter data from client/src/data.js.
// Run once after setting MONGODB_URI:  npm run seed
// WARNING: it deletes everything in the SkillSwap collections first (including accounts created on the site).
// Every demo user gets the password SEED_PASSWORD from .env (default "skillswap123").
import mongoose from "mongoose";
import { connectDb } from "./db.js";
import Category from "./models/Category.js";
import Skill from "./models/Skill.js";
import User from "./models/User.js";
import ExchangeRequest from "./models/ExchangeRequest.js";
import Session from "./models/Session.js";
import Review from "./models/Review.js";
import AuthSession from "./models/AuthSession.js";
import Report from "./models/Report.js";
import Block from "./models/Block.js";
import AdminLog from "./models/AdminLog.js";
import Swipe from "./models/Swipe.js";
import DailyUsage from "./models/DailyUsage.js";
import StripeEvent from "./models/StripeEvent.js";
import EmailToken from "./models/EmailToken.js";
import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";
import Notification from "./models/Notification.js";
import { hashPassword } from "./auth.js";
import {
  skillCategories,
  skills,
  users,
  exchangeRequests,
  sessions,
  reviews,
  reports,
  blocks,
  adminLogs,
  swipes,
  conversations,
  messages,
  notifications,
} from "../../client/src/data.js";

const withMongoId = (items) => items.map(({ id, ...rest }) => ({ _id: id, ...rest }));

await connectDb();

// Seeding wipes everything, so it only runs on development databases.
const dbName = mongoose.connection.name;
if (!/_(dev|test)$/.test(dbName)) {
  console.error(`
✖ Refusing to seed "${dbName}": seeding deletes all its data. Set DB_NAME in server/.env to a name ending in _dev or _test.
`);
  await mongoose.disconnect();
  process.exit(1);
}

const seedPassword = process.env.SEED_PASSWORD || "skillswap123";
const demoUsers = await Promise.all(
  withMongoId(users).map(async (user) => ({ ...user, passwordHash: await hashPassword(seedPassword) }))
);

const collections = [
  [Category, skillCategories.map((name, order) => ({ _id: name, order }))],
  [Skill, withMongoId(skills)],
  [User, demoUsers],
  [ExchangeRequest, withMongoId(exchangeRequests)],
  [Session, withMongoId(sessions)],
  [Review, withMongoId(reviews)],
  [Report, withMongoId(reports)],
  [Block, withMongoId(blocks)],
  [AdminLog, withMongoId(adminLogs)],
  [Swipe, withMongoId(swipes)],
  [Conversation, withMongoId(conversations)],
  [Message, withMongoId(messages)],
  [Notification, withMongoId(notifications)],
  [DailyUsage, []],
  [StripeEvent, []],
  [EmailToken, []],
  [AuthSession, []],
];

for (const [Model, docs] of collections) {
  await Model.deleteMany({});
  if (docs.length) await Model.insertMany(docs);
  await Model.syncIndexes();
  console.log(`  ${Model.modelName}: ${docs.length}`);
}

console.log("✔ Database seeded");
console.log(`  Demo logins: any email from client/src/data.js (e.g. ${users[0].email}) with the SEED_PASSWORD from server/.env`);
await mongoose.disconnect();
