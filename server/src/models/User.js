import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";
import { LANGUAGES, LEVELS } from "../constants.js";
import { isPremium } from "../plans.js";

// One skill a user teaches or learns. The name and category come from the Skill with this id.
// language: what the session is held in.
const skillEntrySchema = new mongoose.Schema(
  {
    skillId: { type: String, required: true },
    language: { type: String, enum: LANGUAGES, required: true },
    level: { type: String, enum: LEVELS, required: true },
  },
  { _id: false }
);

// Only the fields listed in PUBLIC_FIELDS leave the server; email, passwordHash, role, plan details and the rest are private: they are never included in API responses
// (passwordHash isn't even loaded unless a query asks for it with .select("+passwordHash")).
const PUBLIC_FIELDS = ["name", "bio", "photo", "skillsToTeach", "skillsToLearn", "location", "joinedAt"];

const userOptions = {
  ...schemaOptions,
  toJSON: {
    transform(doc, ret) {
      const result = { id: ret._id };
      for (const field of PUBLIC_FIELDS) result[field] = ret[field];
      return { ...result, premium: isPremium(doc) }; // for the Premium badge
    },
  },
};

const userSchema = new mongoose.Schema(
  {
    _id: idField("u"),
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    bio: { type: String, default: "", maxlength: 280 },
    photo: { type: String, default: "" },
    skillsToTeach: { type: [skillEntrySchema], default: [] },
    skillsToLearn: { type: [skillEntrySchema], default: [] },
    location: { type: String, default: "" },
    // Only the seed creates admins; no route sets this.
    role: { type: String, enum: ["user", "admin"], default: "user", index: true },
    // false: hasn't confirmed their email yet. Missing (accounts from before) counts as confirmed.
    emailVerified: { type: Boolean },
    banned: { type: Boolean, default: false, index: true },
    // The plan. Only the server sets these (Stripe webhook, demo upgrade, admin). Premium counts while premiumUntil is ahead.
    plan: { type: String, enum: ["free", "premium"], default: "free" },
    premiumUntil: { type: Date, default: null },
    planCancelled: { type: Boolean, default: false },
    stripeCustomerId: { type: String, default: null },
    stripeSubscriptionId: { type: String, default: null },
    stripeEventAt: { type: Number, default: null }, // time of the last Stripe event applied
    lastBoostAt: { type: Date, default: null },
    boostedUntil: { type: Date, default: null },
    undoableSwipeId: { type: String, default: null }, // the most recent swipe, until it's undone
    joinedAt: { type: String, required: true }, // "YYYY-MM-DD"
  },
  userOptions
);

userSchema.index({ plan: 1, premiumUntil: 1 });
// Used to find practice partners.
userSchema.index({ "skillsToLearn.skillId": 1, "skillsToLearn.language": 1 });

export default mongoose.model("User", userSchema);
