import { EnrichedCartItem } from "@/types/hooks/cart-items";
import { EnrichProps } from "@/types/utils/cart";

export const enrichCartItems = ({ items, productMap, lang }: EnrichProps) => {
  let total = 0;
  let totalUSD = 0;

  const enriched = items.map((item) => {
    const dbProduct = productMap.get(String(item.id));

    const price_rub = item.price_rub ?? dbProduct?.price_rub ?? 0;
    const price_usd = item.price_usd ?? dbProduct?.price_usd ?? 0;
    const name_ru = item.name_ru ?? dbProduct?.name_ru ?? "";
    const name_en = item.name_en ?? dbProduct?.name_en ?? "";
    const image = item.image ?? dbProduct?.image ?? "";
    const size = item.size ?? dbProduct?.size ?? 0;

    const name = lang === "ru" ? name_ru : name_en;
    const count = item.count ?? 0;

    total += price_rub * count;
    totalUSD += price_usd * count;

    return {
      id: String(item.id),
      instanceId: item.instanceId ?? String(item.id),
      name,
      name_ru,
      name_en,
      image,
      size,
      count,
      price_rub,
      price_usd,
    } satisfies EnrichedCartItem;
  });

  return { enrichedItems: enriched, rawTotal: total, rawTotalUSD: totalUSD };
};
