import budgetModel from "../models/budget.model.js";
import transactionModel from "../models/transaction.model.js";
import goalModel from "../models/goal.model.js";
import { budgetSchema } from "../validators/budget.validator.js";

export const saveBudget = async (req, res) => {
  try {
    const result = budgetSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0].message,
      });
    }

    const data = result.data;

    const budget = await budgetModel.findOneAndUpdate(
      {
        user: req.user._id,
        month: data.month,
      },
      {
        $set: data,
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
      },
    );

    return res.status(200).json({
      message: "Budget saved successfully",
      budget,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getBudget = async (req, res) => {
  try {
    const userId = req.user._id;

    const month =
      req.query.month ||
      new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 7);

    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({
        message: "Invalid month",
      });
    }

    const budget = await budgetModel.findOne({
      user: userId,
      month,
    });

    if (!budget) {
      return res.status(200).json({
        budget: null,
        message: "No budget created for this month",
      });
    }

    const [year, monthNumber] = month.split("-").map(Number);

    const startDate = new Date(`${month}-01T00:00:00+05:30`);

    const endDate = new Date(Date.UTC(year, monthNumber, 1) - 330 * 60 * 1000);

    const transactions = await transactionModel
      .find({
        user: userId,
        date: {
          $gte: startDate,
          $lt: endDate,
        },
      })
      .lean();

    const goals = await goalModel
      .find({
        user: userId,
      })
      .lean();

    const goalAccounts = new Map();

    for (const goal of goals) {
      goalAccounts.set(goal.account.toString(), goal.type);
    }

    const actual = {
      need: 0,
      want: 0,
      dream: 0,
      emergency: 0,
      investment: null,
    };

    for (const t of transactions) {
      if (t.type === "expense") {
        if (t.classification === "need" || t.classification === "want") {
          actual[t.classification] += t.amount;
        }
      }

      if (t.type === "transfer") {
        const from = goalAccounts.get(t.account.toString());

        const to = goalAccounts.get(t.toAccount.toString());

        if (from) {
          actual[from] -= t.amount;
        }

        if (to) {
          actual[to] += t.amount;
        }
      }
    }

    const allocated =
      budget.need +
      budget.want +
      budget.dream +
      budget.emergency +
      budget.investment;

    return res.status(200).json({
      budget,
      actual,
      allocated,
      unallocated: budget.plannedIncome - allocated,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
