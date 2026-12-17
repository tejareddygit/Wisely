import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";

import { saveBudget, getBudget } from "../controllers/budget.controller.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getBudget);
router.put("/", saveBudget);

export default router;
