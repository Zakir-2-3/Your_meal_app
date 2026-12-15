import { MouseEvent, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { useCartItems } from "@/hooks/cart/useCartItems";
import { usePriceFormatter } from "@/hooks/cart/usePriceFormatter";

import {
  UseCartSidebarProps,
  UseCartSidebarReturn,
} from "@/types/hooks/use-cart-sidebar";

export const useCartSidebar = ({
  items,
  activated,
  tipsPercent,
  isHydrated,
  sessionStatus,
  isUserDataLoaded,
  lang,
}: UseCartSidebarProps): UseCartSidebarReturn => {
  const pathname = usePathname();
  const { getConvertedPrice } = usePriceFormatter();
  const {
    enrichedItems,
    isLoading: cartLoading,
    rawTotal,
    rawTotalUSD,
    savedMoney,
    savedMoneyUSD,
  } = useCartItems(items, activated, tipsPercent, lang);

  const [isCartNavigating, setIsCartNavigating] = useState(false);

  // Пока профиль пользователя не догрузился, не показываем старые позиции корзины
  const effectiveItems = !isUserDataLoaded ? [] : enrichedItems;

  const showSkeletons =
    !isHydrated ||
    sessionStatus === "loading" ||
    !isUserDataLoaded ||
    cartLoading;

  // Определяем число скелетонов 1-3 по сохранённому до логина счётчику или текущей корзине
  let skeletonCount = 1;
  if (showSkeletons) {
    const preLoginCount = sessionStorage.getItem("preLoginCartCount");
    if (preLoginCount !== null) {
      skeletonCount = Math.min(Math.max(parseInt(preLoginCount, 10), 1), 3);
    } else {
      skeletonCount = Math.min(Math.max(items.length, 1), 3);
    }
  }

  const discountedTotal = rawTotal - savedMoney;
  const discountedTotalUSD = rawTotalUSD - savedMoneyUSD;

  const rawTotalFormatted = getConvertedPrice({
    price_rub: rawTotal,
    price_usd: rawTotalUSD,
  });
  const discountedTotalFormatted = getConvertedPrice({
    price_rub: discountedTotal,
    price_usd: discountedTotalUSD,
  });

  const totalCount = effectiveItems.reduce(
    (sum, item) => sum + (item.count ?? 0),
    0,
  );

  const handleCheckoutClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (
      effectiveItems.length === 0 ||
      pathname === "/cart" ||
      isCartNavigating
    ) {
      e.preventDefault();
      return;
    }
    setIsCartNavigating(true);
  };

  useEffect(() => {
    setIsCartNavigating(false);
  }, [pathname]);

  // Страховочный таймер, чтобы кнопка не осталась заблокированной при отмене перехода
  useEffect(() => {
    if (isCartNavigating) {
      const timer = setTimeout(() => setIsCartNavigating(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isCartNavigating]);

  return {
    effectiveItems,
    showSkeletons,
    skeletonCount,
    totalCount,
    rawTotal,
    discountedTotal,
    rawTotalFormatted,
    discountedTotalFormatted,
    isCartNavigating,
    handleCheckoutClick,
  };
};
