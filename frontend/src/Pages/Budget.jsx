import { useState, useEffect } from "react";

import {
  CalendarDays,
  Wallet,
  ShieldCheck,
  Gift,
  Target,
  TrendingUp,
  Save,
  AlertTriangle,
  PieChart,
} from "lucide-react";

import api from "../api/axios";
import { formatCurrency, toPaise } from "../Utils/currency";

const allocations = [
  {
    key: "need",
    name: "Responsible Spending",
    description: "Food, rent, education and essential bills",
    icon: ShieldCheck,
    color: "#059669",
  },
  {
    key: "want",
    name: "Bonus Spending",
    description: "Shopping, entertainment and lifestyle",
    icon: Gift,
    color: "#f59e0b",
  },
  {
    key: "dream",
    name: "Dream Savings",
    description: "Contributions towards your dream goals",
    icon: Target,
    color: "#8b5cf6",
  },
  {
    key: "emergency",
    name: "Emergency Fund",
    description: "Savings for unexpected situations",
    icon: Wallet,
    color: "#3b82f6",
  },
  {
    key: "investment",
    name: "Investments",
    description: "Money reserved for future investments",
    icon: TrendingUp,
    color: "#64748b",
  },
];

const emptyForm = {
  plannedIncome: "0",
  need: "0",
  want: "0",
  dream: "0",
  emergency: "0",
  investment: "0",
};

const Budget = () => {
  const [month, setMonth] = useState(() =>
    new Date(Date.now() + 330 * 60000).toISOString().slice(0, 7),
  );

  const [form, setForm] = useState(emptyForm);
  const [actual, setActual] = useState({});
  const [hasBudget, setHasBudget] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    const fetchBudget = async () => {
      try {
        const res = await api.get("/budgets", {
          params: { month },
        });

        if (!active) return;

        const budget = res.data.budget;

        if (budget) {
          setForm({
            plannedIncome: String(budget.plannedIncome / 100),
            need: String(budget.need / 100),
            want: String(budget.want / 100),
            dream: String(budget.dream / 100),
            emergency: String(budget.emergency / 100),
            investment: String(budget.investment / 100),
          });

          setHasBudget(true);
        } else {
          setForm({ ...emptyForm });
          setHasBudget(false);
        }

        setActual(res.data.actual || {});
      } catch (error) {
        if (active) {
          setError(error.response?.data?.message || "Unable to load budget");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchBudget();

    return () => {
      active = false;
    };
  }, [month]);

  const plannedIncome = Math.round((Number(form.plannedIncome) || 0) * 100);

  const totalAllocated = allocations.reduce(
    (sum, item) => sum + Math.round((Number(form[item.key]) || 0) * 100),
    0,
  );

  const unallocated = plannedIncome - totalAllocated;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
  };

  const handleMonthChange = (e) => {
    if (!e.target.value) return;

    setLoading(true);
    setError("");
    setSuccess("");
    setActual({});
    setHasBudget(false);
    setForm({ ...emptyForm });

    setMonth(e.target.value);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const payload = {
        month,
        plannedIncome: toPaise(form.plannedIncome),
        need: toPaise(form.need),
        want: toPaise(form.want),
        dream: toPaise(form.dream),
        emergency: toPaise(form.emergency),
        investment: toPaise(form.investment),
      };

      const allocated = allocations.reduce(
        (sum, item) => sum + payload[item.key],
        0,
      );

      if (!Number.isSafeInteger(allocated)) {
        throw new Error("Total allocation exceeds safe integer range");
      }

      if (allocated > payload.plannedIncome) {
        throw new Error("Total allocation cannot exceed planned income");
      }

      await api.put("/budgets", payload);

      const res = await api.get("/budgets", {
        params: { month },
      });

      setActual(res.data.actual || {});
      setHasBudget(true);

      setSuccess("Monthly budget saved successfully");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to save budget",
      );
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = `w-full p-3 rounded-lg
    border border-slate-300 dark:border-slate-700
    bg-white dark:bg-slate-800 outline-none
    focus:ring-2 focus:ring-emerald-500`;

  const cardStyle = `bg-white dark:bg-slate-900
    border border-slate-200 dark:border-slate-800
    rounded-2xl p-5`;

  return (
    <div className="space-y-6">
      {/* Heading */}

      <div
        className="flex flex-col sm:flex-row
        justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">Monthly Budget</h1>

          <p
            className="text-slate-500
            dark:text-slate-400 mt-2"
          >
            Plan your income and give every rupee a purpose.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <CalendarDays size={20} className="text-emerald-600" />

          <input
            type="month"
            value={month}
            onChange={handleMonthChange}
            disabled={saving}
            aria-label="Budget month"
            className={inputStyle}
          />
        </div>
      </div>

      {/* Messages */}

      {error && (
        <div
          role="alert"
          className="bg-red-100 dark:bg-red-950
            text-red-600 dark:text-red-300
            p-4 rounded-lg"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="bg-emerald-100 dark:bg-emerald-950
            text-emerald-700 dark:text-emerald-300
            p-4 rounded-lg"
        >
          {success}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading monthly budget...</p>
      ) : (
        <>
          {!hasBudget && (
            <div
              className="bg-blue-50 dark:bg-blue-950
              text-blue-700 dark:text-blue-300
              p-4 rounded-xl text-sm"
            >
              No budget has been created for this month. Enter your expected
              income and allocations to get started.
            </div>
          )}

          {/* Summary cards */}

          <div className="grid sm:grid-cols-3 gap-4">
            <div className={cardStyle}>
              <p className="text-sm text-slate-500">Planned Income</p>

              <h2 className="text-2xl font-bold mt-2">
                {formatCurrency(plannedIncome)}
              </h2>
            </div>

            <div className={cardStyle}>
              <p className="text-sm text-slate-500">Total Allocated</p>

              <h2 className="text-2xl font-bold mt-2">
                {formatCurrency(totalAllocated)}
              </h2>
            </div>

            <div className={cardStyle}>
              <p className="text-sm text-slate-500">
                Planned Unallocated Income
              </p>

              <h2
                className={`text-2xl font-bold mt-2
                ${unallocated < 0 ? "text-red-500" : "text-emerald-600"}`}
              >
                {formatCurrency(unallocated)}
              </h2>
            </div>
          </div>

          {/* Allocation chart */}

          <div className={`${cardStyle} space-y-5`}>
            <div className="flex items-center gap-2">
              <PieChart size={22} className="text-emerald-600" />

              <h2 className="text-xl font-semibold">Income Allocation</h2>
            </div>

            <div
              className="flex h-5 rounded-full
              overflow-hidden bg-slate-200 dark:bg-slate-800"
            >
              {allocations.map((item) => (
                <div
                  key={item.key}
                  title={item.name}
                  style={{
                    backgroundColor: item.color,
                    width: `${
                      (Math.max(0, Number(form[item.key]) || 0) * 10000) /
                      Math.max(plannedIncome, totalAllocated, 1)
                    }%`,
                  }}
                />
              ))}
            </div>

            <div className="flex flex-wrap gap-4">
              {allocations.map((item) => (
                <div key={item.key} className="flex items-center gap-2 text-sm">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  {item.name}
                </div>
              ))}
            </div>
          </div>

          {/* Budget form */}

          <form onSubmit={handleSave} className={`${cardStyle} space-y-6`}>
            <h2 className="text-xl font-semibold">Plan Your Monthly Budget</h2>

            <div>
              <label
                htmlFor="plannedIncome"
                className="block text-sm font-medium mb-2"
              >
                Expected Monthly Income (₹)
              </label>

              <input
                id="plannedIncome"
                type="number"
                name="plannedIncome"
                min="0"
                step="0.01"
                value={form.plannedIncome}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </div>

            {allocations.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.key}
                  className="flex flex-col sm:flex-row
                    sm:items-center justify-between gap-3
                    border-b border-slate-200
                    dark:border-slate-800 pb-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="p-3 rounded-xl"
                      style={{
                        color: item.color,
                        backgroundColor: `${item.color}20`,
                      }}
                    >
                      <Icon size={22} />
                    </div>

                    <div>
                      <label htmlFor={item.key} className="font-medium">
                        {item.name}
                      </label>

                      <p className="text-xs text-slate-500 mt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="sm:w-40">
                    <input
                      id={item.key}
                      type="number"
                      name={item.key}
                      min="0"
                      step="0.01"
                      value={form[item.key]}
                      onChange={handleChange}
                      className={inputStyle}
                      required
                    />
                  </div>
                </div>
              );
            })}

            {unallocated < 0 && (
              <div
                className="flex items-center gap-2
                bg-red-100 dark:bg-red-950
                text-red-600 dark:text-red-300
                p-4 rounded-lg"
              >
                <AlertTriangle size={20} />
                Your allocation exceeds planned income by{" "}
                {formatCurrency(Math.abs(unallocated))}.
              </div>
            )}

            <button
              type="submit"
              disabled={saving || unallocated < 0}
              className="flex items-center justify-center gap-2
                bg-emerald-600 hover:bg-emerald-700
                text-white px-6 py-3 rounded-lg
                font-medium disabled:opacity-50"
            >
              <Save size={18} />

              {saving
                ? "Saving..."
                : hasBudget
                  ? "Update Budget"
                  : "Save Budget"}
            </button>
          </form>

          {/* Planned vs actual */}

          <div className={`${cardStyle} space-y-6`}>
            <div>
              <h2 className="text-xl font-semibold">Planned vs Actual</h2>

              <p className="text-sm text-slate-500 mt-1">
                Compare your allocations with recorded activity. Dream savings
                and emergency funds show net contributions after withdrawals.
                Save changes to persist your plan.
              </p>
            </div>

            {allocations.map((item) => {
              const planned = Math.round((Number(form[item.key]) || 0) * 100);

              const used = actual[item.key];

              const tracked = used !== null && used !== undefined;

              const exceeded = tracked && used > planned;

              const percentage =
                planned > 0
                  ? ((used || 0) / planned) * 100
                  : used > 0
                    ? 100
                    : 0;

              return (
                <div key={item.key} className="space-y-3">
                  <div
                    className="flex justify-between
                    items-center gap-3"
                  >
                    <h3 className="font-medium">
                      {item.name}
                      {(item.key === "dream" || item.key === "emergency") && (
                        <span className="block text-xs text-slate-500 font-normal">
                          Net contributions
                        </span>
                      )}
                    </h3>

                    <span
                      className={`text-sm
                      ${exceeded ? "text-red-500" : ""}`}
                    >
                      {tracked ? formatCurrency(used) : "Not tracked"}

                      {" / "}

                      {formatCurrency(planned)}
                    </span>
                  </div>

                  <div
                    className="h-3 rounded-full
                    bg-slate-200 dark:bg-slate-800
                    overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: exceeded ? "#ef4444" : item.color,
                        width: `${
                          tracked ? Math.max(0, Math.min(100, percentage)) : 0
                        }%`,
                      }}
                    />
                  </div>

                  <p
                    className={`text-xs
                    ${exceeded ? "text-red-500" : "text-slate-500"}`}
                  >
                    {!tracked
                      ? item.key === "investment"
                        ? "Investment tracking is planned for a future version."
                        : "Save a budget to view actual usage."
                      : exceeded
                        ? `Exceeded by ${formatCurrency(used - planned)}`
                        : `${formatCurrency(planned - used)} remaining`}
                  </p>
                </div>
              );
            })}

            {actual.dreamSpending !== undefined && (
              <div
                className="bg-violet-50 dark:bg-violet-950
                border border-violet-200 dark:border-violet-800
                rounded-xl p-4 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <Target
                    size={22}
                    className="text-violet-600 dark:text-violet-300"
                  />
                  <h3 className="font-medium">Actual Dream Purchases</h3>
                </div>
                <p className="text-2xl font-bold text-violet-700 dark:text-violet-300">
                  {formatCurrency(actual.dreamSpending)}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Dream-related expenses for this month, tracked separately from
                  net dream savings contributions to avoid double counting.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Budget;
