import { useState, useEffect } from "react";
import {
  Target,
  ShieldCheck,
  Plus,
  PiggyBank,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";

import api from "../api/axios";
import { formatCurrency, toPaise, safeSum } from "../Utils/currency";

const SavingsGoals = ({ type }) => {
  const isEmergency = type === "emergency";

  const [goals, setGoals] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [action, setAction] = useState("contribute");

  const [form, setForm] = useState({
    name: "",
    targetAmount: "",
    targetDate: "",
    description: "",
  });

  const [transferForm, setTransferForm] = useState({
    account: "",
    amount: "",
  });

  const fetchData = async () => {
    const [goalRes, accountRes] = await Promise.all([
      api.get("/goals"),
      api.get("/accounts"),
    ]);

    setGoals(goalRes.data.goals);
    setAccounts(accountRes.data.accounts);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchData();
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load savings goals",
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredGoals = goals.filter((goal) => goal.type === type);

  const availableAccounts = accounts.filter(
    (account) => account.type !== "savings",
  );

  let totalSaved = null;
  let totalTarget = null;
  let balanceError = "";

  try {
    totalSaved = safeSum(filteredGoals.map((goal) => goal.savedAmount));
  } catch (error) {
    balanceError = error.message;
  }

  try {
    totalTarget = safeSum(filteredGoals.map((goal) => goal.targetAmount));
  } catch (error) {
    balanceError = error.message;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateGoal = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        name: form.name.trim(),
        type,
        targetAmount: toPaise(form.targetAmount),
        description: form.description,
      };

      if (form.targetDate) {
        payload.targetDate = new Date(
          `${form.targetDate}T12:00:00+05:30`,
        ).toISOString();
      }

      await api.post("/goals", payload);

      await fetchData();

      setForm({
        name: "",
        targetAmount: "",
        targetDate: "",
        description: "",
      });

      setShowForm(false);
      setSuccess("Savings goal created successfully");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to create goal",
      );
    } finally {
      setSaving(false);
    }
  };

  const openTransfer = (goal, transferType) => {
    setSelectedGoal(goal);
    setAction(transferType);

    setTransferForm({
      account: "",
      amount: "",
    });

    setError("");
    setSuccess("");
    setShowForm(false);
  };

  const handleTransfer = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const amount = toPaise(transferForm.amount);

      if (amount <= 0) {
        throw new Error("Amount must be greater than zero");
      }

      const account = availableAccounts.find(
        (item) => item._id === transferForm.account,
      );

      if (!account) {
        throw new Error("Please select an account");
      }

      const isContribution = action === "contribute";

      if (isContribution && amount > account.balance) {
        throw new Error("Insufficient account balance");
      }

      if (!isContribution && amount > selectedGoal.savedAmount) {
        throw new Error("Insufficient savings balance");
      }

      const goalAccount = selectedGoal.account?._id || selectedGoal.account;

      await api.post("/transactions", {
        type: "transfer",
        amount,
        account: isContribution ? account._id : goalAccount,
        toAccount: isContribution ? goalAccount : account._id,
        description: isContribution
          ? `Contribution towards ${selectedGoal.name}`
          : `Withdrawal from ${selectedGoal.name}`,
      });

      await fetchData();

      setSelectedGoal(null);

      setSuccess(
        isContribution
          ? "Contribution added successfully"
          : "Withdrawal completed successfully",
      );
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to transfer money",
      );
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = `w-full p-3 rounded-lg border
    border-slate-300 dark:border-slate-700
    bg-white dark:bg-slate-800 outline-none
    focus:ring-2 focus:ring-emerald-500`;

  const cardStyle = `bg-white dark:bg-slate-900
    border border-slate-200 dark:border-slate-800
    rounded-2xl p-5`;

  const buttonStyle = `bg-emerald-600 hover:bg-emerald-700
    text-white px-5 py-3 rounded-lg
    font-medium disabled:opacity-50`;

  const Icon = isEmergency ? ShieldCheck : Target;

  return (
    <div className="space-y-6">
      {/* Heading */}

      <div
        className="flex flex-col sm:flex-row
        justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">
            {isEmergency ? "Emergency Fund" : "Dream Goals"}
          </h1>

          <p className="text-slate-500 dark:text-slate-400 mt-2">
            {isEmergency
              ? "Prepare financially for unexpected situations."
              : "Turn your dreams into achievable savings goals."}
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(!showForm);
            setSelectedGoal(null);
            setError("");
            setSuccess("");
          }}
          className={`${buttonStyle} flex items-center
            justify-center gap-2 self-start`}
        >
          <Plus size={20} />
          {isEmergency ? "Create Fund" : "New Goal"}
        </button>
      </div>

      {/* Summary */}

      <div className="grid sm:grid-cols-3 gap-4">
        <div className={cardStyle}>
          <p className="text-sm text-slate-500">Total Saved</p>

          <h2
            className="text-2xl font-bold
            text-emerald-600 mt-2"
          >
            {loading
              ? "Loading..."
              : totalSaved === null
                ? "Unavailable"
                : formatCurrency(totalSaved)}
          </h2>
        </div>

        <div className={cardStyle}>
          <p className="text-sm text-slate-500">Total Target</p>

          <h2 className="text-2xl font-bold mt-2">
            {loading
              ? "Loading..."
              : totalTarget === null
                ? "Unavailable"
                : formatCurrency(totalTarget)}
          </h2>
        </div>

        <div className={cardStyle}>
          <p className="text-sm text-slate-500">Completed Goals</p>

          <h2 className="text-2xl font-bold mt-2">
            {filteredGoals.filter((goal) => goal.completed).length}
            {" / "}
            {filteredGoals.length}
          </h2>
        </div>
      </div>

      {balanceError && (
        <p role="alert" className="text-sm text-amber-600 dark:text-amber-400">
          {balanceError}. Individual goals remain available below.
        </p>
      )}

      {/* Emergency fund information */}

      {isEmergency && (
        <div
          className="bg-emerald-50 dark:bg-emerald-950
          border border-emerald-200 dark:border-emerald-800
          rounded-xl p-5"
        >
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="text-emerald-600" />

            <h2 className="font-semibold">Why maintain an emergency fund?</h2>
          </div>

          <p
            className="text-sm text-slate-600
            dark:text-slate-300"
          >
            A common starting guideline is to save three to six months of
            essential living expenses. Choose a target based on your own
            financial situation and responsibilities.
          </p>
        </div>
      )}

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

      {/* Create goal form */}

      {showForm && (
        <form onSubmit={handleCreateGoal} className={`${cardStyle} space-y-4`}>
          <h2 className="text-xl font-semibold">
            {isEmergency ? "Create Emergency Fund" : "Create Dream Goal"}
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">Goal Name</label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder={isEmergency ? "Medical Emergency" : "Dream Laptop"}
                className={inputStyle}
                minLength={2}
                maxLength={80}
                required
              />
            </div>

            <div>
              <label className="block text-sm mb-2">Target Amount (₹)</label>

              <input
                type="number"
                name="targetAmount"
                value={form.targetAmount}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                className={inputStyle}
                required
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Target Date (Optional)
              </label>

              <input
                type="date"
                name="targetDate"
                value={form.targetDate}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-2">Description</label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              maxLength={250}
              className={inputStyle}
              rows={3}
            />
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={saving} className={buttonStyle}>
              {saving ? "Creating..." : "Create Goal"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => setShowForm(false)}
              className="px-5 py-3 rounded-lg border
                border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Contribution and withdrawal form */}

      {selectedGoal && (
        <form onSubmit={handleTransfer} className={`${cardStyle} space-y-4`}>
          <h2 className="text-xl font-semibold">
            {action === "contribute" ? "Contribute to " : "Withdraw from "}

            {selectedGoal.name}
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">
                {action === "contribute" ? "From Account" : "To Account"}
              </label>

              <select
                value={transferForm.account}
                onChange={(e) =>
                  setTransferForm((previous) => ({
                    ...previous,
                    account: e.target.value,
                  }))
                }
                className={inputStyle}
                required
              >
                <option value="">Select Account</option>

                {availableAccounts.map((account) => (
                  <option key={account._id} value={account._id}>
                    {account.name} - {formatCurrency(account.balance)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2">Amount (₹)</label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={transferForm.amount}
                onChange={(e) =>
                  setTransferForm((previous) => ({
                    ...previous,
                    amount: e.target.value,
                  }))
                }
                className={inputStyle}
                required
              />
            </div>
          </div>

          <p className="text-sm text-slate-500">
            This operation transfers money between accounts. It does not count
            as income or an expense.
          </p>

          <div className="flex gap-3">
            <button type="submit" disabled={saving} className={buttonStyle}>
              {saving
                ? "Processing..."
                : action === "contribute"
                  ? "Add Savings"
                  : "Withdraw Savings"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => setSelectedGoal(null)}
              className="px-5 py-3 rounded-lg border
                border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Goals */}

      {loading ? (
        <p className="text-slate-500">Loading savings goals...</p>
      ) : filteredGoals.length === 0 ? (
        <div className={`${cardStyle} text-center py-14`}>
          <Icon size={48} className="mx-auto text-slate-400 mb-4" />

          <h2 className="font-semibold text-lg">No savings goals yet</h2>

          <p className="text-sm text-slate-500 mt-2">
            Create your first goal and start saving today.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredGoals.map((goal) => (
            <div key={goal._id} className={`${cardStyle} space-y-5`}>
              <div className="flex items-center gap-3">
                <div
                  className={`p-3 rounded-xl
                  ${
                    isEmergency
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-violet-100 text-violet-700"
                  }`}
                >
                  <Icon size={25} />
                </div>

                <div className="min-w-0">
                  <h2
                    className="font-semibold text-lg
                    break-words"
                  >
                    {goal.name}
                  </h2>

                  <p className="text-sm text-slate-500">
                    {goal.completed ? "Target achieved!" : "Saving in progress"}
                  </p>
                </div>
              </div>

              {goal.description && (
                <p
                  className="text-sm text-slate-500
                  break-words"
                >
                  {goal.description}
                </p>
              )}

              <div>
                <div
                  className="flex justify-between
                  items-center mb-2"
                >
                  <span className="text-sm text-slate-500">
                    Savings Progress
                  </span>

                  <span className="font-semibold">{goal.progress}%</span>
                </div>

                <div
                  className="h-3 rounded-full
                  bg-slate-200 dark:bg-slate-800
                  overflow-hidden"
                >
                  <div
                    className={`h-full rounded-full
                      transition-all
                      ${isEmergency ? "bg-emerald-500" : "bg-violet-500"}`}
                    style={{
                      width: `${goal.progress}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold">
                  {formatCurrency(goal.savedAmount)}
                </h2>

                <p className="text-sm text-slate-500">
                  of {formatCurrency(goal.targetAmount)}
                </p>
              </div>

              <div
                className="border-t
                border-slate-200 dark:border-slate-800
                pt-4 space-y-2 text-sm"
              >
                <div className="flex justify-between">
                  <span className="text-slate-500">Remaining</span>

                  <span className="font-medium">
                    {formatCurrency(goal.remainingAmount)}
                  </span>
                </div>

                {goal.targetDate && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Target Date</span>

                    <span>
                      {new Date(goal.targetDate).toLocaleDateString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}
                    </span>
                  </div>
                )}
              </div>

              {goal.savedAmount < 0 && (
                <p className="text-sm text-red-500">
                  Warning: this savings account has a negative balance.
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  disabled={saving}
                  onClick={() => openTransfer(goal, "contribute")}
                  className="flex items-center justify-center
                    gap-2 bg-emerald-600 text-white
                    p-3 rounded-lg text-sm
                    disabled:opacity-50"
                >
                  <ArrowDownLeft size={18} />
                  Contribute
                </button>

                <button
                  disabled={saving || goal.savedAmount <= 0}
                  onClick={() => openTransfer(goal, "withdraw")}
                  className="flex items-center justify-center
                    gap-2 border border-slate-300
                    dark:border-slate-700
                    p-3 rounded-lg text-sm
                    disabled:opacity-50"
                >
                  <ArrowUpRight size={18} />
                  Withdraw
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        className="flex items-center gap-2
        text-sm text-slate-500"
      >
        <PiggyBank size={18} />
        Savings allocations are included in your total account balance.
      </div>
    </div>
  );
};

export default SavingsGoals;
