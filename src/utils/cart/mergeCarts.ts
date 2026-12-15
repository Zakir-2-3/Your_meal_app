import type { CartItem } from "@/types/product/item";

const MAX_CART_ITEM_COUNT = 99;

export const mergeCarts = (
  dbCart: CartItem[],
  localCart: CartItem[],
): CartItem[] => {
  const mergedMap = new Map<string, CartItem>();

  for (const item of dbCart) {
    const key = item.instanceId || String(item.id);
    mergedMap.set(key, {
      ...item,
      id: String(item.id),
      instanceId: key,
      count: item.count ?? 1,
    });
  }

  for (const item of localCart) {
    const key = item.instanceId || String(item.id);
    const existing = mergedMap.get(key);

    if (existing) {
      mergedMap.set(key, {
        ...existing,
        ...item,
        id: String(item.id),
        instanceId: key,
        count: Math.min(
          (existing.count || 0) + (item.count || 0),
          MAX_CART_ITEM_COUNT,
        ),
      });
    } else {
      mergedMap.set(key, {
        ...item,
        id: String(item.id),
        instanceId: key,
        count: item.count ?? 1,
      });
    }
  }

  return Array.from(mergedMap.values());
};
