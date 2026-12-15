import { EnrichedCartItem } from "@/types/components/product/cart-page";
import { CurrencyCode } from "../components/common/currency";
import { CartItem } from "@/types/product/item";

export interface UseCartCheckoutProps {
  items: CartItem[];
  enrichedItems: EnrichedCartItem[];
  isAuth: boolean;
  email: string | null;
  currency: CurrencyCode;
  rawTotal: number;
  discount: number;
  savedMoney: number;
  vat: number;
  baseTotalWithVat: number;
  discountedTotalWithTips: number;
  activated: string[];
  lang: "ru" | "en";
  tipsPercent: number;
}
