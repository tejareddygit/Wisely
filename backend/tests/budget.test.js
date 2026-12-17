import { test } from "node:test";
import assert from "node:assert/strict";
import { budgetSchema } from "../validators/budget.validator.js";

const validBudget = {
  month: "2026-12",
  plannedIncome: 2000000,
  need: 800000,
  want: 300000,
  dream: 400000,
  emergency: 300000,
  investment: 100000,
};

const expectValid = (data) => {
  const result = budgetSchema.safeParse(data);
  assert.equal(result.success, true);
};

const expectInvalid = (data, message) => {
  const result = budgetSchema.safeParse(data);

  assert.equal(result.success, false);

  if (message) {
    assert.ok(result.error.issues.some((issue) => issue.message === message));
  }
};

// Valid budgets

test("Accepts valid monthly budget", () => {
  expectValid(validBudget);
});

test("Accepts budget with unallocated income", () => {
  expectValid({
    ...validBudget,
    plannedIncome: 3000000,
  });
});

test("Accepts budget with fully allocated income", () => {
  expectValid({
    ...validBudget,
    plannedIncome: 1900000,
  });
});

test("Accepts zero-income budget with zero allocations", () => {
  expectValid({
    month: "2026-12",
    plannedIncome: 0,
    need: 0,
    want: 0,
    dream: 0,
    emergency: 0,
    investment: 0,
  });
});

test("Defaults missing allocations to zero", () => {
  const result = budgetSchema.parse({
    month: "2026-12",
    plannedIncome: 1000000,
  });

  assert.equal(result.need, 0);
  assert.equal(result.want, 0);
  assert.equal(result.dream, 0);
  assert.equal(result.emergency, 0);
  assert.equal(result.investment, 0);
});

// Allocation limits

test("Rejects allocations exceeding planned income", () => {
  expectInvalid(
    {
      ...validBudget,
      plannedIncome: 1000000,
    },
    "Budget allocations cannot exceed planned income",
  );
});

test("Rejects allocation exceeding income by one paise", () => {
  expectInvalid(
    {
      ...validBudget,
      plannedIncome: 1899999,
    },
    "Budget allocations cannot exceed planned income",
  );
});

test("Rejects positive allocations with zero income", () => {
  expectInvalid(
    {
      month: "2026-12",
      plannedIncome: 0,
      need: 100,
    },
    "Budget allocations cannot exceed planned income",
  );
});

// Negative amount validation

test("Rejects negative planned income", () => {
  expectInvalid({
    ...validBudget,
    plannedIncome: -100,
  });
});

test("Rejects negative responsible spending allocation", () => {
  expectInvalid({
    ...validBudget,
    need: -100,
  });
});

test("Rejects negative bonus spending allocation", () => {
  expectInvalid({
    ...validBudget,
    want: -100,
  });
});

test("Rejects negative dream allocation", () => {
  expectInvalid({
    ...validBudget,
    dream: -100,
  });
});

test("Rejects negative emergency allocation", () => {
  expectInvalid({
    ...validBudget,
    emergency: -100,
  });
});

test("Rejects negative investment allocation", () => {
  expectInvalid({
    ...validBudget,
    investment: -100,
  });
});

// Monetary precision

test("Rejects fractional planned income", () => {
  expectInvalid({
    ...validBudget,
    plannedIncome: 2000000.5,
  });
});

test("Rejects fractional allocation amounts", () => {
  expectInvalid({
    ...validBudget,
    need: 100.5,
  });
});

test("Rejects string monetary amounts", () => {
  expectInvalid({
    ...validBudget,
    plannedIncome: "2000000",
  });
});

test("Rejects unsafe integer planned income", () => {
  expectInvalid({
    ...validBudget,
    plannedIncome: Number.MAX_SAFE_INTEGER + 1,
  });
});

test("Rejects unsafe integer allocation", () => {
  expectInvalid({
    ...validBudget,
    need: Number.MAX_SAFE_INTEGER + 1,
  });
});

test("Accepts maximum safe integer budget", () => {
  expectValid({
    month: "2026-12",
    plannedIncome: Number.MAX_SAFE_INTEGER,
    need: Number.MAX_SAFE_INTEGER,
  });
});

test("Rejects overflow in combined allocations", () => {
  expectInvalid(
    {
      month: "2026-12",
      plannedIncome: Number.MAX_SAFE_INTEGER,
      need: Number.MAX_SAFE_INTEGER,
      want: 1,
    },
    "Budget allocations cannot exceed planned income",
  );
});

// Month validation

test("Accepts January month", () => {
  expectValid({
    ...validBudget,
    month: "2026-01",
  });
});

test("Rejects month greater than twelve", () => {
  expectInvalid({
    ...validBudget,
    month: "2026-13",
  });
});

test("Rejects month zero", () => {
  expectInvalid({
    ...validBudget,
    month: "2026-00",
  });
});

test("Rejects incorrect month format", () => {
  expectInvalid({
    ...validBudget,
    month: "2026-1",
  });
});

test("Rejects full date instead of month", () => {
  expectInvalid({
    ...validBudget,
    month: "2026-12-17",
  });
});

test("Rejects missing month", () => {
  expectInvalid({
    ...validBudget,
    month: undefined,
  });
});

test("Rejects missing planned income", () => {
  expectInvalid({
    ...validBudget,
    plannedIncome: undefined,
  });
});
