import transactionModel from "../models/transaction.model.js";
import { getAccountBalances } from "../services/balance.service.js";
import { getInsights } from "../services/insight.service.js";
import { safeAdd, safeSum } from "../utils/money.js";

export const getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    const currentMonth = new Date(Date.now() + 330 * 60 * 1000)
      .toISOString()
      .slice(0, 7);

    const month = req.query.month || currentMonth;

    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({
        message: "Invalid month. Use YYYY-MM",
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
      .populate("category", "name")
      .lean();

    const accounts = await getAccountBalances(userId);

    let income = 0;
    let expenses = 0;

    const totalBalance = safeSum(accounts.map((account) => account.balance));

    const breakdown = {
      need: 0,
      want: 0,
      dream: 0,
    };

    const categoryMap = new Map();
    const dailyMap = new Map();

    for (const t of transactions) {
      // Transfers do not affect income or expenses
      if (t.type === "transfer") {
        continue;
      }

      if (t.type === "income") {
        income = safeAdd(income, t.amount);
      }

      if (t.type === "expense") {
        expenses = safeAdd(expenses, t.amount);

        breakdown[t.classification] = safeAdd(
          breakdown[t.classification],
          t.amount,
        );

        const name = t.category?.name || "Other";

        categoryMap.set(name, safeAdd(categoryMap.get(name) || 0, t.amount));
      }

      const date = new Date(t.date.getTime() + 330 * 60 * 1000)
        .toISOString()
        .slice(0, 10);

      if (!dailyMap.has(date)) {
        dailyMap.set(date, {
          date,
          income: 0,
          expenses: 0,
        });
      }

      const day = dailyMap.get(date);

      if (t.type === "income") {
        day.income = safeAdd(day.income, t.amount);
      } else {
        day.expenses = safeAdd(day.expenses, t.amount);
      }
    }

    const categories = Array.from(categoryMap, ([name, amount]) => ({
      name,
      amount,
    })).sort((a, b) => b.amount - a.amount);

    const dailySpending = Array.from(dailyMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    );

    // Monthly surplus
    const savings = safeAdd(income, -expenses);

    const savingsRate =
      income > 0 ? Number(((savings / income) * 100).toFixed(2)) : null;

    const insights = getInsights(income, expenses, breakdown, categories);

    return res.status(200).json({
      month,
      summary: {
        totalBalance,
        income,
        expenses,
        savings,
        savingsRate,
      },
      breakdown,
      categories,
      dailySpending,
      accounts,
      insights,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
