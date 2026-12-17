import { test } from "node:test";
import assert from "node:assert/strict";
import { checkSavingsBalance } from "../services/transactionsBalance.service.js";

const bankId = "507f1f77bcf86cd799439011";
const savingsId = "507f1f77bcf86cd799439012";
const emergencyId = "507f1f77bcf86cd799439013";

const accounts = [
  {
    _id: bankId,
    name: "SBI Bank",
    type: "bank",
    balance: 1000000,
  },
  {
    _id: savingsId,
    name: "Dream Laptop",
    type: "savings",
    balance: 500000,
  },
  {
    _id: emergencyId,
    name: "Emergency Fund",
    type: "savings",
    balance: 300000,
  },
];

const transfer = (from, to, amount) => ({
  type: "transfer",
  account: from,
  toAccount: to,
  amount,
});

const savingsError = "Insufficient savings balance in Dream Laptop";

// Contribution tests

test("Allows contribution to savings goal", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(bankId, savingsId, 100000),
  );

  assert.equal(result, null);
});

test("Allows contribution to emergency fund", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(bankId, emergencyId, 100000),
  );

  assert.equal(result, null);
});

// Withdrawal tests

test("Allows withdrawal within savings balance", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(savingsId, bankId, 200000),
  );

  assert.equal(result, null);
});

test("Allows withdrawal of entire savings balance", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(savingsId, bankId, 500000),
  );

  assert.equal(result, null);
});

test("Rejects withdrawal exceeding savings balance", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(savingsId, bankId, 600000),
  );

  assert.equal(result, savingsError);
});

test("Rejects withdrawal exceeding balance by one paise", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(savingsId, bankId, 500001),
  );

  assert.equal(result, savingsError);
});

test("Rejects excessive emergency fund withdrawal", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(emergencyId, bankId, 400000),
  );

  assert.equal(result, "Insufficient savings balance in Emergency Fund");
});

test("Rejects excessive withdrawal with uppercase account ID", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(savingsId.toUpperCase(), bankId, 600000),
  );

  assert.equal(result, savingsError);
});

// Transfers between savings accounts

test("Allows valid transfer between savings accounts", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(savingsId, emergencyId, 100000),
  );

  assert.equal(result, null);
});

test("Rejects excessive transfer between savings accounts", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(savingsId, emergencyId, 600000),
  );

  assert.equal(result, savingsError);
});

// Transaction update tests

test("Allows increasing an existing contribution", () => {
  const oldTransaction = transfer(bankId, savingsId, 200000);

  const newTransaction = transfer(bankId, savingsId, 300000);

  const result = checkSavingsBalance(accounts, newTransaction, oldTransaction);

  assert.equal(result, null);
});

test("Allows reducing an existing contribution", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(bankId, savingsId, 100000),
    transfer(bankId, savingsId, 200000),
  );

  assert.equal(result, null);
});

test("Rejects contribution edit causing negative savings", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(bankId, savingsId, 100000),
    transfer(bankId, savingsId, 700000),
  );

  assert.equal(result, savingsError);
});

test("Allows increasing withdrawal within available balance", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(savingsId, bankId, 400000),
    transfer(savingsId, bankId, 200000),
  );

  assert.equal(result, null);
});

test("Rejects withdrawal edit causing negative savings", () => {
  const result = checkSavingsBalance(
    accounts,
    transfer(savingsId, bankId, 800000),
    transfer(savingsId, bankId, 200000),
  );

  assert.equal(result, savingsError);
});

// Transaction deletion tests

test("Allows deleting contribution when balance remains valid", () => {
  const result = checkSavingsBalance(
    accounts,
    null,
    transfer(bankId, savingsId, 200000),
  );

  assert.equal(result, null);
});

test("Rejects deleting contribution causing negative savings", () => {
  const result = checkSavingsBalance(
    accounts,
    null,
    transfer(bankId, savingsId, 600000),
  );

  assert.equal(result, savingsError);
});

test("Allows deleting a previous withdrawal", () => {
  const result = checkSavingsBalance(
    accounts,
    null,
    transfer(savingsId, bankId, 200000),
  );

  assert.equal(result, null);
});

// Existing negative balance tests

const negativeAccounts = accounts.map((account) =>
  account._id === savingsId ? { ...account, balance: -100000 } : account,
);

test("Allows contribution that improves existing negative balance", () => {
  const result = checkSavingsBalance(
    negativeAccounts,
    transfer(bankId, savingsId, 50000),
  );

  assert.equal(result, null);
});

test("Rejects withdrawal that worsens negative balance", () => {
  const result = checkSavingsBalance(
    negativeAccounts,
    transfer(savingsId, bankId, 50000),
  );

  assert.equal(result, savingsError);
});

// Ordinary account behaviour

test("Does not enforce savings rules on ordinary bank expenses", () => {
  const result = checkSavingsBalance(accounts, {
    type: "expense",
    account: bankId,
    amount: 2000000,
  });

  assert.equal(result, null);
});

// Monetary overflow

test("Rejects savings balance overflow", () => {
  const largeAccounts = accounts.map((account) =>
    account._id === savingsId
      ? {
          ...account,
          balance: Number.MAX_SAFE_INTEGER,
        }
      : account,
  );

  assert.throws(
    () => checkSavingsBalance(largeAccounts, transfer(bankId, savingsId, 1)),
    /Balance exceeds supported limit/,
  );
});

// No mutation of original balances

test("Does not modify original account balances", () => {
  const original = structuredClone(accounts);

  checkSavingsBalance(accounts, transfer(bankId, savingsId, 100000));

  assert.deepEqual(accounts, original);
});

test("Accepts operation when no savings accounts exist", () => {
  const result = checkSavingsBalance([accounts[0]], null, null);

  assert.equal(result, null);
});
