"use server";

import { z } from "zod";

import { createMailTransporter } from "@/lib/email/createMailTransporter";
import { orderEmailTemplate } from "@/lib/emailTemplates/orderEmailTemplate";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdminClient";
import { orderSchema } from "@/lib/validations/orderSchema";

import type { Item } from "@/types/product/item";

const roundCurrency = (value: number): number => Math.round(value * 100) / 100;

export async function createOrder(data: unknown) {
  try {
    const validation = orderSchema.safeParse(data);
    if (!validation.success) {
      console.error(
        "Order validation failed:",
        z.treeifyError(validation.error),
      );
      return { success: false, error: "INVALID_DATA" };
    }

    const {
      email,
      items,
      rawTotal,
      discount,
      vat,
      tips,
      tipsPercent,
      savedMoney,
      finalTotal,
      activated,
      lang,
      currency,
      idempotencyKey,
    } = validation.data;

    const { data: user, error: fetchError } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (fetchError || !user) {
      console.error("User not found or fetch error:", fetchError?.message);
      return { success: false, error: "USER_NOT_FOUND" };
    }

    const { count } = await supabaseAdmin
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("user_email", email);

    const newOrderNumber = (count || 0) + 1;

    const roundedRawTotal = roundCurrency(rawTotal);
    const roundedDiscount = roundCurrency(discount);
    const roundedVat = roundCurrency(vat);
    const roundedTips = roundCurrency(tips);
    const roundedSavedMoney = roundCurrency(savedMoney);
    const roundedFinalTotal = roundCurrency(finalTotal);

    const emailItems: Item[] = items.map((item) => ({
      id: Number(item.id),
      size: item.size,
      name_ru: item.name_ru ?? "",
      name_en: item.name_en ?? "",
      price_rub: roundCurrency(item.price_rub),
      price_usd: roundCurrency(item.price_usd),
      count: item.count,
      image: item.image ?? "",
    }));

    const { error: orderError } = await supabaseAdmin.from("orders").insert({
      user_email: email,
      order_number: newOrderNumber,
      items: emailItems,
      total_amount: roundedFinalTotal,
      currency,
      idempotency_key: idempotencyKey,
    });

    if (orderError) {
      // Код PostgreSQL 23505 (Unique Violation) — повторный запрос с тем же idempotencyKey
      if (orderError.code === "23505") {
        return { success: true, orderNumber: newOrderNumber };
      }
      console.error("Failed to save order:", orderError.message);
      return { success: false, error: "DB_ERROR" };
    }

    // Заказ уже зафиксирован в БД, поэтому сбой очистки корзины или отправки письма не прерывает успех
    const { error: updateError } = await supabaseAdmin
      .from("users")
      .update({ cart: [] })
      .eq("email", email);

    if (updateError) {
      console.error("DB update error:", updateError.message);
    }

    try {
      const transporter = createMailTransporter();

      const subjects = {
        ru: `Ваш заказ №${newOrderNumber} подтверждён ✅`,
        en: `Your order №${newOrderNumber} has been confirmed ✅`,
      };

      await transporter.sendMail({
        from: `"YourMeal" <${process.env.SMTP_USER}>`,
        to: email,
        subject: subjects[lang] || subjects.ru,
        html: orderEmailTemplate({
          orderNumber: newOrderNumber,
          items: emailItems,
          rawTotal: roundedRawTotal,
          discount: roundedDiscount,
          vat: roundedVat,
          tips: roundedTips,
          tipsPercent,
          savedMoney: roundedSavedMoney,
          finalTotal: roundedFinalTotal,
          activated,
          lang,
          currency,
        }),
      });
    } catch (mailError) {
      console.error("Error sending email:", mailError);
    }

    return { success: true, orderNumber: newOrderNumber };
  } catch (err) {
    console.error("Internal server error during order:", err);
    return { success: false, error: "SERVER_ERROR" };
  }
}
