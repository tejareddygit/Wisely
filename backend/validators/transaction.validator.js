import { z } from "zod";

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, {
  message: "Invalid ID",
});

export const transactionSchema = z
  .object({
    type: z.enum(["income", "expense", "transfer"]),
    amount: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    account: objectId,
    toAccount: objectId.optional(),
    category: objectId.optional(),
    classification: z.enum(["need", "want", "dream"]).optional(),
    description: z.string().trim().max(250).optional(),
    date: z.iso.datetime({ offset: true }).optional(),
  })
  .superRefine((data, ctx) => {
    const addError = (message) => {
      ctx.addIssue({
        code: "custom",
        message,
      });
    };

    if (data.type === "transfer") {
      if (!data.toAccount) {
        addError("Destination account is required");
      }

      if (data.account.toLowerCase() === data.toAccount?.toLowerCase()) {
        addError("Cannot transfer to the same account");
      }

      if (data.category || data.classification) {
        addError("Transfers cannot have a category or classification");
      }
    } else {
      if (!data.category) {
        addError("Category is required");
      }

      if (data.toAccount) {
        addError("Destination account is only allowed for transfers");
      }

      if (data.type === "expense" && !data.classification) {
        addError("Expense classification is required");
      }

      if (data.type === "income" && data.classification) {
        addError("Income cannot have a classification");
      }
    }
  });
