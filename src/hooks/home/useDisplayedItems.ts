import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { sortItemsWithAnimation } from "@/utils/cart/insertSorted";

import type { UseDisplayedItemsProps } from "@/types/hooks/use-displayed-items";
import type { UIItem } from "@/types/utils/insert-sorted";

const buildSortedItems = ({
  baseDisplayedItems,
  sort,
  ratings,
  favorites,
}: Omit<UseDisplayedItemsProps, "uiPhase">): UIItem[] => {
  if (sort.by === "favorites") {
    const favSet = new Set(favorites);
    const favItems = baseDisplayedItems.filter((it) =>
      favSet.has(it.instanceId!),
    );
    return favItems.length === 0
      ? []
      : sortItemsWithAnimation(favItems, sort, ratings, favorites);
  }

  if (sort.by === "default") {
    return baseDisplayedItems.map((item) => ({
      ...item,
      _justAdded: false,
    }));
  }

  return sortItemsWithAnimation(baseDisplayedItems, sort, ratings, favorites);
};

export const useDisplayedItems = ({
  baseDisplayedItems,
  uiPhase,
  sort,
  ratings,
  favorites,
}: UseDisplayedItemsProps) => {
  const [removedFavoriteIds, setRemovedFavoriteIds] = useState<string[]>([]);

  const favoritesRef = useRef(favorites);
  const ratingsRef = useRef(ratings);
  favoritesRef.current = favorites;
  ratingsRef.current = ratings;

  // Сбрасываем локально скрытые карточки при смене сортировки или загрузке нового списка
  useEffect(() => {
    setRemovedFavoriteIds([]);
  }, [baseDisplayedItems, sort.by, sort.dir]);

  const handleRemoveFromFavorites = useCallback((instanceId: string) => {
    setRemovedFavoriteIds((prev) =>
      prev.includes(instanceId) ? prev : [...prev, instanceId],
    );
  }, []);

  // Вычисляем итоговый список синхронно в момент рендера, исключая задержку на 1 кадр
  const displayedItems = useMemo(() => {
    if (uiPhase !== "ready") return [];

    const sorted = buildSortedItems({
      baseDisplayedItems,
      sort,
      ratings: ratingsRef.current,
      favorites: favoritesRef.current,
    });

    if (removedFavoriteIds.length === 0) return sorted;

    const removedSet = new Set(removedFavoriteIds);
    return sorted.filter((item) => !removedSet.has(item.instanceId!));
  }, [uiPhase, baseDisplayedItems, sort, removedFavoriteIds]);

  return { displayedItems, handleRemoveFromFavorites };
};
