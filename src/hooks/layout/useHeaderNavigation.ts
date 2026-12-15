import { MouseEvent, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { UseHeaderNavigationReturn } from "@/types/hooks/use-header-navigation";

export const useHeaderNavigation = (): UseHeaderNavigationReturn => {
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleCartClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/cart" || isNavigating) {
      e.preventDefault();
      return;
    }
    setIsNavigating(true);
  };

  const handleLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/" || isNavigating) {
      e.preventDefault();
      return;
    }
    setIsNavigating(true);
  };

  useEffect(() => {
    setIsNavigating(false);
  }, [pathname]);

  // Страховочный таймер снимает блокировку, если навигация не завершилась сменой роута
  useEffect(() => {
    if (isNavigating) {
      const timer = setTimeout(() => setIsNavigating(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isNavigating]);

  return { isNavigating, handleCartClick, handleLogoClick };
};
