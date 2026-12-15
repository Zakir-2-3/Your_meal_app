"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { activeRegForm } from "@/store/slices/userSlice";

import { useProfileDropdown } from "@/hooks/layout/useProfileDropdown";
import { useHeaderNavigation } from "@/hooks/layout/useHeaderNavigation";

import LanguageToggle from "@/components/ui/LanguageToggle/LanguageToggle";
import CurrencySwitcher from "@/components/ui/CurrencySwitcher/CurrencySwitcher";
import UserDropdownMenu from "@/components/user/dropdown/UserDropdownMenu/UserDropdownMenu";
import GeoLocationSelector from "@/components/user/geo/GeoLocationSelector/GeoLocationSelector";

import { validRoutes } from "@/constants/user/validRoutes";

import cartIcon from "@/assets/icons/cart-icon.svg?url";
import headerLogo from "@/assets/images/header-logo.svg";
import profileSignInIcon from "@/assets/icons/sign-in-profile-icon.svg?url";
import profileSignOutIcon from "@/assets/icons/sign-out-profile-icon.svg?url";

import "./Header.scss";

const Header = () => {
  const pathname = usePathname();
  const { status: sessionStatus } = useSession();
  const dispatch = useDispatch<AppDispatch>();

  const { items } = useSelector((state: RootState) => state.cart);
  const {
    isAuth,
    isRegFormOpen: isFormOpen,
    isUserDataLoaded,
  } = useSelector((state: RootState) => state.user);

  const { isNavigating, handleCartClick, handleLogoClick } =
    useHeaderNavigation();
  const { showDropdown, setShowDropdown, dropdownRef, profileButtonRef } =
    useProfileDropdown();

  const totalCount = isUserDataLoaded
    ? items.reduce((sum, item) => sum + (item.count ?? 0), 0)
    : 0;

  const isCartDisabled = pathname === "/cart" || isNavigating;

  const isHidden =
    !validRoutes.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    ) ||
    (pathname === "/user" && !isAuth);

  const handleOpenForm = () => {
    if (!isFormOpen) dispatch(activeRegForm(true));
  };

  if (isHidden) return null;

  return (
    <header className="header">
      <div className="header-container container">
        <div className="header__logo">
          <Link href="/" onClick={handleLogoClick}>
            <img src={headerLogo} alt="header-logo" width={153} height={35} />
          </Link>
        </div>
        <div className="header__geo">
          <GeoLocationSelector />
        </div>
        <div className="header__language">
          <LanguageToggle />
        </div>
        <div className="header__currency">
          <CurrencySwitcher />
        </div>
        <div className="header__profile">
          {(sessionStatus === "authenticated" || isAuth) && isUserDataLoaded ? (
            <div className="header__profile-auth">
              <button
                ref={profileButtonRef}
                type="button"
                onClick={() => setShowDropdown(!showDropdown)}
                className="header__profile-button"
              >
                <img
                  src={profileSignOutIcon}
                  alt="profile-icon"
                  width={20}
                  height={20}
                />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="header__profile-button"
              onClick={handleOpenForm}
            >
              <img
                src={profileSignInIcon}
                alt="profile-icon"
                width={20}
                height={20}
              />
            </button>
          )}
          <UserDropdownMenu
            showDropdown={showDropdown}
            setShowDropdown={setShowDropdown}
            dropdownRef={dropdownRef}
          />
        </div>
        <div className="header__cart">
          <Link
            href="/cart"
            onClick={handleCartClick}
            style={{
              pointerEvents: isCartDisabled ? "none" : "auto",
            }}
          >
            <img
              src={cartIcon}
              alt="cart-icon"
              width={20}
              height={20}
              style={{
                opacity: isCartDisabled ? 0.6 : 1,
              }}
            />
            <span className="header__total-items">{totalCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
