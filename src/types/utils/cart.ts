import { CartItem } from "@/types/product/item";

export interface EnrichProps {
  items: CartItem[];
  productMap: Map<string, any>;
  lang: "ru" | "en";
}

export interface CalculateProps {
  rawTotal: number;
  rawTotalUSD: number;
  activated: string[];
  tipsPercent: number;
}
