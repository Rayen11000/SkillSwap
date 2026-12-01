import { Router } from "express";
import Category from "../models/Category.js";
import Skill from "../models/Skill.js";
import { LANGUAGES, LEVELS, REPORT_REASONS } from "../constants.js";

const router = Router();

// GET /api/categories -> ["Languages", "Music", ...]
router.get("/categories", async (req, res) => {
  const categories = await Category.find().sort({ order: 1 });
  res.json(categories.map((c) => c._id));
});

// GET /api/skills -> [{ id, name, category }]
router.get("/skills", async (req, res) => {
  const skills = await Skill.find();
  res.json(skills);
});

// GET /api/skill-options -> { languages: [...], levels: [...] }
router.get("/skill-options", (req, res) => {
  res.json({ languages: LANGUAGES, levels: LEVELS });
});

// GET /api/report-reasons -> [{ value, label }]
router.get("/report-reasons", (req, res) => {
  res.json(REPORT_REASONS);
});

export default router;
