import { Router } from "express";
import Category from "../models/Category.js";
import Skill from "../models/Skill.js";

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

export default router;
