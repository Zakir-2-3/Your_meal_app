import { z } from "zod";

const orderItemSchema = z.object({
  id: z.string(),
  size: z.number(),
  name_ru: z.string().optional(),
  name_en: z.string().optional(),
  price_rub: z.number().positive(),
  price_usd: z.number().nonnegative(),
  count: z.number().int().positive(),
  image: z.string().optional(),
});

export const orderSchema = z.object({
  email: z.email("Invalid email format"),
  items: z.array(orderItemSchema).min(1, "Cart cannot be empty"),
  rawTotal: z.number().nonnegative(),
  discount: z.number().nonnegative(),
  vat: z.number().nonnegative(),
  tips: z.number().nonnegative(),
  tipsPercent: z.number().nonnegative(),
  savedMoney: z.number().nonnegative(),
  finalTotal: z.number().nonnegative(),
  activated: z.array(z.string()),
  lang: z.enum(["ru", "en"]).default("ru"),
  currency: z.enum(["rub", "usd"]).default("rub"),
  idempotencyKey: z.string().uuid("Invalid idempotency key"),
});
