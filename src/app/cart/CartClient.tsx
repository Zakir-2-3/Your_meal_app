"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { clearItems } from "@/store/slices/cartSlice";
import { clearTips } from "@/store/slices/tipsSlice";

import CartPageCheck from "@/components/cart/CartPageCheck/CartPageCheck";
import CartPageItem from "@/components/cart/CartPageItem/CartPageItem";

import { useTranslate } from "@/hooks/app/useTranslate";
import { useCartItems } from "@/hooks/cart/useCartItems";
import { useCartCheckout } from "@/hooks/cart/useCartCheckout";

import CartPageItemSkeleton from "@/ui/skeletons/CartPageItemSkeleton";
import LoadingSpinner from "@/ui/loaders/LoadingSpinner";

import clearCartIcon from "@/assets/icons/clear-cart-icon.svg?url";
import emptyCartImg from "@/assets/images/empty-cart-img.png";

import "./page.scss";

export default function CartClient() {
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { t, lang } = useTranslate();

  const [isLoading, setIsLoading] = useState(true);
  const [isProductNavigating, setIsProductNavigating] = useState(false);

  const { items, savedDate } = useSelector((state: RootState) => state.cart);
  const activated = useSelector((state: RootState) => state.promo.activated);
  const { percentage: tipsPercent } = useSelector(
    (state: RootState) => state.tips,
  );
  const { isAuth, email } = useSelector((state: RootState) => state.user);
  const currency = useSelector((state: RootState) => state.currency.currency);

  const {
    enrichedItems,
    isLoading: cartLoading,
    rawTotal,
    discount,
    hasDiscount,
    discountLabels,
    savedMoney,
    vat,
    baseTotalWithVat,
    discountedTotalWithTips,
  } = useCartItems(items, activated, tipsPercent, lang);

  const { isSubmitting, popup, setPopup, handleCheckout } = useCartCheckout({
    items,
    enrichedItems,
    isAuth,
    email,
    currency,
    rawTotal,
    discount,
    savedMoney,
    vat,
    baseTotalWithVat,
    discountedTotalWithTips,
    activated,
    lang,
    tipsPercent,
  });

  const { clearCart, checkout, ok } = t.buttons;
  const {
    emptyCart2,
    orderPopupCart,
    orderPopupCart2,
    orderPopupCart3,
    orderPopupCart4,
  } = t.cart;

  const showOverlay = isLoading || cartLoading;
  const isLocked = isSubmitting || isProductNavigating;

  useEffect(() => {
    setIsProductNavigating(false);
  }, [pathname]);

  // Задержка перед скрытием оверлея, чтобы скелетоны не мигали при быстрой загрузке
  useEffect(() => {
    if (!cartLoading) {
      const timer = setTimeout(() => setIsLoading(false), 300);
      return () => clearTimeout(timer);
    }
  }, [cartLoading]);

  const onClickClearCart = () => {
    if (items.length > 0) {
      if (window.confirm(`${clearCart}?`)) {
        dispatch(clearItems());
        dispatch(clearTips());
      }
    }
  };

  const handleTipChange = (newTip: number) => {
    import("@/store/slices/tipsSlice").then(({ setTips }) => {
      dispatch(setTips(tipsPercent === newTip ? 0 : newTip));
    });
  };

  return (
    <>
      <div
        className={`cart-page-section__list-wrapper ${
          items.length === 0 || (!cartLoading && enrichedItems.length === 0)
            ? "cart-page-section__list-wrapper--empty"
            : ""
        }`}
      >
        <button
          onClick={onClickClearCart}
          className="cart-page-section__clear-cart"
          disabled={items.length === 0 || isLocked}
        >
          <img
            src={clearCartIcon}
            alt="clear-cart-icon"
            width={17}
            height={17}
          />
          {clearCart}
        </button>

        {cartLoading ? (
          <ul className="cart-page-section__list">
            {[...new Array(3)].map((_, index) => (
              <CartPageItemSkeleton key={index} />
            ))}
          </ul>
        ) : enrichedItems.length === 0 ? (
          <>
            <Image
              src={emptyCartImg}
              className="empty-cart-img"
              priority
              alt="empty-cart-img"
              width={495}
              height={233}
              unoptimized
            />
            <p className="empty-cart-text">{emptyCart2}</p>
          </>
        ) : (
          <ul className="cart-page-section__list">
            {enrichedItems.map((item) => (
              <CartPageItem
                key={item.instanceId}
                item={item}
                discount={discount}
                hasDiscount={hasDiscount}
                isProductNavigating={isProductNavigating}
                onNavigate={() => setIsProductNavigating(true)}
                isLocked={isLocked}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="cart-page-section__right-side">
        <div className="cart-page-section__total-price">
          <CartPageCheck
            enrichedItems={enrichedItems}
            savedDate={savedDate}
            rawTotal={rawTotal}
            discount={discount}
            discountLabels={discountLabels}
            savedMoney={savedMoney}
            vat={vat}
            baseTotalWithVat={baseTotalWithVat}
            selectedTipPercentage={tipsPercent}
            discountedTotalWithTips={discountedTotalWithTips}
            currency={currency}
            onTipChange={handleTipChange}
            isLoading={isLoading}
            isLocked={isLocked}
          />
        </div>

        <button
          className="cart-page-section__pay-btn"
          onClick={handleCheckout}
          disabled={items.length === 0 || isLocked}
        >
          {checkout}
        </button>

        {popup?.type === "auth" && (
          <div className="popup">
            <div className="popup__content">
              <p>{orderPopupCart4}</p>
              <button
                className="popup__content-button"
                onClick={() => setPopup(null)}
              >
                OK
              </button>
            </div>
          </div>
        )}

        {popup?.type === "success" && (
          <div className="popup">
            <div className="popup__content">
              <p>
                {orderPopupCart}
                {popup.orderNumber} {orderPopupCart2}
                <br />
                {orderPopupCart3}
              </p>
              <button
                className="popup__content-button"
                onClick={() => setPopup(null)}
              >
                {ok}
              </button>
            </div>
          </div>
        )}
      </div>

      {showOverlay && (
        <>
          <div className="overlay-loading" />
          <div className="overlay-spinner">
            <LoadingSpinner />
          </div>
        </>
      )}
    </>
  );
}
