"use client";

import { AnimatedCard } from "./AnimatedCard";

import { useImagesPreloaded } from "@/hooks/product/useImagesPreloaded";

import FoodCardSkeleton from "@/ui/skeletons/FoodCardSkeleton";

import type { ProductGridProps } from "@/types/components/product/product-grid";

const SKELETON_COUNT = 6;

export const ProductGrid = ({
  items,
  uiPhase,
  sortBy,
  sortDir,
  nothingFoundText,
  onRemoveFromFavorites,
  isProductNavigating,
  onProductNavigate,
  paginationPhase,
  onExitComplete,
  onEnterComplete,
}: ProductGridProps) => {
  const allImagesReady = useImagesPreloaded(items);

  // Составной ключ сбрасывает DOM-узел сетки и перезапускает CSS-анимации при смене сортировки
  const containerKey = `${sortBy}-${sortDir}`;

  const skeletonsView = (
    <div className="food-section__wrapper">
      {Array.from({ length: SKELETON_COUNT }, (_, i) => (
        <FoodCardSkeleton key={i} />
      ))}
    </div>
  );

  const emptyView = (
    <p className="food-section__empty">
      <b>¯\_(ツ)_/¯</b>
      <br /> {nothingFoundText}
    </p>
  );

  if (uiPhase === "idle" || uiPhase === "loading") return skeletonsView;
  if (uiPhase === "empty" || items.length === 0) return emptyView;

  return (
    <div key={containerKey} className="food-section__wrapper">
      {items.map((obj, idx) => (
        <AnimatedCard
          key={obj.instanceId ?? String(obj.id)}
          obj={obj}
          idx={idx}
          totalItems={items.length}
          phase={paginationPhase}
          sortBy={sortBy}
          allImagesReady={allImagesReady}
          onRemoveFromFavorites={onRemoveFromFavorites}
          isProductNavigating={isProductNavigating}
          onProductNavigate={onProductNavigate}
          onExitComplete={onExitComplete}
          onEnterComplete={onEnterComplete}
        />
      ))}
    </div>
  );
};
