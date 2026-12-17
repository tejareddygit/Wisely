import { z } from "zod";

export const goalSchema = z.object({
  name: z.string().trim().min(2).max(80),
  type: z.enum(["dream", "emergency"]),
  targetAmount: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  targetDate: z.iso.datetime({ offset: true }).optional(),
  description: z.string().trim().max(250).optional(),
});
