"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

import { useTranslate } from "@/hooks/app/useTranslate";
import { useUserDropdownMenu } from "@/hooks/user/profile/useUserDropdownMenu";

import { DEFAULT_AVATAR } from "@/constants/user/defaults";

import type { UserDropdownMenuProps } from "@/types/components/user/user-dropdown-menu";

import dropdownMenuSignOutIcon from "@/assets/icons/dropdown-menu-sign-out-icon.svg?url";
import dropdownMenuOrdersIcon from "@/assets/icons/dropdown-menu-orders-icon.svg?url";
import dropdownMenuUserIcon from "@/assets/icons/dropdown-menu-user-icon.svg?url";

import "./UserDropdownMenu.scss";

const UserDropdownMenu = ({
  showDropdown,
  dropdownRef,
  setShowDropdown,
}: UserDropdownMenuProps) => {
  const pathname = usePathname();
  const { avatarUrl, name, email } = useSelector(
    (state: RootState) => state.user,
  );

  const { t } = useTranslate();
  const { isNavigating, handleLinkClick, handleSignOut } = useUserDropdownMenu({
    pathname,
    setShowDropdown,
  });

  const { profile, orders, signOutTr } = t.headerDropdownMenu;

  const isProfileDisabled = pathname === "/user" || isNavigating;
  const isOrdersDisabled = pathname === "/user/orders" || isNavigating;

  return (
    <div
      ref={dropdownRef}
      className={`user-dropdown ${showDropdown ? "user-dropdown--visible" : ""}`}
      style={{
        opacity: showDropdown ? 1 : 0,
        visibility: showDropdown ? "visible" : "hidden",
      }}
    >
      <div className="user-dropdown__header">
        <img
          src={avatarUrl || DEFAULT_AVATAR}
          alt="avatar"
          width={24}
          height={24}
          className="user-dropdown__avatar"
          referrerPolicy="no-referrer"
          crossOrigin="anonymous"
        />
        <div className="user-dropdown__info">
          <p className="user-dropdown__name">{name}</p>
          <p className="user-dropdown__email">{email}</p>
        </div>
      </div>

      <Link
        href="/user"
        className={`user-dropdown__item ${isProfileDisabled ? "user-dropdown__item--disabled" : ""}`}
        onClick={(e) => handleLinkClick(e, "/user")}
      >
        <img
          src={dropdownMenuUserIcon}
          className="user-dropdown__icon"
          width={24}
          height={24}
          alt="user-icon"
        />
        <span>{profile}</span>
      </Link>

      <Link
        href="/user/orders"
        className={`user-dropdown__item ${isOrdersDisabled ? "user-dropdown__item--disabled" : ""}`}
        onClick={(e) => handleLinkClick(e, "/user/orders")}
      >
        <img
          src={dropdownMenuOrdersIcon}
          width={24}
          height={24}
          className="user-dropdown__icon"
          alt="orders-icon"
        />
        <span>{orders}</span>
      </Link>

      <button
        type="button"
        className="user-dropdown__item user-dropdown__item--sign-out"
        onClick={handleSignOut}
      >
        <img
          src={dropdownMenuSignOutIcon}
          className="user-dropdown__icon"
          width={24}
          height={24}
          alt="sign-out-icon"
        />
        <span>{signOutTr}</span>
      </button>
    </div>
  );
};

export default UserDropdownMenu;
