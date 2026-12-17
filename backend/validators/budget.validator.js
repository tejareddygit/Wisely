import { z } from "zod";

const amount = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);

export const budgetSchema = z
  .object({
    month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
    plannedIncome: amount,
    need: amount.default(0),
    want: amount.default(0),
    dream: amount.default(0),
    emergency: amount.default(0),
    investment: amount.default(0),
  })
  .refine(
    (data) => {
      const total =
        data.need + data.want + data.dream + data.emergency + data.investment;

      return Number.isSafeInteger(total) && total <= data.plannedIncome;
    },
    {
      message: "Budget allocations cannot exceed planned income",
    },
  );
