import { useState } from "react";
import { toast } from "react-toastify";

import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store/store";
import { clearTips } from "@/store/slices/tipsSlice";
import { clearItems } from "@/store/slices/cartSlice";

import { useTranslate } from "@/hooks/app/useTranslate";
import { usePriceFormatter } from "@/hooks/cart/usePriceFormatter";

import { generateUUID } from "@/utils/common/generateId";

import { createOrder } from "@/app/actions/createOrder";

import type { UseCartCheckoutProps } from "@/types/hooks/use-cart-checkout";

export const useCartCheckout = ({
  enrichedItems,
  isAuth,
  email,
  currency,
  rawTotal,
  discount,
  savedMoney,
  vat,
  baseTotalWithVat,
  discountedTotalWithTips,
  activated,
  lang,
  tipsPercent,
}: UseCartCheckoutProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslate();
  const { getConvertedPrice } = usePriceFormatter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [popup, setPopup] = useState<{
    type: "auth" | "success";
    orderNumber?: number;
  } | null>(null);

  const handleCheckout = async () => {
    if (isSubmitting) return;

    if (!isAuth || !email) {
      setPopup({ type: "auth" });
      return;
    }

    const idempotencyKey = generateUUID();
    const tipsAmount = Math.round(discountedTotalWithTips - baseTotalWithVat);
    const isRub = currency === "rub";
    const toUsd = (amount: number) =>
      getConvertedPrice({ price_rub: amount }).current;

    const orderItems = enrichedItems.map((item) => {
      const converted = getConvertedPrice({
        price_rub: item.price_rub,
        price_usd: item.price_usd,
      });

      return {
        id: item.id,
        size: item.size,
        name_ru: item.name_ru || item.name,
        name_en: item.name_en || item.name,
        price_rub: item.price_rub,
        price_usd: isRub ? item.price_usd : converted.current,
        count: item.count,
        image: item.image,
      };
    });

    setIsSubmitting(true);
    try {
      const result = await createOrder({
        email,
        items: orderItems,
        rawTotal: isRub ? rawTotal : toUsd(rawTotal),
        discount,
        savedMoney: isRub ? savedMoney : toUsd(savedMoney),
        vat: isRub ? vat : toUsd(vat),
        tips: isRub ? tipsAmount : toUsd(tipsAmount),
        tipsPercent: tipsPercent * 100,
        finalTotal: isRub
          ? discountedTotalWithTips
          : toUsd(discountedTotalWithTips),
        activated,
        lang,
        currency,
        idempotencyKey,
      });

      if (result.success) {
        dispatch(clearItems());
        dispatch(clearTips());
        setPopup({ type: "success", orderNumber: result.orderNumber });
      } else {
        console.error("Order Error:", result.error);
        if (result.error === "USER_NOT_FOUND") {
          toast.error(t.toastTr.userNotFound || "User not found");
        } else {
          toast.error(
            t.toastTr.dataLoadError || "Order failed. Please try again.",
          );
        }
      }
    } catch (err) {
      console.error("Error:", err);
      toast.error(t.toastTr.dataLoadError || "Unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return { isSubmitting, popup, setPopup, handleCheckout };
};
