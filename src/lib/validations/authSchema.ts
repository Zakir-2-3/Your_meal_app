import { z } from "zod";

export const verifySchema = z.object({
  email: z.email("Invalid email format").trim().toLowerCase(),
  code: z
    .union([z.string(), z.number()])
    .transform((val) => String(val).trim())
    .pipe(z.string().min(1, "Verification code is required")),
  city: z.string().trim().optional().default(""),
});
