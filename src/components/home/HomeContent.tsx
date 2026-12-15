"use client";

import dynamic from "next/dynamic";

import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

import { useTranslate } from "@/hooks/app/useTranslate";

import { Pagination } from "@/components/ui/Pagination/Pagination";

import type { HomeContentProps } from "@/types/components/home/home-content";
import type { ProductGridProps } from "@/types/components/product/product-grid";
import type { SortBarProps } from "@/types/components/ui/sort-bar";

const CartSidebar = dynamic(
  () => import("@/components/layout/Sidebar/CartSidebar/CartSidebar"),
  {
    ssr: false,
    loading: () => <div className="cart-sidebar" style={{ minHeight: 109 }} />,
  },
);

const FoodCategories = dynamic(
  () => import("@/components/product/FoodCategories/FoodCategories"),
  {
    ssr: false,
    loading: () => <nav className="food-categories" />,
  },
);

const FoodCategoriesSearch = dynamic(
  () =>
    import("@/components/product/FoodCategoriesSearch/FoodCategoriesSearch"),
  {
    ssr: false,
  },
);

const SortBar = dynamic<SortBarProps>(
  () => import("@/components/product/SortBar/SortBar"),
  {
    ssr: false,
    loading: () => <div className="sort-bar" />,
  },
);

const ProductGrid = dynamic<ProductGridProps>(
  () =>
    import("@/components/product/ProductGrid/ProductGrid").then(
      (mod) => mod.ProductGrid,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="food-section__wrapper" style={{ minHeight: 200 }} />
    ),
  },
);

export default function HomeContent({
  displayedItems,
  uiPhase,
  sortBy,
  sortDir,
  nothingFoundText,
  searchValue,
  isSearchOpen,
  setSearchValue,
  onSearchToggle,
  onRemoveFromFavorites,
  handleSortChange,
  isProductNavigating,
  onProductNavigate,
  currentPage,
  totalPages,
  onPageChange,
  sectionRef,
  paginationPhase,
  onExitComplete,
  onEnterComplete,
}: HomeContentProps) {
  const { t } = useTranslate();
  const activeCategoryKey = useSelector(
    (state: RootState) => state.category.activeKey,
  );
  const favoritesLength = useSelector(
    (state: RootState) => state.productMeta.favorites.length,
  );

  const categoryTitle = (t.categories as Record<string, string>)[
    activeCategoryKey
  ];
  const isSearchLoading = uiPhase === "loading" && searchValue.trim() !== "";
  const isCategoriesLocked =
    Boolean(searchValue.trim()) || sortBy === "favorites";

  return (
    <div className="container main-content-wrapper">
      <nav
        className={`food-categories ${isSearchOpen ? "food-categories--search-open" : ""}`}
      >
        <FoodCategories isSearching={isCategoriesLocked} />
        <FoodCategoriesSearch
          setSearchValue={setSearchValue}
          onSearchToggle={onSearchToggle}
          isSearchLoading={isSearchLoading}
        />
      </nav>

      <CartSidebar />

      <section className="food-section" ref={sectionRef}>
        <h2 className="food-section__title">{categoryTitle}</h2>
        <SortBar by={sortBy} dir={sortDir} onChange={handleSortChange} />
        <ProductGrid
          items={displayedItems}
          uiPhase={uiPhase}
          sortBy={sortBy}
          sortDir={sortDir}
          nothingFoundText={nothingFoundText}
          onRemoveFromFavorites={onRemoveFromFavorites}
          favoritesCount={favoritesLength}
          isProductNavigating={isProductNavigating}
          onProductNavigate={onProductNavigate}
          paginationPhase={paginationPhase}
          onExitComplete={onExitComplete}
          onEnterComplete={onEnterComplete}
        />

        {uiPhase === "ready" &&
          displayedItems.length > 0 &&
          !searchValue &&
          sortBy !== "favorites" && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          )}
      </section>
    </div>
  );
}
