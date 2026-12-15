"use client";

import { useRef } from "react";
import type { AnimationEvent, CSSProperties } from "react";

import FoodCard from "@/components/product/FoodCard/FoodCard";

import type { AnimatedCardProps } from "@/types/components/product/product-grid";

const ENTER_STAGGER = 0.15;

export const AnimatedCard = ({
  obj,
  idx,
  totalItems,
  phase,
  sortBy,
  allImagesReady,
  onRemoveFromFavorites,
  isProductNavigating,
  onProductNavigate,
  onExitComplete,
  onEnterComplete,
}: AnimatedCardProps) => {
  const hasEnteredRef = useRef(false);

  if (phase === "entering") {
    hasEnteredRef.current = true;
  }

  const iid = obj.instanceId ?? String(obj.id);
  const isJustAdded = Boolean(obj._justAdded);
  const isFast = sortBy === "price" || sortBy === "rating";

  let className = "food-card-animated-wrapper";
  let style: CSSProperties | undefined;
  let delayMs = 0;

  // Вычисляем модификатор класса и задержку каскадной анимации в зависимости от фазы сетки
  if (phase === "exiting") {
    className += " food-card-animated-wrapper--exiting";
    delayMs = 0;
    style = { animationDelay: "0s" };
  } else if (phase === "entering") {
    className += " food-card-animated-wrapper--entering";
    delayMs = idx * ENTER_STAGGER * 1000;
    style = { animationDelay: `${idx * ENTER_STAGGER}s` };
  } else if (hasEnteredRef.current) {
    // Карточка уже отыграла входную анимацию — пропускаем повторный запуск после пагинации
  } else if (isJustAdded) {
    className += isFast
      ? " food-card-just-added-fast"
      : " food-card-just-added";

    const parsedDelay = parseFloat(obj._animationDelay ?? "0");
    delayMs = Number.isFinite(parsedDelay) ? parsedDelay * 1000 : 0;
    style = { animationDelay: `${parsedDelay}s` };
  } else {
    className += " food-card-animated-wrapper--mount";
    delayMs = idx * ENTER_STAGGER * 1000;
    style = { animationDelay: `${idx * ENTER_STAGGER}s` };
  }

  // Сигнализируем родителю об окончании фазы анимации, когда отработала последняя карточка в списке
  const handleEnd = (e: AnimationEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || idx !== totalItems - 1) return;

    if (phase === "exiting" && e.animationName === "fadeOut") {
      onExitComplete?.();
    } else if (phase === "entering" && e.animationName === "fadeInOnly") {
      onEnterComplete?.();
    }
  };

  return (
    <div className={className} style={style} onAnimationEnd={handleEnd}>
      <FoodCard
        {...obj}
        id={Number(obj.id)}
        instanceId={iid}
        isFavoritesMode={sortBy === "favorites"}
        revealDelay={delayMs}
        allImagesReady={allImagesReady}
        onRemoveFromFavorites={onRemoveFromFavorites}
        isProductNavigating={isProductNavigating}
        onNavigate={onProductNavigate}
      />
    </div>
  );
};
