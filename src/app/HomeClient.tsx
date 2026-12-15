"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

import { useTranslate } from "@/hooks/app/useTranslate";
import { useHomeUrlSync } from "@/hooks/home/useHomeUrlSync";
import { useHomeSorting } from "@/hooks/home/useHomeSorting";
import { useDisplayedItems } from "@/hooks/home/useDisplayedItems";
import { useHomePagination } from "@/hooks/home/useHomePagination";
import { useProductLoader } from "@/hooks/product/useProductLoader";
import { useHomeInitialization } from "@/hooks/home/useHomeInitialization";

import HomeContent from "@/components/home/HomeContent";
import HeroSection from "@/components/layout/HeroSection/HeroSection";

import LoadingSpinner from "@/UI/loaders/LoadingSpinner";

import { ITEMS_PER_PAGE } from "@/constants/home/home";
import { categories } from "@/constants/user/categories";

import type { CategoryKey } from "@/types/product/category";

import "@/styles/home.scss";

const HomeClient = () => {
  const foodSectionRef = useRef<HTMLElement>(null);
  const lastQueryKeyRef = useRef<string>("");

  const [isProductNavigating, setIsProductNavigating] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const { activeIndex } = useSelector((state: RootState) => state.category);
  const { ratings, favorites, sort } = useSelector(
    (state: RootState) => state.productMeta,
  );
  const isRehydrated = useSelector(
    (state: RootState & { _persist?: { rehydrated?: boolean } }) =>
      state._persist?.rehydrated ?? false,
  );

  const favoritesRef = useRef(favorites);
  favoritesRef.current = favorites;

  const { t } = useTranslate();

  const categoryKey = categories[activeIndex]?.key as CategoryKey | undefined;
  const isFavoritesMode = sort.by === "favorites";

  const { baseDisplayedItems, uiPhase, loadProducts, resetProducts } =
    useProductLoader();

  const { displayedItems, handleRemoveFromFavorites } = useDisplayedItems({
    baseDisplayedItems,
    uiPhase,
    sort,
    ratings,
    favorites,
  });

  const {
    currentPage,
    displayedPage,
    paginationPhase,
    setPaginationPhase,
    resetPageImmediately,
    handlePageChange,
    handleExitComplete,
    handleEnterComplete,
  } = useHomePagination(foodSectionRef);

  const { handleSortChange } = useHomeSorting(
    sort,
    foodSectionRef,
    resetPageImmediately,
  );

  const totalPages = Math.ceil(displayedItems.length / ITEMS_PER_PAGE);

  useHomeUrlSync({
    categoryKey,
    searchValue,
    isRehydrated,
    currentPage,
    totalPages,
    setPaginationPhase,
  });

  useHomeInitialization({
    setIsProductNavigating,
    setPaginationPhase,
    sortBy: sort.by,
    sortDir: sort.dir,
  });

  const handleSearchValueChange = useCallback(
    (nextValue: string) => {
      if (nextValue.trim() !== "" && sort.by === "favorites") {
        handleSortChange({ by: "default", dir: "desc" });
      }
      setSearchValue(nextValue);
    },
    [sort.by, handleSortChange],
  );

  const paginatedItems = useMemo(() => {
    if (searchValue.trim() || isFavoritesMode) return displayedItems;
    const startIndex = (displayedPage - 1) * ITEMS_PER_PAGE;
    return displayedItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [displayedItems, displayedPage, searchValue, isFavoritesMode]);

  const currentQueryKey = isFavoritesMode
    ? "mode:favorites"
    : `cat:${categoryKey ?? ""}|search:${searchValue}`;

  // Загружаем все избранные товары по ID или товары текущей категории / поискового запроса
  useEffect(() => {
    if (!categoryKey) return;
    if (isFavoritesMode && searchValue.trim() !== "") return;
    if (lastQueryKeyRef.current === currentQueryKey) return;

    lastQueryKeyRef.current = currentQueryKey;

    const load = async () => {
      try {
        if (isFavoritesMode) {
          await loadProducts(undefined, undefined, favoritesRef.current);
        } else {
          await loadProducts(categoryKey, searchValue);
        }
      } catch (e) {
        console.error("Load error:", e);
        resetProducts();
      }
    };

    load();
  }, [
    categoryKey,
    searchValue,
    isFavoritesMode,
    currentQueryKey,
    loadProducts,
    resetProducts,
  ]);

  const isPendingQueryChange =
    Boolean(categoryKey) &&
    !(isFavoritesMode && searchValue.trim() !== "") &&
    lastQueryKeyRef.current !== currentQueryKey;

  const effectiveUiPhase = isPendingQueryChange ? "loading" : uiPhase;
  const showOverlay = effectiveUiPhase === "loading";

  return (
    <>
      <HeroSection />
      <HomeContent
        displayedItems={paginatedItems}
        uiPhase={effectiveUiPhase}
        sortBy={sort.by}
        sortDir={sort.dir}
        nothingFoundText={t.product.nothingFound}
        searchValue={searchValue}
        isSearchOpen={isSearchOpen}
        setSearchValue={handleSearchValueChange}
        onSearchToggle={setIsSearchOpen}
        onRemoveFromFavorites={handleRemoveFromFavorites}
        handleSortChange={handleSortChange}
        isProductNavigating={isProductNavigating}
        onProductNavigate={() => setIsProductNavigating(true)}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        sectionRef={foodSectionRef}
        paginationPhase={paginationPhase}
        onExitComplete={handleExitComplete}
        onEnterComplete={handleEnterComplete}
        currentPage={displayedPage}
      />
      {showOverlay && (
        <>
          <div className="overlay-loading" />
          <div className="overlay-spinner">
            <LoadingSpinner />
          </div>
        </>
      )}
    </>
  );
};

export default HomeClient;
