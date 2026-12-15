import { CartItem } from "@/types/product/item";
import { EnrichedCartItem } from "@/types/components/product/cart-page";

export interface UseCartSidebarProps {
  items: CartItem[];
  activated: string[];
  tipsPercent: number;
  isHydrated: boolean;
  sessionStatus: string;
  isUserDataLoaded: boolean;
  lang: "ru" | "en";
}

export interface UseCartSidebarReturn {
  effectiveItems: EnrichedCartItem[];
  showSkeletons: boolean;
  skeletonCount: number;
  totalCount: number;
  rawTotal: number;
  discountedTotal: number;
  rawTotalFormatted: any;
  discountedTotalFormatted: any;
  isCartNavigating: boolean;
  handleCheckoutClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}
