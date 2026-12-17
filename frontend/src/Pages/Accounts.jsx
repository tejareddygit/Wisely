import { useState, useEffect } from "react";

import {
  Wallet,
  Landmark,
  Smartphone,
  PiggyBank,
  Plus,
  Tags,
  AlertTriangle,
} from "lucide-react";

import api from "../api/axios";
import { formatCurrency, toPaise, safeSum } from "../Utils/currency";

const accountIcons = {
  cash: Wallet,
  bank: Landmark,
  wallet: Smartphone,
  savings: PiggyBank,
};

const classificationNames = {
  need: "Responsible Spending",
  want: "Bonus Spending",
  dream: "Dream Purchases",
};

const Accounts = () => {
  const [tab, setTab] = useState("accounts");

  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [accountForm, setAccountForm] = useState({
    name: "",
    type: "bank",
    openingBalance: "0",
  });

  const [categoryForm, setCategoryForm] = useState({
    name: "",
    type: "expense",
    classification: "need",
  });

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

  let totalBalance = null;
  let balanceError = "";

  try {
    totalBalance = safeSum(accounts.map((account) => account.balance));
  } catch (error) {
    balanceError = error.message;
  }

  const handleAccountChange = (e) => {
    const { name, value } = e.target;

    setAccountForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCategoryChange = (e) => {
    const { name, value } = e.target;

    setCategoryForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await api.post("/accounts", {
        name: accountForm.name.trim(),
        type: accountForm.type,
        openingBalance: toPaise(accountForm.openingBalance),
      });

      const res = await api.get("/accounts");

      setAccounts(res.data.accounts);

      setAccountForm({
        name: "",
        type: "bank",
        openingBalance: "0",
      });

      setSuccess("Account created successfully");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to create account",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const payload = {
        name: categoryForm.name.trim(),
        type: categoryForm.type,
      };

      if (categoryForm.type === "expense") {
        payload.classification = categoryForm.classification;
      }

      await api.post("/categories", payload);

      const res = await api.get("/categories");

      setCategories(res.data.categories);

      setCategoryForm({
        name: "",
        type: "expense",
        classification: "need",
      });

      setSuccess("Category created successfully");
    } catch (error) {
      setError(error.response?.data?.message || "Unable to create category");
    } finally {
      setSaving(false);
    }
  };

  const changeTab = (value) => {
    setTab(value);
    setError("");
    setSuccess("");
  };

  const inputStyle = `w-full p-3 rounded-lg
    border border-slate-300 dark:border-slate-700
    bg-white dark:bg-slate-800 outline-none
    focus:ring-2 focus:ring-emerald-500`;

  const cardStyle = `bg-white dark:bg-slate-900
    border border-slate-200 dark:border-slate-800
    rounded-2xl p-5 shadow-sm`;

  const labelStyle = "block text-sm font-medium mb-2";

  return (
    <div className="space-y-6">
      {/* Heading */}

      <div>
        <h1 className="text-3xl font-bold">Accounts & Categories</h1>

        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Manage your accounts and personalize your spending.
        </p>
      </div>

      {/* Tabs */}

      <div className="flex gap-3">
        <button
          onClick={() => changeTab("accounts")}
          className={`flex items-center gap-2 px-5 py-3
            rounded-lg font-medium text-sm
            ${
              tab === "accounts"
                ? "bg-emerald-600 text-white"
                : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            }`}
        >
          <Wallet size={18} />
          Accounts
        </button>

        <button
          onClick={() => changeTab("categories")}
          className={`flex items-center gap-2 px-5 py-3
            rounded-lg font-medium text-sm
            ${
              tab === "categories"
                ? "bg-emerald-600 text-white"
                : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            }`}
        >
          <Tags size={18} />
          Categories
        </button>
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
        <p className="text-slate-500">Loading your financial workspace...</p>
      ) : tab === "accounts" ? (
        <>
          {/* Total balance */}

          <div
            className="bg-emerald-950 text-white
            rounded-2xl p-6"
          >
            <p className="text-emerald-300 text-sm">Total Account Balance</p>

            <h2 className="text-4xl font-bold mt-3">
              {totalBalance === null
                ? "Unavailable"
                : formatCurrency(totalBalance)}
            </h2>

            <p className="text-emerald-300 text-sm mt-3">
              Across {accounts.length} accounts
            </p>

            {balanceError && (
              <p role="alert" className="text-amber-300 text-sm mt-3">
                {balanceError}. Individual account balances are shown below.
              </p>
            )}
          </div>

          {/* Account cards */}

          <div
            className="grid grid-cols-1
            sm:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            {accounts.map((account) => {
              const Icon = accountIcons[account.type] || Wallet;

              return (
                <div key={account._id} className={cardStyle}>
                  <div className="flex items-center gap-3">
                    <div
                      className="p-3 rounded-xl
                      bg-emerald-100 text-emerald-700"
                    >
                      <Icon size={24} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{account.name}</h3>

                      <p className="text-sm text-slate-500 capitalize">
                        {account.type} account
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mt-5">Current Balance</p>

                  <h2
                    className={`text-2xl font-bold mt-1
                    ${account.balance < 0 ? "text-red-500" : ""}`}
                  >
                    {formatCurrency(account.balance)}
                  </h2>

                  <p className="text-xs text-slate-500 mt-3">
                    Opening balance: {formatCurrency(account.openingBalance)}
                  </p>

                  {account.balance < 0 && (
                    <p
                      className="flex items-center gap-1
                      text-xs text-red-500 mt-3"
                    >
                      <AlertTriangle size={14} />
                      Negative balance
                    </p>
                  )}

                  {account.type === "savings" && (
                    <p className="text-xs text-violet-500 mt-3">
                      Linked to a savings goal
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Create account */}

          <form
            onSubmit={handleCreateAccount}
            className={`${cardStyle} space-y-5`}
          >
            <div className="flex items-center gap-2">
              <Plus size={22} className="text-emerald-600" />

              <h2 className="text-xl font-semibold">Add New Account</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="accountName" className={labelStyle}>
                  Account Name
                </label>

                <input
                  id="accountName"
                  name="name"
                  value={accountForm.name}
                  onChange={handleAccountChange}
                  placeholder="e.g. SBI Bank"
                  maxLength={50}
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label htmlFor="accountType" className={labelStyle}>
                  Account Type
                </label>

                <select
                  id="accountType"
                  name="type"
                  value={accountForm.type}
                  onChange={handleAccountChange}
                  className={inputStyle}
                >
                  <option value="bank">Bank Account</option>
                  <option value="cash">Cash</option>
                  <option value="wallet">Digital Wallet</option>
                </select>
              </div>

              <div>
                <label htmlFor="openingBalance" className={labelStyle}>
                  Opening Balance (₹)
                </label>

                <input
                  id="openingBalance"
                  type="number"
                  name="openingBalance"
                  min="0"
                  step="0.01"
                  value={accountForm.openingBalance}
                  onChange={handleAccountChange}
                  className={inputStyle}
                  required
                />

                <p className="text-xs text-slate-500 mt-2">
                  Money already available in this account. This is not counted
                  as monthly income.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="bg-emerald-600 hover:bg-emerald-700
                text-white px-6 py-3 rounded-lg
                font-medium disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create Account"}
            </button>
          </form>
        </>
      ) : (
        <>
          {/* Income categories */}

          <div className={cardStyle}>
            <h2 className="text-lg font-semibold mb-4">Income Categories</h2>

            <div className="flex flex-wrap gap-3">
              {categories
                .filter((category) => category.type === "income")
                .map((category) => (
                  <span
                    key={category._id}
                    className="px-4 py-2 rounded-lg
                      bg-emerald-50 dark:bg-emerald-950
                      text-emerald-700 dark:text-emerald-300
                      text-sm"
                  >
                    {category.name}
                  </span>
                ))}
            </div>
          </div>

          {/* Expense categories */}

          {Object.entries(classificationNames).map(([classification, name]) => (
            <div key={classification} className={cardStyle}>
              <h2 className="text-lg font-semibold mb-4">{name}</h2>

              <div className="flex flex-wrap gap-3">
                {categories
                  .filter(
                    (category) =>
                      category.type === "expense" &&
                      category.classification === classification,
                  )
                  .map((category) => (
                    <span
                      key={category._id}
                      className={`px-4 py-2 rounded-lg text-sm
                          ${
                            classification === "need"
                              ? "bg-emerald-100 text-emerald-700"
                              : classification === "want"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-violet-100 text-violet-700"
                          }`}
                    >
                      {category.name}
                    </span>
                  ))}
              </div>
            </div>
          ))}

          {/* Create category */}

          <form
            onSubmit={handleCreateCategory}
            className={`${cardStyle} space-y-5`}
          >
            <div className="flex items-center gap-2">
              <Plus size={22} className="text-emerald-600" />

              <h2 className="text-xl font-semibold">Add Custom Category</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="categoryName" className={labelStyle}>
                  Category Name
                </label>

                <input
                  id="categoryName"
                  name="name"
                  value={categoryForm.name}
                  onChange={handleCategoryChange}
                  placeholder="e.g. Gym Membership"
                  maxLength={50}
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label htmlFor="categoryType" className={labelStyle}>
                  Category Type
                </label>

                <select
                  id="categoryType"
                  name="type"
                  value={categoryForm.type}
                  onChange={handleCategoryChange}
                  className={inputStyle}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              {categoryForm.type === "expense" && (
                <div>
                  <label htmlFor="classification" className={labelStyle}>
                    Default Classification
                  </label>

                  <select
                    id="classification"
                    name="classification"
                    value={categoryForm.classification}
                    onChange={handleCategoryChange}
                    className={inputStyle}
                  >
                    <option value="need">Responsible Spending</option>

                    <option value="want">Bonus Spending</option>

                    <option value="dream">Dream Purchase</option>
                  </select>
                </div>
              )}
            </div>

            <p className="text-sm text-slate-500">
              You can override an expense category's default classification when
              recording a transaction.
            </p>

            <button
              type="submit"
              disabled={saving}
              className="bg-emerald-600 hover:bg-emerald-700
                text-white px-6 py-3 rounded-lg
                font-medium disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create Category"}
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default Accounts;
