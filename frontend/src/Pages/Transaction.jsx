import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
} from "lucide-react";

import api from "../api/axios";
import { formatCurrency } from "../Utils/currency";

const classificationNames = {
  need: "Responsible Spending",
  want: "Bonus Spending",
  dream: "Dream Purchase",
};

const Transactions = () => {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [month, setMonth] = useState("");
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await api.get("/transactions");
        setTransactions(res.data.transactions);
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load transactions",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const handleEdit = (transaction) => {
    navigate("/edit-transaction", {
      state: { transaction },
    });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?",
    );

    if (!confirmed) return;

    setDeleting(id);
    setError("");

    try {
      await api.delete(`/transactions/${id}`);

      setTransactions((previous) => previous.filter((item) => item._id !== id));
    } catch (error) {
      setError(error.response?.data?.message || "Unable to delete transaction");
    } finally {
      setDeleting(null);
    }
  };

  const filteredTransactions = transactions.filter((transaction) => {
    const searchText = [
      transaction.description,
      transaction.category?.name,
      transaction.account?.name,
      transaction.toAccount?.name,
      classificationNames[transaction.classification],
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(search.trim().toLowerCase());

    const matchesType = type === "all" || transaction.type === type;

    const transactionMonth = new Date(
      new Date(transaction.date).getTime() + 330 * 60000,
    )
      .toISOString()
      .slice(0, 7);

    const matchesMonth = !month || transactionMonth === month;

    return matchesSearch && matchesType && matchesMonth;
  });

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  const inputStyle = `p-3 rounded-lg border
        border-slate-300 dark:border-slate-700
        bg-white dark:bg-slate-800 outline-none
        focus:ring-2 focus:ring-emerald-500`;

  return (
    <div className="space-y-6">
      {/* Heading */}

      <div
        className="flex flex-col sm:flex-row
                sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">Transactions</h1>

          <p
            className="text-slate-500
                        dark:text-slate-400 mt-2"
          >
            Track and manage your financial activity.
          </p>
        </div>

        <Link
          to="/new-transaction"
          className="flex items-center justify-center
                        gap-2 bg-emerald-600 hover:bg-emerald-700
                        text-white px-4 py-3 rounded-lg"
        >
          <Plus size={20} />
          New Transaction
        </Link>
      </div>

      {/* Filters */}

      <div
        className="bg-white dark:bg-slate-900
                border border-slate-200 dark:border-slate-800
                rounded-2xl p-4"
      >
        <div
          className="grid grid-cols-1
                    md:grid-cols-2 xl:grid-cols-4 gap-3"
        >
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-4
                                text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions"
              aria-label="Search transactions"
              className={`${inputStyle} w-full pl-10`}
            />
          </div>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            aria-label="Transaction type"
            className={inputStyle}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
            <option value="transfer">Transfer</option>
          </select>

          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            aria-label="Filter by month"
            className={inputStyle}
          />

          <button
            onClick={() => {
              setSearch("");
              setType("all");
              setMonth("");
            }}
            className="border border-slate-300
                            dark:border-slate-700 rounded-lg
                            p-3 hover:bg-slate-100
                            dark:hover:bg-slate-800"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Error */}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-lg bg-red-100
                        dark:bg-red-950 text-red-600
                        dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Transaction table */}

      <div
        className="bg-white dark:bg-slate-900
                border border-slate-200 dark:border-slate-800
                rounded-2xl overflow-hidden"
      >
        <div
          className="p-5 border-b
                    border-slate-200 dark:border-slate-800"
        >
          <h2 className="font-semibold text-lg">Transaction History</h2>

          <p className="text-sm text-slate-500 mt-1">
            Showing {filteredTransactions.length} of {transactions.length}{" "}
            transactions
          </p>
        </div>

        {loading ? (
          <p className="text-center py-16 text-slate-500">
            Loading transactions...
          </p>
        ) : filteredTransactions.length === 0 ? (
          <div className="text-center py-16">
            <ArrowLeftRight size={40} className="mx-auto text-slate-400 mb-4" />

            <h3 className="font-semibold">No transactions found</h3>

            <p className="text-sm text-slate-500 mt-2">
              Add a transaction or change your filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm
                            text-left whitespace-nowrap"
            >
              <thead
                className="bg-slate-50
                                dark:bg-slate-800 text-slate-500
                                dark:text-slate-400"
              >
                <tr>
                  <th className="p-4">Transaction</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Account</th>
                  <th className="p-4">Classification</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => {
                  const isIncome = transaction.type === "income";

                  const isExpense = transaction.type === "expense";

                  const Icon = isIncome
                    ? TrendingUp
                    : isExpense
                      ? TrendingDown
                      : ArrowLeftRight;

                  const color = isIncome
                    ? "text-emerald-600"
                    : isExpense
                      ? "text-red-500"
                      : "text-blue-500";

                  return (
                    <tr
                      key={transaction._id}
                      className="border-b
                                                border-slate-100
                                                dark:border-slate-800
                                                hover:bg-slate-50
                                                dark:hover:bg-slate-800"
                    >
                      <td className="p-4">
                        <div
                          className="flex
                                                    items-center gap-3"
                        >
                          <div
                            className={`p-3
                                                        rounded-xl bg-slate-100
                                                        dark:bg-slate-800
                                                        ${color}`}
                          >
                            <Icon size={20} />
                          </div>

                          <div>
                            <p className="font-medium">
                              {transaction.category?.name || "Transfer"}
                            </p>

                            <p
                              className="text-xs
                                                            text-slate-500
                                                            max-w-40 truncate"
                            >
                              {transaction.description || transaction.type}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">{formatDate(transaction.date)}</td>

                      <td className="p-4">
                        {transaction.account?.name || "Unknown account"}

                        {transaction.type === "transfer" && (
                          <p
                            className="text-xs
                                                        text-slate-500 mt-1"
                          >
                            To:{" "}
                            {transaction.toAccount?.name || "Unknown account"}
                          </p>
                        )}
                      </td>

                      <td className="p-4">
                        {transaction.classification ? (
                          <span
                            className={`px-3 py-1
                                                        rounded-full text-xs
                                                        font-medium
                                                        ${
                                                          transaction.classification ===
                                                          "need"
                                                            ? "bg-emerald-100 text-emerald-700"
                                                            : transaction.classification ===
                                                                "want"
                                                              ? "bg-amber-100 text-amber-700"
                                                              : "bg-violet-100 text-violet-700"
                                                        }`}
                          >
                            {classificationNames[transaction.classification]}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td
                        className={`p-4
                                                font-semibold ${color}`}
                      >
                        {isIncome ? "+" : isExpense ? "-" : ""}

                        {formatCurrency(transaction.amount)}
                      </td>

                      <td className="p-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(transaction)}
                            title="Edit transaction"
                            aria-label="Edit transaction"
                            className="p-2 rounded-lg
                                                            text-blue-500
                                                            hover:bg-blue-100
                                                            dark:hover:bg-blue-950"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(transaction._id)}
                            disabled={deleting !== null}
                            title="Delete transaction"
                            aria-label="Delete transaction"
                            className="p-2 rounded-lg
                                                            text-red-500
                                                            hover:bg-red-100
                                                            dark:hover:bg-red-950
                                                            disabled:opacity-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
