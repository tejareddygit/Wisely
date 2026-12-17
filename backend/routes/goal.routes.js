import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";

import { createGoal, getGoals } from "../controllers/goal.controller.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", createGoal);
router.get("/", getGoals);

export default router;
