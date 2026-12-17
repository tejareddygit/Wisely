import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Lightbulb,
  Plus,
  Landmark,
  AlertTriangle,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import api from "../api/axios";
import { useAuth } from "../Hooks/useAuth";
import { useTheme } from "../Hooks/useTheme";
import { formatCurrency, safeSum, safeAdd } from "../Utils/currency";
import SummaryCard from "../Components/SummaryCard";

const Dashboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const [month, setMonth] = useState(() =>
    new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 7),
  );

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await api.get("/dashboard", {
          params: { month },
        });

        if (active) {
          setData(res.data);
        }
      } catch (error) {
        if (active) {
          setError(error.response?.data?.message || "Unable to load dashboard");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, [month]);

  const summary = data?.summary;

  const spendingData = [
    {
      name: "Responsible Spending",
      value: (data?.breakdown?.need || 0) / 100,
      color: "#059669",
    },
    {
      name: "Bonus Spending",
      value: (data?.breakdown?.want || 0) / 100,
      color: "#f59e0b",
    },
    {
      name: "Dream Purchases",
      value: (data?.breakdown?.dream || 0) / 100,
      color: "#8b5cf6",
    },
  ];

  const dailyData = (data?.dailySpending || []).map((day) => ({
    date: day.date.slice(8, 10),
    income: day.income / 100,
    expenses: day.expenses / 100,
  }));

  const cardStyle = `bg-white dark:bg-slate-900
        border border-slate-200 dark:border-slate-800
        rounded-2xl p-5 shadow-sm`;

  const tooltipStyle = {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    border: "1px solid #64748b",
    borderRadius: "10px",
    color: isDark ? "#ffffff" : "#0f172a",
  };

  let allocatedSavings = null;
  let unallocatedBalance = null;
  let balanceError = "";

  if (summary) {
    try {
      allocatedSavings = safeSum(
        (data.accounts || [])
          .filter((account) => account.type === "savings")
          .map((account) => account.balance),
      );
      unallocatedBalance = safeAdd(summary.totalBalance, -allocatedSavings);
    } catch (error) {
      balanceError = error.message;
    }
  }

  return (
    <div className="space-y-6">
      {/* Dashboard heading */}

      <div
        className="flex flex-col xl:flex-row
                xl:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>

          <p
            className="text-slate-500
                        dark:text-slate-400 mt-2"
          >
            Here's what's happening with your money.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="month"
            value={month}
            onChange={(e) => {
              if (e.target.value) {
                setMonth(e.target.value);
              }
            }}
            className="border border-slate-300
                            dark:border-slate-700 bg-white
                            dark:bg-slate-900 rounded-lg p-2.5"
          />

          <Link
            to="/new-transaction"
            className="flex items-center gap-2
                            bg-emerald-600 hover:bg-emerald-700
                            text-white px-4 py-3 rounded-lg text-sm"
          >
            <Plus size={18} />
            New Transaction
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500">
          Loading your financial overview...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="bg-red-100 dark:bg-red-950
                    text-red-600 dark:text-red-300 p-4 rounded-xl"
        >
          {error}
        </div>
      ) : (
        summary && (
          <>
            {/* Financial summary cards */}

            <div
              className="grid grid-cols-1 sm:grid-cols-2
                        xl:grid-cols-4 gap-4"
            >
              <SummaryCard
                title="Total Balance"
                amount={formatCurrency(summary.totalBalance)}
                icon={<Wallet size={22} />}
                color="bg-emerald-100 text-emerald-700"
                subtitle="Current balance across all accounts"
              />

              <SummaryCard
                title="Monthly Income"
                amount={formatCurrency(summary.income)}
                icon={<TrendingUp size={22} />}
                color="bg-green-100 text-green-700"
                subtitle="Recorded income"
              />

              <SummaryCard
                title="Monthly Expenses"
                amount={formatCurrency(summary.expenses)}
                icon={<TrendingDown size={22} />}
                color="bg-red-100 text-red-700"
                subtitle="Recorded expenses"
              />

              <SummaryCard
                title="Monthly Surplus"
                amount={formatCurrency(summary.savings)}
                icon={<PiggyBank size={22} />}
                color="bg-violet-100 text-violet-700"
                subtitle={
                  summary.savingsRate === null
                    ? "No recorded income"
                    : `${summary.savingsRate}% surplus rate`
                }
              />
            </div>

            {/* Allocated and available balances */}

            <div className="grid sm:grid-cols-2 gap-4">
              <div className={cardStyle}>
                <p
                  className="text-sm text-slate-500
                                dark:text-slate-400"
                >
                  Allocated Savings
                </p>

                <h2
                  className="text-xl font-bold mt-2
                                text-violet-600 dark:text-violet-400"
                >
                  {allocatedSavings === null
                    ? "Unavailable"
                    : formatCurrency(allocatedSavings)}
                </h2>

                <p className="text-xs text-slate-500 mt-2">
                  Current balance in dream goals and emergency funds
                </p>
              </div>

              <div className={cardStyle}>
                <p
                  className="text-sm text-slate-500
                                dark:text-slate-400"
                >
                  Unallocated Balance
                </p>

                <h2
                  className="text-xl font-bold mt-2
                                text-emerald-600 dark:text-emerald-400"
                >
                  {unallocatedBalance === null
                    ? "Unavailable"
                    : formatCurrency(unallocatedBalance)}
                </h2>

                <p className="text-xs text-slate-500 mt-2">
                  Current balance outside savings goals
                </p>
              </div>
            </div>

            {balanceError && (
              <p
                role="alert"
                className="text-sm text-amber-700 dark:text-amber-300"
              >
                {balanceError}. Some balance totals are unavailable.
              </p>
            )}

            {/* Charts */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <div className={`${cardStyle} min-w-0`}>
                <h2 className="text-lg font-semibold">Income vs Expenses</h2>

                <p className="text-sm text-slate-500 mt-1 mb-5">
                  Daily financial activity
                </p>

                {dailyData.length === 0 ? (
                  <div
                    className="h-72 flex items-center
                                    justify-center text-slate-500"
                  >
                    No transactions this month
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={dailyData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={isDark ? "#334155" : "#e2e8f0"}
                        vertical={false}
                      />

                      <XAxis dataKey="date" stroke="#64748b" />

                      <YAxis
                        stroke="#64748b"
                        tickFormatter={(value) =>
                          `₹${value.toLocaleString("en-IN")}`
                        }
                      />

                      <Tooltip
                        contentStyle={tooltipStyle}
                        itemStyle={{
                          color: isDark ? "#ffffff" : "#0f172a",
                        }}
                        formatter={(value) =>
                          `₹${value.toLocaleString("en-IN")}`
                        }
                      />

                      <Legend />

                      <Bar
                        dataKey="income"
                        name="Income"
                        fill="#059669"
                        radius={[5, 5, 0, 0]}
                      />

                      <Bar
                        dataKey="expenses"
                        name="Expenses"
                        fill="#f59e0b"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className={`${cardStyle} min-w-0`}>
                <h2 className="text-lg font-semibold">Spending Breakdown</h2>

                <p className="text-sm text-slate-500 mt-1">
                  Understand your spending habits
                </p>

                {summary.expenses === 0 ? (
                  <div
                    className="h-72 flex items-center
                                    justify-center text-slate-500"
                  >
                    No expenses recorded
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={spendingData.filter((item) => item.value > 0)}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={95}
                        paddingAngle={3}
                      >
                        {spendingData
                          .filter((item) => item.value > 0)
                          .map((item) => (
                            <Cell key={item.name} fill={item.color} />
                          ))}
                      </Pie>

                      <Tooltip
                        contentStyle={tooltipStyle}
                        itemStyle={{
                          color: isDark ? "#ffffff" : "#0f172a",
                        }}
                        formatter={(value) =>
                          `₹${value.toLocaleString("en-IN")}`
                        }
                      />

                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Categories and accounts */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <div className={cardStyle}>
                <h2 className="text-lg font-semibold mb-5">
                  Where Your Money Goes
                </h2>

                {data.categories.length === 0 ? (
                  <p className="text-slate-500 text-sm">
                    No category spending yet.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {data.categories.map((category) => {
                      const percentage =
                        (category.amount / summary.expenses) * 100;

                      return (
                        <div key={category.name}>
                          <div
                            className="flex
                                                    justify-between gap-2
                                                    text-sm mb-2"
                          >
                            <span>{category.name}</span>

                            <span className="font-medium">
                              {formatCurrency(category.amount)}
                            </span>
                          </div>

                          <div
                            className="h-2 rounded-full
                                                    bg-slate-100 dark:bg-slate-800"
                          >
                            <div
                              className="h-2 bg-emerald-500
                                                            rounded-full"
                              style={{
                                width: `${percentage}%`,
                              }}
                            />
                          </div>

                          <p
                            className="text-xs
                                                    text-slate-500 mt-1"
                          >
                            {percentage.toFixed(1)}% of expenses
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className={cardStyle}>
                <div
                  className="flex items-center
                                justify-between mb-5"
                >
                  <h2 className="text-lg font-semibold">Your Accounts</h2>

                  <Link
                    to="/accounts"
                    className="text-sm text-emerald-600
                                        dark:text-emerald-400"
                  >
                    View all
                  </Link>
                </div>

                <div className="space-y-3">
                  {data.accounts.map((account) => (
                    <div
                      key={account._id}
                      className="flex items-center gap-3
                                            p-3 rounded-xl bg-slate-50
                                            dark:bg-slate-800"
                    >
                      <div
                        className="p-3 rounded-lg
                                            bg-emerald-100 text-emerald-700"
                      >
                        {account.type === "bank" ? (
                          <Landmark size={20} />
                        ) : account.type === "savings" ? (
                          <PiggyBank size={20} />
                        ) : (
                          <Wallet size={20} />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{account.name}</p>

                        <p
                          className="text-xs
                                                text-slate-500 capitalize"
                        >
                          {account.type}
                        </p>

                        {account.balance < 0 && (
                          <p
                            className="flex items-center
                                                    gap-1 text-xs text-red-500 mt-1"
                          >
                            <AlertTriangle size={12} />
                            Negative balance
                          </p>
                        )}
                      </div>

                      <p
                        className={`font-semibold text-sm
                                            ${
                                              account.balance < 0
                                                ? "text-red-500"
                                                : ""
                                            }`}
                      >
                        {formatCurrency(account.balance)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Smart insights */}

            <div className={cardStyle}>
              <div className="flex items-center gap-3 mb-5">
                <div
                  className="p-3 rounded-xl
                                bg-amber-100 text-amber-600"
                >
                  <Lightbulb size={24} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold">Smart Insights</h2>

                  <p className="text-sm text-slate-500">
                    Based on your recorded transactions
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {data.insights.map((insight, index) => (
                  <div
                    key={index}
                    className="p-4 bg-slate-50
                                        dark:bg-slate-800 rounded-xl
                                        text-sm border-l-4 border-emerald-500"
                  >
                    {insight}
                  </div>
                ))}
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
};

export default Dashboard;
