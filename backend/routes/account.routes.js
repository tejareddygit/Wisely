import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
  createAccount,
  getAccounts,
} from "../controllers/account.controller.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", createAccount);
router.get("/", getAccounts);

export default router;
