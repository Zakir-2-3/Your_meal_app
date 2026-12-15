import { Item } from "@/types/product/item";
import { UIItem } from "@/types/utils/insert-sorted";
import { SortBy, SortDir } from "@/types/product/sort";

const ANIMATION_STEP_SEC = 0.15;

const keyOf = (it: Item) => it.instanceId ?? String(it.id);

function compareForSort(
  a: Item,
  b: Item,
  sort: { by: SortBy; dir: SortDir },
  ratings: Record<string, number>,
  favorites: string[],
) {
  const dirFactor = sort.dir === "asc" ? 1 : -1;

  if (sort.by === "price") {
    const pa = Number(a.price_rub) || 0;
    const pb = Number(b.price_rub) || 0;
    if (pa !== pb) return (pa - pb) * dirFactor;
    return Number(keyOf(a)) - Number(keyOf(b));
  }

  if (sort.by === "rating") {
    const ra = ratings[keyOf(a)] ?? 0;
    const rb = ratings[keyOf(b)] ?? 0;
    if (ra !== rb) return (ra - rb) * dirFactor;
    return Number(keyOf(a)) - Number(keyOf(b));
  }

  if (sort.by === "favorites") {
    const aFav = favorites.includes(keyOf(a));
    const bFav = favorites.includes(keyOf(b));
    if (aFav !== bFav) return (aFav ? -1 : 1) * dirFactor;
    return Number(keyOf(a)) - Number(keyOf(b));
  }

  return Number(keyOf(a)) - Number(keyOf(b));
}

export function sortItemsWithAnimation(
  items: Item[],
  sort: { by: SortBy; dir: SortDir },
  ratings: Record<string, number>,
  favorites: string[],
): UIItem[] {
  if (!items || items.length === 0) return [];

  if (sort.by === "default") {
    return items as UIItem[];
  }

  let sorted: Item[] = [];

  if (sort.by === "favorites") {
    const favSet = new Set(favorites);
    const favs = items.filter((it) => favSet.has(keyOf(it)));
    sorted = [...favs].sort((a, b) => Number(keyOf(a)) - Number(keyOf(b)));
  } else {
    sorted = [...items].sort((a, b) =>
      compareForSort(a, b, sort, ratings, favorites),
    );
  }

  return sorted.map((item, i) => ({
    ...item,
    _animationDelay: `${i * ANIMATION_STEP_SEC}s`,
    _justAdded: false,
  }));
}
