import accountModel from "../models/account.model.js";
import transactionModel from "../models/transaction.model.js";

export const getAccountBalances = async (userId) => {
  const accounts = await accountModel
    .find({
      user: userId,
    })
    .lean();

  const transactions = await transactionModel
    .find({
      user: userId,
    })
    .lean();

  const balances = new Map();

  for (const account of accounts) {
    balances.set(account._id.toString(), account.openingBalance);
  }

  const changeBalance = (id, amount) => {
    if (!balances.has(id)) {
      throw new Error("Invalid account reference");
    }

    const balance = balances.get(id) + amount;

    if (!Number.isSafeInteger(balance)) {
      throw new Error("Balance exceeds supported limit");
    }

    balances.set(id, balance);
  };

  for (const t of transactions) {
    const id = t.account?.toString();

    if (t.type === "income") {
      changeBalance(id, t.amount);
    }

    if (t.type === "expense") {
      changeBalance(id, -t.amount);
    }

    if (t.type === "transfer") {
      changeBalance(id, -t.amount);
      changeBalance(t.toAccount?.toString(), t.amount);
    }
  }

  return accounts.map((account) => ({
    ...account,
    balance: balances.get(account._id.toString()),
  }));
};
