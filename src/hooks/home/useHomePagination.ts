import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { PaginationPhase } from "@/types/components/home/pagination-phase";

export const useHomePagination = (
  foodSectionRef: RefObject<HTMLElement | null>,
) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const urlPage = searchParams.get("page");
  const urlPageNum = urlPage ? parseInt(urlPage, 10) : 1;
  const currentPage =
    Number.isNaN(urlPageNum) || urlPageNum < 1 ? 1 : urlPageNum;

  const [displayedPage, setDisplayedPage] = useState(currentPage);
  const [paginationPhase, setPaginationPhase] =
    useState<PaginationPhase>("idle");

  // Храним целевую страницу, пока router.push асинхронно обновляет searchParams
  const pendingPageRef = useRef<number | null>(null);

  const updatePageUrl = useCallback(
    (page: number) => {
      const params = new URLSearchParams(window.location.search);
      if (page === 1) {
        params.delete("page");
      } else {
        params.set("page", page.toString());
      }

      const queryString = params.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  // Мгновенный сброс на первую страницу (при смене сортировки, категории или поиска)
  const resetPageImmediately = useCallback(() => {
    pendingPageRef.current = 1;
    setDisplayedPage(1);
    setPaginationPhase("idle");
  }, []);

  const handlePageChange = useCallback(
    (page: number) => {
      if (paginationPhase !== "idle" || page === displayedPage) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      pendingPageRef.current = page;

      if (prefersReducedMotion) {
        updatePageUrl(page);
        setDisplayedPage(page);
        foodSectionRef.current?.scrollIntoView({
          behavior: "auto",
          block: "start",
        });
        return;
      }

      setPaginationPhase("exiting");
      foodSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    [paginationPhase, displayedPage, updatePageUrl, foodSectionRef],
  );

  const handleExitComplete = useCallback(() => {
    if (pendingPageRef.current === null) return;

    const targetPage = pendingPageRef.current;

    updatePageUrl(targetPage);
    setDisplayedPage(targetPage);
    setPaginationPhase("entering");
  }, [updatePageUrl]);

  const handleEnterComplete = useCallback(() => {
    setPaginationPhase("idle");
  }, []);

  // Синхронизируем displayedPage с URL только при внешней навигации кнопки Назад/Вперёд
  useEffect(() => {
    if (pendingPageRef.current !== null) {
      if (currentPage === pendingPageRef.current) {
        pendingPageRef.current = null;
      }
      return;
    }

    if (currentPage !== displayedPage) {
      setDisplayedPage(currentPage);
      setPaginationPhase("idle");
    }
  }, [currentPage, displayedPage]);

  return {
    currentPage,
    displayedPage,
    paginationPhase,
    setPaginationPhase,
    resetPageImmediately,
    handlePageChange,
    handleExitComplete,
    handleEnterComplete,
  };
};
