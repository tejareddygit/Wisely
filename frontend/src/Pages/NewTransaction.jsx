import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";

import {
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  ShieldCheck,
  Gift,
  Target,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

import api from "../api/axios";
import { formatCurrency, toPaise } from "../Utils/currency";

const classifications = [
  {
    value: "need",
    name: "Responsible Spending",
    description: "Essential and necessary expenses",
    icon: ShieldCheck,
    color: "text-emerald-600",
  },
  {
    value: "want",
    name: "Bonus Spending",
    description: "Optional lifestyle expenses",
    icon: Gift,
    color: "text-amber-600",
  },
  {
    value: "dream",
    name: "Dream Purchase",
    description: "Meaningful long-term purchases",
    icon: Target,
    color: "text-violet-600",
  },
];

const NewTransaction = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const existing = location.state?.transaction;

  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const [form, setForm] = useState(() => ({
    type: existing?.type || "expense",
    amount: existing ? String(existing.amount / 100) : "",
    account: existing?.account?._id || "",
    toAccount: existing?.toAccount?._id || "",
    category: existing?.category?._id || "",
    classification: existing?.classification || "",
    description: existing?.description || "",
    date: existing
      ? new Date(new Date(existing.date).getTime() + 330 * 60000)
          .toISOString()
          .slice(0, 10)
      : new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10),
  }));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [accountRes, categoryRes] = await Promise.all([
          api.get("/accounts"),
          api.get("/categories"),
        ]);

        setAccounts(accountRes.data.accounts);
        setCategories(categoryRes.data.categories);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Unable to load accounts and categories",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const selectableAccounts = accounts.filter(
    (account) => form.type === "transfer" || account.type !== "savings",
  );

  const filteredCategories = categories.filter(
    (category) => category.type === form.type,
  );

  const selectedCategory = categories.find(
    (category) => category._id === form.category,
  );

  const mismatch =
    form.type === "expense" &&
    selectedCategory &&
    form.classification &&
    selectedCategory.classification !== form.classification;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "account" && value === previous.toAccount
        ? { toAccount: "" }
        : {}),
    }));
  };

  const handleType = (type) => {
    if (type === form.type) return;

    setConfirmed(false);

    setForm((previous) => ({
      ...previous,
      type,
      account: "",
      category: "",
      classification: "",
      toAccount: "",
    }));
  };

  const handleCategory = (e) => {
    const id = e.target.value;

    const category = categories.find((item) => item._id === id);

    setConfirmed(false);

    setForm((previous) => ({
      ...previous,
      category: id,
      classification: category?.classification || "",
    }));
  };

  const handleClassification = (value) => {
    setConfirmed(false);

    setForm((previous) => ({
      ...previous,
      classification: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mismatch && !confirmed) {
      setError("Please confirm your classification override.");
      return;
    }

    setSaving(true);

    try {
      if (!selectableAccounts.some((account) => account._id === form.account)) {
        throw new Error(
          "Please select a valid account for this transaction type",
        );
      }

      const amount = toPaise(form.amount);

      if (amount <= 0) {
        throw new Error("Amount must be greater than zero");
      }

      const payload = {
        type: form.type,
        amount,
        account: form.account,
        description: form.description,
        date:
          existing &&
          form.date ===
            new Date(new Date(existing.date).getTime() + 330 * 60000)
              .toISOString()
              .slice(0, 10)
            ? existing.date
            : new Date(`${form.date}T12:00:00+05:30`).toISOString(),
      };

      if (form.type === "transfer") {
        if (form.account === form.toAccount) {
          throw new Error("Source and destination cannot be the same");
        }

        payload.toAccount = form.toAccount;
      } else {
        payload.category = form.category;

        if (form.type === "expense") {
          if (!form.classification) {
            throw new Error("Please select a spending classification");
          }

          payload.classification = form.classification;
        }
      }

      if (existing) {
        await api.put(`/transactions/${existing._id}`, payload);
      } else {
        await api.post("/transactions", payload);
      }

      navigate("/transactions");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to save transaction",
      );
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = `w-full p-3 rounded-lg
        border border-slate-300 dark:border-slate-700
        bg-white dark:bg-slate-800 outline-none
        focus:ring-2 focus:ring-emerald-500`;

  const labelStyle = "block text-sm font-medium mb-2";

  if (loading) {
    return <p>Loading transaction form...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          {existing ? "Edit Transaction" : "New Transaction"}
        </h1>

        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Record and understand your financial activity.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900
                    border border-slate-200 dark:border-slate-800
                    rounded-2xl p-5 sm:p-7 space-y-6"
      >
        {error && (
          <div
            role="alert"
            className="p-3 bg-red-100 dark:bg-red-950
                            text-red-600 dark:text-red-300 rounded-lg"
          >
            {error}
          </div>
        )}

        {/* Transaction type */}

        <div>
          <label className={labelStyle}>Transaction Type</label>

          <div className="grid grid-cols-3 gap-2">
            {[
              {
                type: "income",
                icon: TrendingUp,
                color: "text-green-600",
              },
              {
                type: "expense",
                icon: TrendingDown,
                color: "text-red-500",
              },
              {
                type: "transfer",
                icon: ArrowLeftRight,
                color: "text-blue-500",
              },
            ].map(({ type, icon: Icon, color }) => (
              <button
                key={type}
                type="button"
                onClick={() => handleType(type)}
                className={`flex flex-col items-center
                                    gap-2 p-4 rounded-xl border
                                    capitalize transition
                                    ${
                                      form.type === type
                                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                                        : "border-slate-200 dark:border-slate-700"
                                    }`}
              >
                <Icon size={24} className={color} />
                <span className="text-sm font-medium">{type}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Amount and date */}

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="amount" className={labelStyle}>
              Amount (₹)
            </label>

            <input
              id="amount"
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              placeholder="0.00"
              className={inputStyle}
              required
            />
          </div>

          <div>
            <label htmlFor="date" className={labelStyle}>
              Date
            </label>

            <input
              id="date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              className={inputStyle}
              required
            />
          </div>
        </div>

        {/* Account selection */}

        <div>
          <label htmlFor="account" className={labelStyle}>
            {form.type === "transfer" ? "Source Account" : "Account"}
          </label>

          <select
            id="account"
            name="account"
            value={form.account}
            onChange={handleChange}
            className={inputStyle}
            required
          >
            <option value="">Select account</option>

            {selectableAccounts.map((account) => (
              <option key={account._id} value={account._id}>
                {account.name} - {formatCurrency(account.balance)}
              </option>
            ))}
          </select>
          {form.type !== "transfer" && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Savings goal accounts only support transfers. Withdraw funds to a
              regular account before recording an expense.
            </p>
          )}
          <Link
            to="/accounts"
            className="text-sm text-emerald-600 mt-2 inline-block"
          >
            + Manage accounts and categories
          </Link>
        </div>

        {/* Transfer destination */}

        {form.type === "transfer" ? (
          <div>
            <label htmlFor="toAccount" className={labelStyle}>
              Destination Account
            </label>

            <select
              id="toAccount"
              name="toAccount"
              value={form.toAccount}
              onChange={handleChange}
              className={inputStyle}
              required
            >
              <option value="">Select destination</option>

              {accounts
                .filter((account) => account._id !== form.account)
                .map((account) => (
                  <option key={account._id} value={account._id}>
                    {account.name}
                  </option>
                ))}
            </select>

            <p className="text-sm text-slate-500 mt-2">
              Transfers do not affect your total income or expenses.
            </p>
          </div>
        ) : (
          <div>
            <label htmlFor="category" className={labelStyle}>
              Category
            </label>

            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleCategory}
              className={inputStyle}
              required
            >
              <option value="">Select category</option>

              {filteredCategories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Spending classification */}

        {form.type === "expense" && (
          <div className="space-y-3">
            <label className={labelStyle}>Spending Classification</label>

            {classifications.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleClassification(item.value)}
                  className={`w-full flex items-center
                                        gap-4 p-4 rounded-xl border
                                        text-left transition
                                        ${
                                          form.classification === item.value
                                            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                                            : "border-slate-200 dark:border-slate-700"
                                        }`}
                >
                  <Icon size={26} className={item.color} />

                  <div className="flex-1">
                    <p className="font-semibold">{item.name}</p>

                    <p className="text-xs text-slate-500 mt-1">
                      {item.description}
                    </p>
                  </div>

                  {form.classification === item.value && (
                    <CheckCircle size={20} className="text-emerald-600" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Classification warning */}

        {mismatch && (
          <div
            className="bg-amber-50 dark:bg-amber-950
                        border border-amber-200 dark:border-amber-800
                        rounded-xl p-4 space-y-3"
          >
            <div
              className="flex items-center gap-2
                            text-amber-700 dark:text-amber-300"
            >
              <AlertTriangle size={20} />

              <h3 className="font-semibold">Review your classification</h3>
            </div>

            <p className="text-sm">
              {selectedCategory.name} is normally classified as{" "}
              {
                classifications.find(
                  (item) => item.value === selectedCategory.classification,
                )?.name
              }
              . Are you sure you want to change it?
            </p>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
              />
              Keep my selected classification
            </label>

            <button
              type="button"
              onClick={() =>
                handleClassification(selectedCategory.classification)
              }
              className="text-sm font-medium text-amber-700
                                dark:text-amber-300 underline"
            >
              Use suggested classification
            </button>
          </div>
        )}

        {/* Description */}

        <div>
          <label htmlFor="description" className={labelStyle}>
            Description (optional)
          </label>

          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            maxLength={250}
            rows={3}
            placeholder="What was this transaction for?"
            className={inputStyle}
          />
        </div>

        {/* Submit */}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate("/transactions")}
            className="flex-1 p-3 rounded-lg
                            border border-slate-300 dark:border-slate-700"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || (mismatch && !confirmed)}
            className="flex-1 bg-emerald-600
                            hover:bg-emerald-700 text-white
                            font-semibold p-3 rounded-lg
                            disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : existing
                ? "Update Transaction"
                : "Save Transaction"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewTransaction;
