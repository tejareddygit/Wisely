import { getAccountBalances } from "./balance.service.js";

// Pure function for savings balance validation
export const checkSavingsBalance = (
  accounts,
  newTransaction = null,
  oldTransaction = null,
) => {
  const savingsBalances = new Map();

  const normalizeId = (id) => id?.toString().toLowerCase();

  for (const account of accounts) {
    if (account.type === "savings") {
      savingsBalances.set(normalizeId(account._id), account.balance);
    }
  }

  const changeBalance = (accountId, amount) => {
    const id = normalizeId(accountId);

    if (!savingsBalances.has(id)) {
      return;
    }

    const balance = savingsBalances.get(id) + amount;

    if (!Number.isSafeInteger(balance)) {
      throw new Error("Balance exceeds supported limit");
    }

    savingsBalances.set(id, balance);
  };

  const applyTransaction = (transaction, direction) => {
    if (!transaction) return;

    const amount = transaction.amount * direction;

    if (transaction.type === "income") {
      changeBalance(transaction.account, amount);
    }

    if (transaction.type === "expense") {
      changeBalance(transaction.account, -amount);
    }

    if (transaction.type === "transfer") {
      changeBalance(transaction.account, -amount);
      changeBalance(transaction.toAccount, amount);
    }
  };

  // Reverse the previous transaction
  applyTransaction(oldTransaction, -1);

  // Apply the proposed transaction
  applyTransaction(newTransaction, 1);

  for (const account of accounts) {
    if (account.type !== "savings") continue;

    const balance = savingsBalances.get(normalizeId(account._id));

    if (balance < 0 && balance < account.balance) {
      return `Insufficient savings balance in ${account.name}`;
    }
  }

  return null;
};

// Database-connected function used by the controller
export const validateSavingsBalance = async (
  userId,
  newTransaction = null,
  oldTransaction = null,
) => {
  const accounts = await getAccountBalances(userId);

  return checkSavingsBalance(accounts, newTransaction, oldTransaction);
};
