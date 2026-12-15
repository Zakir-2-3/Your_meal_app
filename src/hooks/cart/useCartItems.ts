import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

import { useTranslate } from "@/hooks/app/useTranslate";

import { enrichCartItems } from "@/utils/cart/enrichCartItems";
import { getDiscountLabels } from "@/utils/cart/getDiscountLabels";
import { calculateCartTotals } from "@/utils/cart/calculateCartTotals";

import { supabase } from "@/lib/supabase/supabaseClient";

import { CartItem } from "@/types/product/item";
import {
  CartProductDetails,
  UseCartItemsReturn,
} from "@/types/hooks/cart-items";

export const useCartItems = (
  items: CartItem[],
  activated: string[],
  tipsPercent: number,
  lang: "ru" | "en",
): UseCartItemsReturn => {
  const { t } = useTranslate();

  const [productMap, setProductMap] = useState<Map<string, CartProductDetails>>(
    new Map(),
  );
  const [isLoading, setIsLoading] = useState(true);

  const errorToastShown = useRef(false);
  const hasFetchedRef = useRef(false);
  const productMapRef = useRef(productMap);
  productMapRef.current = productMap;

  const missingIdsString = items
    .filter((item) => item.price_rub === undefined)
    .map((item) => String(item.id))
    .sort()
    .join(",");

  const { enrichedItems, rawTotal, rawTotalUSD } = useMemo(
    () => enrichCartItems({ items, productMap, lang }),
    [items, productMap, lang],
  );

  const totals = useMemo(
    () =>
      calculateCartTotals({
        rawTotal,
        rawTotalUSD,
        activated,
        tipsPercent,
      }),
    [rawTotal, rawTotalUSD, activated, tipsPercent],
  );

  const discountLabels = useMemo(
    () => getDiscountLabels(activated, rawTotal),
    [activated, rawTotal],
  );

  // Догружаем актуальные данные для позиций корзины, у которых не заполнена цена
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

  return {
    enrichedItems,
    isLoading,
    rawTotal,
    rawTotalUSD,
    discountLabels,
    ...totals,
  };
};
