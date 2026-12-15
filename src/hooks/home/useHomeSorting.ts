import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store/store";
import { setSort } from "@/store/slices/productMetaSlice";

import type { SortBy, SortDir } from "@/types/product/sort";

export const useHomeSorting = (
  sort: { by: SortBy; dir: SortDir },
  foodSectionRef: RefObject<HTMLElement | null>,
  resetPageImmediately: () => void,
) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();

  const targetSortRef = useRef<{ by: SortBy; dir: SortDir } | null>(null);

  const handleSortChange = useCallback(
    (next: { by: SortBy; dir: SortDir }) => {
      targetSortRef.current = next;

      // Синхронно обновляем сортировку и сбрасываем страницу на первую до обновления URL
      dispatch(setSort(next));
      resetPageImmediately();

      const params = new URLSearchParams(window.location.search);
      params.delete("page");

      if (next.by === "default") {
        params.delete("sort");
        params.delete("dir");
      } else {
        params.set("sort", next.by);
        if (next.by === "favorites" || next.dir === "desc") {
          params.delete("dir");
        } else {
          params.set("dir", next.dir);
        }
      }

      const queryString = params.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });

      foodSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    [dispatch, router, pathname, resetPageImmediately, foodSectionRef],
  );

  // Синхронизируем сортировку с URL при навигации браузера, кроме собственных кликов
  useEffect(() => {
    const urlSort = searchParams.get("sort") as SortBy | null;
    const urlDir = searchParams.get("dir") as SortDir | null;
    const newSortBy = urlSort || "default";
    const newSortDir = urlDir || "desc";

    if (targetSortRef.current) {
      if (
        targetSortRef.current.by === newSortBy &&
        targetSortRef.current.dir === newSortDir
      ) {
        targetSortRef.current = null;
      }
      return;
    }

    if (newSortBy !== sort.by || newSortDir !== sort.dir) {
      dispatch(setSort({ by: newSortBy, dir: newSortDir }));
    }
  }, [searchParams, dispatch, sort.by, sort.dir]);

  return { handleSortChange };
};
