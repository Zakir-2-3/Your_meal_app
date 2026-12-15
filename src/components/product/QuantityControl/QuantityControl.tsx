"use client";

import { useSelector } from "react-redux";

import type { RootState } from "@/store/store";

import type { QuantityControlProps } from "@/types/components/common/quantity-control";

import "./QuantityControl.scss";

const MAX_CART_ITEMS = 99;

const QuantityControl = ({
  count,
  onClickPlus,
  onClickMinus,
}: QuantityControlProps) => {
  const totalCount = useSelector((state: RootState) =>
    state.cart.items.reduce((sum, item) => sum + (item.count ?? 0), 0),
  );

  const isMaxReached = totalCount >= MAX_CART_ITEMS;

  return (
    <div
      className="quantity-control"
      style={{
        pointerEvents: count === 0 ? "none" : "auto",
        opacity: count === 0 ? 0.5 : 1,
      }}
    >
      <button type="button" onClick={onClickMinus}>
        -
      </button>
      <span style={{ color: count === MAX_CART_ITEMS ? "red" : "inherit" }}>
        {count}
      </span>
      <button
        type="button"
        onClick={onClickPlus}
        disabled={isMaxReached}
        className={isMaxReached ? "quantity-control__btn--disabled" : ""}
      >
        +
      </button>
    </div>
  );
};

export default QuantityControl;
