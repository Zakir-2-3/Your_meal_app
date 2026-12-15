import { MouseEvent, useEffect, useState } from "react";

import { validRoutes } from "@/constants/user/validRoutes";

import {
  UseFooterNavigationProps,
  UseFooterNavigationReturn,
} from "@/types/hooks/use-footer-navigation";

export const useFooterNavigation = ({
  pathname,
  isAuth,
}: UseFooterNavigationProps): UseFooterNavigationReturn => {
  const [hovered, setHovered] = useState(false);
  const [isLogoNavigating, setIsLogoNavigating] = useState(false);
  const [isPhoneNavigating, setIsPhoneNavigating] = useState(false);

  // Скрываем футер на неизвестных роутах 404 и на странице профиля для неавторизованных
  const isHidden =
    !validRoutes.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    ) ||
    (pathname === "/user" && !isAuth);

  const isProductPage = pathname.startsWith("/product/");

  const handleLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/" || isLogoNavigating) {
      e.preventDefault();
      return;
    }
    setIsLogoNavigating(true);
  };

  const handlePhoneClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isPhoneNavigating) {
      e.preventDefault();
      return;
    }
    setIsPhoneNavigating(true);
  };

  useEffect(() => {
    setIsLogoNavigating(false);
  }, [pathname]);

  // Страховочные таймеры снимают блокировку кликов, если переход не завершился сменой роута
  useEffect(() => {
    if (isLogoNavigating) {
      const timer = setTimeout(() => setIsLogoNavigating(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isLogoNavigating]);

  useEffect(() => {
    if (isPhoneNavigating) {
      const timer = setTimeout(() => setIsPhoneNavigating(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [isPhoneNavigating]);

  return {
    hovered,
    setHovered,
    isHidden,
    isProductPage,
    handleLogoClick,
    handlePhoneClick,
  };
};
