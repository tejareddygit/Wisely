import budgetModel from "../models/budget.model.js";
import transactionModel from "../models/transaction.model.js";
import goalModel from "../models/goal.model.js";
import { budgetSchema } from "../validators/budget.validator.js";

// Prevent unsafe monetary calculations
const safeAdd = (current, amount) => {
  const result = current + amount;

  if (
    !Number.isSafeInteger(current) ||
    !Number.isSafeInteger(amount) ||
    !Number.isSafeInteger(result)
  ) {
    throw new Error("Monetary calculation exceeds safe integer range");
  }

  return result;
};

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

    const startDate = new Date(`${month}-01T00:00:00+05:30`);

    const endDate = new Date(startDate);

    endDate.setUTCMonth(endDate.getUTCMonth() + 1);

    // Calculate the next month's boundary in IST
    const [year, monthNumber] = month.split("-").map(Number);

    const nextMonth =
      monthNumber === 12
        ? `${String(year + 1).padStart(4, "0")}-01`
        : `${String(year).padStart(4, "0")}-${String(monthNumber + 1).padStart(2, "0")}`;

    const nextMonthStart = new Date(`${nextMonth}-01T00:00:00+05:30`);

    const transactions = await transactionModel
      .find({
        user: userId,
        date: {
          $gte: startDate,
          $lt: nextMonthStart,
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
      dreamSpending: 0,
    };

    for (const t of transactions) {
      // Calculate actual expenses
      if (t.type === "expense") {
        if (t.classification === "need" || t.classification === "want") {
          actual[t.classification] = safeAdd(
            actual[t.classification],
            t.amount,
          );
        }

        // Track dream purchases separately
        if (t.classification === "dream") {
          actual.dreamSpending = safeAdd(actual.dreamSpending, t.amount);
        }
      }

      // Calculate net savings contributions
      if (t.type === "transfer") {
        const from = goalAccounts.get(t.account.toString());

        const to = goalAccounts.get(t.toAccount.toString());

        // Withdrawal from a savings goal
        if (from) {
          actual[from] = safeAdd(actual[from], -t.amount);
        }

        // Contribution to a savings goal
        if (to) {
          actual[to] = safeAdd(actual[to], t.amount);
        }
      }
    }

    const allocated = [
      budget.need,
      budget.want,
      budget.dream,
      budget.emergency,
      budget.investment,
    ].reduce((total, amount) => {
      return safeAdd(total, amount);
    }, 0);

    const unallocated = safeAdd(budget.plannedIncome, -allocated);

    return res.status(200).json({
      budget,
      actual,
      allocated,
      unallocated,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
