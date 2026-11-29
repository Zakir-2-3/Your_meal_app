"use client";

import { useState, useEffect, useMemo, useRef } from "react";

import { toast } from "react-toastify";

import { useTranslate } from "../app/useTranslate";

import { supabase } from "@/lib/supabase/supabaseClient";

import { getDiscountedPrice } from "@/utils/cart/getDiscountedPrice";

import { DEFAULT_PROMOS } from "@/constants/user/defaults";

import { CartItem } from "@/types/product/item";
import { EnrichedCartItem, UseCartItemsReturn } from "@/types/hooks/cart-items";

export const useCartItems = (
  items: CartItem[],
  activated: string[],
  tipsPercent: number,
  lang: "ru" | "en",
): UseCartItemsReturn => {
  const [productMap, setProductMap] = useState<
    Map<
      string,
      {
        price_rub: number;
        price_usd: number;
        name_ru: string;
        name_en: string;
        image: string;
        size: number;
      }
    >
  >(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslate();
  const errorToastShown = useRef(false);
  const hasFetchedRef = useRef(false);

  const productMapRef = useRef(productMap);
  productMapRef.current = productMap;

  const missingIdsString = items
    .filter((item) => item.price_rub === undefined)
    .map((item) => String(item.id))
    .sort()
    .join(",");

  useEffect(() => {
    if (items.length === 0) {
      setProductMap(new Map());
      setIsLoading(false);
      return;
    }

    const fetchProducts = async () => {
      const missingIds = missingIdsString ? missingIdsString.split(",") : [];

      const idsToFetch = missingIds.filter(
        (id) => !productMapRef.current.has(id),
      );

      // Если все данные уже есть в памяти, ничего не грузим
      if (idsToFetch.length === 0) {
        if (!hasFetchedRef.current) {
          setIsLoading(false);
          hasFetchedRef.current = true;
        }
        return;
      }

      const isInitialLoad = !hasFetchedRef.current;
      if (isInitialLoad) setIsLoading(true);

      try {
        const { data, error } = await supabase
          .from("products")
          .select("id, price_rub, price_usd, name_ru, name_en, image, size")
          .in("id", idsToFetch);

        if (error) throw error;

        // Обновляем карту только если реально пришли новые данные
        if (data && data.length > 0) {
          setProductMap((prevMap) => {
            const newMap = new Map(prevMap);
            data.forEach((product) => {
              newMap.set(String(product.id), {
                price_rub: product.price_rub,
                price_usd: product.price_usd ?? 0,
                name_ru: product.name_ru,
                name_en: product.name_en,
                image: product.image,
                size: product.size,
              });
            });
            return newMap;
          });
        }
        errorToastShown.current = false;
      } catch (error) {
        console.error("Failed to load products for cart", error);
        if (!errorToastShown.current) {
          toast.error(t.toastTr.dataLoadError);
          errorToastShown.current = true;
        }
      } finally {
        if (isInitialLoad) setIsLoading(false);
        hasFetchedRef.current = true;
      }
    };

    fetchProducts();
  }, [missingIdsString, items.length, t]);

  const roundUp = (num: number) => Math.round(num);

  const { enrichedItems, rawTotal, rawTotalUSD } = useMemo(() => {
    let total = 0;
    let totalUSD = 0;

    const enriched = items.map((item) => {
      const dbProduct = productMap.get(String(item.id));

      const price_rub = item.price_rub ?? dbProduct?.price_rub ?? 0;
      const price_usd = item.price_usd ?? dbProduct?.price_usd ?? 0;
      const name_ru = item.name_ru ?? dbProduct?.name_ru ?? "";
      const name_en = item.name_en ?? dbProduct?.name_en ?? "";
      const image = item.image ?? dbProduct?.image ?? "";
      const size = item.size ?? dbProduct?.size ?? 0;

      const name = lang === "ru" ? name_ru : name_en;
      const count = item.count ?? 0;

      total += price_rub * count;
      totalUSD += price_usd * count;

      return {
        id: String(item.id),
        instanceId: item.instanceId ?? String(item.id),
        name,
        name_ru,
        name_en,
        image,
        size,
        count,
        price_rub,
        price_usd,
      } satisfies EnrichedCartItem;
    });

    return { enrichedItems: enriched, rawTotal: total, rawTotalUSD: totalUSD };
  }, [items, productMap, lang]);

  const { discount, hasDiscount } = getDiscountedPrice(activated, rawTotal);
  const discountedTotal = roundUp(rawTotal * (1 - discount / 100));
  const savedMoney = rawTotal - discountedTotal;

  const discountedTotalUSD = rawTotalUSD * (1 - discount / 100);
  const savedMoneyUSD = rawTotalUSD - discountedTotalUSD;

  const vat = roundUp(discountedTotal * 0.05);
  const baseTotalWithVat = discountedTotal + vat;
  const discountedSelectedTip = roundUp(baseTotalWithVat * tipsPercent);
  const discountedTotalWithTips = baseTotalWithVat + discountedSelectedTip;

  const discountLabels = useMemo(() => {
    return activated
      .map((code) => {
        if (DEFAULT_PROMOS.includes(code)) {
          if (code === "PromoFirst10") return "10%";
          if (code === "PromoFrom2020" && rawTotal >= 2000) return "20%";
          return null;
        }
        return code;
      })
      .filter(Boolean) as string[];
  }, [activated, rawTotal]);

  return {
    enrichedItems,
    isLoading,
    rawTotal,
    rawTotalUSD,
    discount,
    hasDiscount,
    discountLabels,
    savedMoney,
    savedMoneyUSD,
    vat,
    baseTotalWithVat,
    discountedTotalWithTips,
    tipsAmount: discountedSelectedTip,
  };
};
