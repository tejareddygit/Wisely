import { z } from "zod";

export const accountSchema = z.object({
  name: z.string().trim().min(1).max(50),
  type: z.enum(["cash", "bank", "wallet"]),
  openingBalance: z
    .number()
    .int()
    .min(0)
    .max(Number.MAX_SAFE_INTEGER)
    .default(0),
});

export const categorySchema = z
  .object({
    name: z.string().trim().min(1).max(50),
    type: z.enum(["income", "expense"]),
    classification: z.enum(["need", "want", "dream"]).optional(),
  })
  .refine(
    (data) => {
      if (data.type === "expense") {
        return !!data.classification;
      }

      return !data.classification;
    },
    {
      message: "Classification is required only for expenses",
    },
  );
