import mongoose from "mongoose";
import goalModel from "../models/goal.model.js";
import accountModel from "../models/account.model.js";
import { goalSchema } from "../validators/goal.validator.js";
import { getAccountBalances } from "../services/balance.service.js";

export const createGoal = async (req, res) => {
  try {
    const result = goalSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0].message,
      });
    }

    const data = result.data;
    const userId = req.user._id;

    const session = await mongoose.startSession();

    let goal;

    try {
      await session.withTransaction(async () => {
        const accounts = await accountModel.create(
          [
            {
              user: userId,
              name: data.name,
              type: "savings",
              openingBalance: 0,
            },
          ],
          { session },
        );

        const goals = await goalModel.create(
          [
            {
              ...data,
              user: userId,
              account: accounts[0]._id,
            },
          ],
          { session },
        );

        goal = goals[0];
      });
    } finally {
      await session.endSession();
    }

    return res.status(201).json({
      message: "Goal created successfully",
      goal,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getGoals = async (req, res) => {
  try {
    const userId = req.user._id;

    const goals = await goalModel
      .find({
        user: userId,
      })
      .lean();

    const accounts = await getAccountBalances(userId);

    const balances = new Map();

    for (const account of accounts) {
      balances.set(account._id.toString(), account.balance);
    }

    const data = goals.map((goal) => {
      const savedAmount = balances.get(goal.account.toString());

      if (savedAmount === undefined) {
        throw new Error("Goal account not found");
      }

      const remainingAmount = Math.max(0, goal.targetAmount - savedAmount);

      const progress = Math.min(
        100,
        Math.max(0, (savedAmount / goal.targetAmount) * 100),
      );

      return {
        ...goal,
        savedAmount,
        remainingAmount,
        progress: Number(progress.toFixed(2)),
        completed: savedAmount >= goal.targetAmount,
      };
    });

    return res.status(200).json({
      goals: data,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
