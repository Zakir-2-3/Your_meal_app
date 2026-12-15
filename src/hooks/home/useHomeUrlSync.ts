import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

import type { UseHomeUrlSyncProps } from "@/types/hooks/use-home-url-sync";

export const useHomeUrlSync = ({
  categoryKey,
  searchValue,
  isRehydrated,
  currentPage,
  totalPages,
  setPaginationPhase,
}: UseHomeUrlSyncProps) => {
  const pathname = usePathname();
  const router = useRouter();

  const prevCategorySearchRef = useRef<{
    categoryKey: string | undefined;
    searchValue: string;
  } | null>(null);

  const resetToFirstPage = useCallback(() => {
    setPaginationPhase("idle");

    const params = new URLSearchParams(window.location.search);
    if (!params.has("page")) return;

    params.delete("page");
    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  }, [pathname, setPaginationPhase, router]);

  // Сбрасываем на первую страницу только при реальной смене категории или поискового запроса
  useEffect(() => {
    if (!isRehydrated) return;

    if (prevCategorySearchRef.current === null) {
      prevCategorySearchRef.current = { categoryKey, searchValue };
      return;
    }

    const prev = prevCategorySearchRef.current;
    prevCategorySearchRef.current = { categoryKey, searchValue };

    if (prev.categoryKey === categoryKey && prev.searchValue === searchValue) {
      return;
    }

    resetToFirstPage();
  }, [categoryKey, searchValue, isRehydrated, resetToFirstPage]);

  // Сбрасываем на первую страницу, если текущий номер страницы оказался больше доступного количества
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      resetToFirstPage();
    }
  }, [currentPage, totalPages, resetToFirstPage]);
};
