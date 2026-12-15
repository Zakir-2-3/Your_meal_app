"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

import { useTranslate } from "@/hooks/app/useTranslate";
import { useCartSidebar } from "@/hooks/layout/useCartSidebar";

import DeliveryLink from "../../DeliveryLink/DeliveryLink";
import CartSidebarItem from "../CartSidebarItem/CartSidebarItem";

import CartSidebarItemSkeleton from "@/UI/skeletons/CartSidebarItemSkeleton";

import "./CartSidebar.scss";

const MAX_CART_ITEMS = 99;
const SCROLL_ITEMS_THRESHOLD = 3;

const CartSidebar = () => {
  const { status: sessionStatus } = useSession();
  const { items } = useSelector((state: RootState) => state.cart);
  const activated = useSelector((state: RootState) => state.promo.activated);
  const tipsPercent = useSelector((state: RootState) => state.tips.percentage);
  const isHydrated = useSelector((state: RootState) => state.user.isHydrated);
  const isUserDataLoaded = useSelector(
    (state: RootState) => state.user.isUserDataLoaded,
  );

  const { t, lang } = useTranslate();
  const {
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
  } = useCartSidebar({
    items,
    activated,
    tipsPercent,
    isHydrated,
    sessionStatus,
    isUserDataLoaded,
    lang,
  });

  const { checkout } = t.buttons;
  const { title, emptyCart, total2 } = t.cart;
  const userTranslations = t.user as Record<string, string>;

  const hasDiscount = effectiveItems.length > 0 && rawTotal !== discountedTotal;
  const isCheckoutDisabled = effectiveItems.length === 0 || isCartNavigating;

  return (
    <aside className="cart-sidebar">
      <div className="cart-sidebar__total-orders">
        <h2 className="cart-sidebar__title">{title}</h2>
        <span
          style={{ color: totalCount === MAX_CART_ITEMS ? "red" : "inherit" }}
        >
          {totalCount}
        </span>
      </div>

      <div
        className={`cart-sidebar__description-orders ${
          effectiveItems.length >= SCROLL_ITEMS_THRESHOLD
            ? "cart-sidebar__description-orders--has-scroll"
            : ""
        }`}
      >
        <ul className="cart-sidebar__list">
          {showSkeletons ? (
            Array.from({ length: skeletonCount }, (_, index) => (
              <CartSidebarItemSkeleton key={index} />
            ))
          ) : effectiveItems.length === 0 ? (
            <li className="cart-sidebar__item cart-sidebar__item--empty">
              {emptyCart}
            </li>
          ) : (
            effectiveItems.map((item, index) => (
              <CartSidebarItem
                key={item.instanceId}
                item={item}
                style={
                  {
                    "--animation-delay": `${index * 0.05}s`,
                  } as CSSProperties
                }
              />
            ))
          )}
        </ul>
      </div>

      <div className="cart-sidebar__total-price">
        <p>{total2}</p>
        <div className="cart-sidebar__total-price-wrapper">
          {hasDiscount && (
            <span
              className="old-price"
              title={activated
                .map((code) => userTranslations[code] || code)
                .join(", ")}
            >
              {rawTotalFormatted.formattedCurrent}
            </span>
          )}
          <span className={hasDiscount ? "discounted-price" : "no-discount"}>
            {discountedTotalFormatted.formattedCurrent}
          </span>
        </div>
      </div>

      <div className="cart-sidebar__place-order">
        <Link
          href="/cart"
          className={isCheckoutDisabled ? "disabled" : ""}
          aria-disabled={isCheckoutDisabled}
          tabIndex={isCheckoutDisabled ? -1 : undefined}
          onClick={(e) => {
            if (isCheckoutDisabled) {
              e.preventDefault();
              return;
            }
            handleCheckoutClick(e);
          }}
        >
          {checkout}
        </Link>
      </div>

      <div className="cart-sidebar__delivery">
        <DeliveryLink className="cart-sidebar__delivery-link" />
      </div>
    </aside>
  );
};

export default CartSidebar;
