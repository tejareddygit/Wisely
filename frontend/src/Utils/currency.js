export const formatCurrency = (amount = 0) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount / 100);
};

export const toPaise = (amount) => {
  if (String(amount).trim() === "") {
    throw new Error("Amount is required");
  }

  const value = Number(amount);

  if (!Number.isFinite(value) || value < 0) {
    throw new Error("Invalid amount");
  }

  const paise = Math.round(value * 100);

  if (!Number.isSafeInteger(paise)) {
    throw new Error("Amount exceeds supported limit");
  }

  return paise;
};

export const safeAdd = (a, b) => {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
    throw new Error("Invalid monetary amount");
  }

  const result = a + b;

  if (!Number.isSafeInteger(result)) {
    throw new Error("Financial total exceeds supported limit");
  }

  return result;
};

export const safeSum = (amounts) => {
  return amounts.reduce((total, amount) => safeAdd(total, amount), 0);
};
