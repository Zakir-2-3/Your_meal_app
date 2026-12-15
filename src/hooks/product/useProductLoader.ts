import { useCallback, useRef, useState } from "react";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import { setManyRatings } from "@/store/slices/productMetaSlice";

import { supabase } from "@/lib/supabase/supabaseClient";

import { translations } from "@/i18n/translations";

import type {
  UIPhase,
  UseProductLoaderReturn,
} from "@/types/hooks/use-product-loader";
import type { Item } from "@/types/product/item";
import type { CategoryKey } from "@/types/product/category";

export const useProductLoader = (): UseProductLoaderReturn => {
  const dispatch = useDispatch<AppDispatch>();

  const { isAuth } = useSelector((state: RootState) => state.user);
  const { ratings } = useSelector((state: RootState) => state.productMeta);

  const [originalItems, setOriginalItems] = useState<Item[]>([]);
  const [baseDisplayedItems, setBaseDisplayedItems] = useState<Item[]>([]);
  const [uiPhase, setUiPhase] = useState<UIPhase>("idle");

  const hasLoadedRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const updateBaseDisplayedItems = useCallback(
    (updater: (prev: Item[]) => Item[]) => {
      setBaseDisplayedItems(updater);
    },
    [],
  );

  const loadProducts = useCallback(
    async (
      categoryKey?: CategoryKey,
      searchValue?: string,
      favoriteIds?: string[],
    ) => {
      if (
        hasLoadedRef.current &&
        originalItems.length > 0 &&
        !searchValue &&
        !favoriteIds &&
        !categoryKey
      ) {
        return;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      // Если открыт режим избранного и список пуст — сразу показываем пустое состояние без запроса
      if (favoriteIds && favoriteIds.length === 0) {
        setOriginalItems([]);
        setBaseDisplayedItems([]);
        setUiPhase("empty");
        hasLoadedRef.current = true;
        return;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setUiPhase("loading");

      try {
        let query = supabase
          .from("products")
          .select("*")
          .order("id", { ascending: true });

        if (favoriteIds) {
          query = query.in("id", favoriteIds);
        } else if (searchValue) {
          query = query.or(
            `name_ru.ilike.%${searchValue}%,name_en.ilike.%${searchValue}%`,
          );
        } else if (categoryKey) {
          const categoryName = translations.ru.categories[categoryKey];
          query = query.eq("category", categoryName);
        }

        const { data, error } = await query.abortSignal(controller.signal);

        if (error) throw error;
        if (controller.signal.aborted) return;

        const prepared = (data as Item[]).map((it) => ({
          ...it,
          instanceId: String(it.id),
        }));

        setOriginalItems(prepared);
        setBaseDisplayedItems(prepared);
        setUiPhase(prepared.length ? "ready" : "empty");
        hasLoadedRef.current = true;

        // Задаём стартовый рейтинг 3–5 товарам, у которых ещё нет оценки, и сохраняем в БД
        const patch: Record<string, number> = {};
        for (const it of prepared) {
          if (ratings[it.instanceId!] == null) {
            const newRating = Math.floor(Math.random() * 3) + 3;
            patch[it.instanceId!] = newRating;
          }
        }

        if (Object.keys(patch).length) {
          dispatch(setManyRatings(patch));

          if (isAuth) {
            try {
              const email = (await import("@/store/store")).store.getState()
                .user.email;
              if (email) {
                await fetch("/api/user/sync-ratings", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email, ratings: patch }),
                });
              }
            } catch (err) {
              console.error("Failed to sync ratings with DB:", err);
            }
          }
        }
      } catch (e) {
        const err = e as { name?: string; message?: string };
        if (
          controller.signal.aborted ||
          err?.name === "AbortError" ||
          err?.message === "Fetch aborted"
        ) {
          return;
        }
        console.error("Error loading goods:", e);
        setUiPhase("empty");
        hasLoadedRef.current = true;
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    },
    [dispatch, isAuth, ratings, originalItems.length],
  );

  const resetProducts = useCallback(() => {
    hasLoadedRef.current = false;
    setOriginalItems([]);
    setBaseDisplayedItems([]);
    setUiPhase("idle");
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  return {
    originalItems,
    baseDisplayedItems,
    uiPhase,
    loadProducts,
    resetProducts,
    updateBaseDisplayedItems,
  };
};
