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
