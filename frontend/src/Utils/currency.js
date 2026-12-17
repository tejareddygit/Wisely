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
