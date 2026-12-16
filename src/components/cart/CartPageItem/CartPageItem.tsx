"use client";

import { MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import { addItem, minusItem, removeItem } from "@/store/slices/cartSlice";

import { useTranslate } from "@/hooks/app/useTranslate";
import { usePriceFormatter } from "@/hooks/cart/usePriceFormatter";

import QuantityControl from "@/components/product/QuantityControl/QuantityControl";

import CloseButton from "@/ui/buttons/CloseButton/CloseButton";

import { CartPageItemProps } from "@/types/components/product/cart-page";

import "./CartPageItem.scss";

const CartPageItem = ({
  item,
  discount,
  hasDiscount,
  isProductNavigating,
  onNavigate,
  isLocked,
}: CartPageItemProps) => {
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslate();
  const { getConvertedPrice } = usePriceFormatter();

  const { grams } = t.product;
  const { discount2Tr } = t.cart;
  const { removeFromCartAriaLabel } = t.buttons;

  const productHref = `/product/${item.instanceId}`;
  const isLinkDisabled =
    pathname === productHref || isProductNavigating || isLocked;

  const itemTotal = item.price_rub * item.count;
  const itemTotalUSD = (item.price_usd ?? 0) * item.count;
  const itemTotalFormatted = getConvertedPrice({
    price_rub: itemTotal,
    price_usd: itemTotalUSD,
  });

  const discountedItemTotal = Math.round(itemTotal * (1 - discount / 100));
  const discountedItemTotalUSD = Math.round(
    itemTotalUSD * (1 - discount / 100),
  );
  const discountedItemTotalFormatted = getConvertedPrice({
    price_rub: discountedItemTotal,
    price_usd: discountedItemTotalUSD,
  });

  const handleProductClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (pathname === productHref || isProductNavigating) {
      e.preventDefault();
      return;
    }
    onNavigate?.();
  };

  const handlePlus = () => {
    dispatch(
      addItem({
        id: String(item.id),
        instanceId: item.instanceId,
        name_ru: item.name_ru,
        name_en: item.name_en,
        price_rub: item.price_rub,
        price_usd: item.price_usd,
        image: item.image,
        size: item.size,
      }),
    );
  };

  const handleMinus = () => {
    dispatch(minusItem(item.instanceId));
  };

  const handleRemove = () => {
    dispatch(removeItem(item.instanceId));
  };

  return (
    <li className={`cart-page-section__item ${isLocked ? "is-locked" : ""}`}>
      <div className="cart-page-section__img">
        <Image src={item.image} alt={item.name} width={100} height={100} />
      </div>

      <div className="cart-page-section__description">
        <Link
          href={productHref}
          onClick={handleProductClick}
          style={{
            pointerEvents: isLinkDisabled ? "none" : "auto",
            opacity: isLinkDisabled ? 0.6 : 1,
          }}
        >
          <h3 className="cart-page-section__name">{item.name}</h3>
        </Link>
        <div className="cart-page-section__size">
          {Number(item.size) === 0 || !item.size
            ? `~${grams}`
            : `${item.size}${grams}`}
        </div>
      </div>

      <div className="cart-page-section__price">
        {hasDiscount ? (
          <>
            <span className="old-price" title={discount2Tr}>
              {itemTotalFormatted.formattedCurrent}
            </span>
            <span className="discounted-price">
              {discountedItemTotalFormatted.formattedCurrent}
            </span>
          </>
        ) : (
          itemTotalFormatted.formattedCurrent
        )}
      </div>

      <QuantityControl
        count={item.count}
        onClickPlus={() => !isLocked && handlePlus()}
        onClickMinus={() => !isLocked && handleMinus()}
      />

      <CloseButton
        className="cart-page-section__remove-item"
        width={18}
        height={19}
        onClick={() => !isLocked && handleRemove()}
        ariaLabel={`${removeFromCartAriaLabel} ${item.name}`}
      />
    </li>
  );
};

export default CartPageItem;
