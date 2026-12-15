import { Item } from "@/types/product/item";
import { SortBy, SortDir } from "@/types/product/sort";
import { UIPhase } from "@/types/hooks/use-product-loader";

export interface UseDisplayedItemsProps {
  baseDisplayedItems: Item[];
  uiPhase: UIPhase;
  sort: { by: SortBy; dir: SortDir };
  ratings: Record<string, number>;
  favorites: string[];
}
