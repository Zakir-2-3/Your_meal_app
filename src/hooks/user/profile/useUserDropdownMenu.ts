import { MouseEvent, useEffect, useState } from "react";

import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import { useTranslate } from "@/hooks/app/useTranslate";

import { signOut } from "@/utils/auth/signOut";

import {
  UseUserDropdownMenuProps,
  UseUserDropdownMenuReturn,
} from "@/types/hooks/use-user-dropdown-menu";

export const useUserDropdownMenu = ({
  pathname,
  setShowDropdown,
}: UseUserDropdownMenuProps): UseUserDropdownMenuReturn => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslate();

  const [isNavigating, setIsNavigating] = useState(false);

  const handleSignOut = () => {
    if (!window.confirm(t.buttons.signOutAlert)) return;
    setShowDropdown(false);

    signOut(dispatch, t.toastTr, () => {
      if (pathname === "/") {
        window.location.reload();
      } else {
        window.location.replace("/");
      }
    });
  };

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (pathname === href || isNavigating) {
      e.preventDefault();
      return;
    }
    setShowDropdown(false);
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

  return { isNavigating, handleLinkClick, handleSignOut };
};
