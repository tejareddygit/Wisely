import { test } from "node:test";
import assert from "node:assert/strict";
import { transactionSchema } from "../validators/transaction.validator.js";

const accountId = "507f1f77bcf86cd799439011";
const destinationId = "507f1f77bcf86cd799439012";
const categoryId = "507f1f77bcf86cd799439013";

const validIncome = {
  type: "income",
  amount: 2000000,
  account: accountId,
  category: categoryId,
};

const validExpense = {
  type: "expense",
  amount: 150000,
  account: accountId,
  category: categoryId,
  classification: "need",
};

const validTransfer = {
  type: "transfer",
  amount: 300000,
  account: accountId,
  toAccount: destinationId,
};

// Helper functions

const expectValid = (data) => {
  const result = transactionSchema.safeParse(data);
  assert.equal(result.success, true);
};

const expectInvalid = (data, message) => {
  const result = transactionSchema.safeParse(data);

  assert.equal(result.success, false);

  if (message) {
    assert.ok(result.error.issues.some((issue) => issue.message === message));
  }
};

// Valid transactions

test("Accepts valid income transaction", () => {
  expectValid(validIncome);
});

test("Accepts valid expense transaction", () => {
  expectValid(validExpense);
});

test("Accepts valid transfer transaction", () => {
  expectValid(validTransfer);
});

test("Accepts bonus spending classification", () => {
  expectValid({
    ...validExpense,
    classification: "want",
  });
});

test("Accepts dream purchase classification", () => {
  expectValid({
    ...validExpense,
    classification: "dream",
  });
});

// Amount validation

test("Rejects zero transaction amount", () => {
  expectInvalid({
    ...validExpense,
    amount: 0,
  });
});

test("Rejects negative transaction amount", () => {
  expectInvalid({
    ...validExpense,
    amount: -100,
  });
});

test("Rejects fractional paise", () => {
  expectInvalid({
    ...validExpense,
    amount: 100.5,
  });
});

test("Rejects string transaction amount", () => {
  expectInvalid({
    ...validExpense,
    amount: "1000",
  });
});

test("Rejects unsafe integer amount", () => {
  expectInvalid({
    ...validExpense,
    amount: Number.MAX_SAFE_INTEGER + 1,
  });
});

test("Accepts maximum safe integer amount", () => {
  expectValid({
    ...validExpense,
    amount: Number.MAX_SAFE_INTEGER,
  });
});

// Account and category ID validation

test("Rejects invalid source account ID", () => {
  expectInvalid({
    ...validExpense,
    account: "invalid-id",
  });
});

test("Rejects invalid destination account ID", () => {
  expectInvalid({
    ...validTransfer,
    toAccount: "invalid-id",
  });
});

test("Rejects invalid category ID", () => {
  expectInvalid({
    ...validExpense,
    category: "invalid-id",
  });
});

// Income and expense rules

test("Rejects income without category", () => {
  expectInvalid(
    {
      ...validIncome,
      category: undefined,
    },
    "Category is required",
  );
});

test("Rejects expense without category", () => {
  expectInvalid(
    {
      ...validExpense,
      category: undefined,
    },
    "Category is required",
  );
});

test("Rejects expense without classification", () => {
  expectInvalid(
    {
      ...validExpense,
      classification: undefined,
    },
    "Expense classification is required",
  );
});

test("Rejects invalid expense classification", () => {
  expectInvalid({
    ...validExpense,
    classification: "luxury",
  });
});

test("Rejects income with classification", () => {
  expectInvalid(
    {
      ...validIncome,
      classification: "need",
    },
    "Income cannot have a classification",
  );
});

test("Rejects income with destination account", () => {
  expectInvalid(
    {
      ...validIncome,
      toAccount: destinationId,
    },
    "Destination account is only allowed for transfers",
  );
});

test("Rejects expense with destination account", () => {
  expectInvalid(
    {
      ...validExpense,
      toAccount: destinationId,
    },
    "Destination account is only allowed for transfers",
  );
});

// Transfer rules

test("Rejects transfer without destination account", () => {
  expectInvalid(
    {
      ...validTransfer,
      toAccount: undefined,
    },
    "Destination account is required",
  );
});

test("Rejects transfer to the same account", () => {
  expectInvalid(
    {
      ...validTransfer,
      toAccount: accountId,
    },
    "Cannot transfer to the same account",
  );
});

test("Rejects same account with different ID casing", () => {
  expectInvalid(
    {
      ...validTransfer,
      toAccount: accountId.toUpperCase(),
    },
    "Cannot transfer to the same account",
  );
});

test("Rejects transfer with category", () => {
  expectInvalid(
    {
      ...validTransfer,
      category: categoryId,
    },
    "Transfers cannot have a category or classification",
  );
});

test("Rejects transfer with classification", () => {
  expectInvalid(
    {
      ...validTransfer,
      classification: "need",
    },
    "Transfers cannot have a category or classification",
  );
});

// Additional validation

test("Rejects unsupported transaction type", () => {
  expectInvalid({
    ...validExpense,
    type: "investment",
  });
});

test("Rejects description longer than 250 characters", () => {
  expectInvalid({
    ...validExpense,
    description: "a".repeat(251),
  });
});

test("Trims transaction description", () => {
  const result = transactionSchema.parse({
    ...validExpense,
    description: "  Monthly groceries  ",
  });

  assert.equal(result.description, "Monthly groceries");
});

test("Accepts valid ISO date", () => {
  expectValid({
    ...validExpense,
    date: "2026-12-17T12:00:00.000Z",
  });
});

test("Accepts ISO date with Indian timezone offset", () => {
  expectValid({
    ...validExpense,
    date: "2026-12-17T12:00:00+05:30",
  });
});

test("Rejects invalid transaction date", () => {
  expectInvalid({
    ...validExpense,
    date: "17-12-2026",
  });
});
