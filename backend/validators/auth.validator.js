import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().max(254).email().toLowerCase(),
  password: z
    .string()
    .min(8)
    .refine((p) => Buffer.byteLength(p, "utf8") <= 72, {
      message: "Password is too long",
    }),
});

export const loginSchema = z.object({
  email: z.string().trim().max(254).email().toLowerCase(),
  password: z
    .string()
    .min(1)
    .refine((p) => Buffer.byteLength(p, "utf8") <= 72, {
      message: "Password is too long",
    }),
});
