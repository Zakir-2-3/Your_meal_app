"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";

import { useDispatch, useSelector } from "react-redux";
import { setCurrency } from "@/store/slices/currencySlice";
import type { AppDispatch, RootState } from "@/store/store";

import type { CurrencyCode } from "@/types/components/common/currency";

import "./CurrencySwitcher.scss";

const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  rub: "RUB ₽",
  usd: "USD $",
};

const CurrencySwitcher = () => {
  const switcherRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const currency = useSelector((state: RootState) => state.currency.currency);

  const nextCurrency: CurrencyCode = currency === "rub" ? "usd" : "rub";

  const toggleList = () => {
    setIsOpen((prev) => !prev);
  };

  const handleCurrencyChange = (
    e: ReactMouseEvent<HTMLButtonElement>,
    newCurrency: CurrencyCode,
  ) => {
    e.stopPropagation();
    dispatch(setCurrency(newCurrency));
    setIsOpen(false);
  };

  // Закрываем выпадающий список при клике вне переключателя
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div
      className={`currency-switcher ${isOpen ? "currency-switcher--open" : ""}`}
      ref={switcherRef}
      onClick={toggleList}
    >
      <div className="currency-switcher__current">
        {CURRENCY_LABELS[currency]}
      </div>

      <div
        className={`currency-switcher__arrow ${
          isOpen ? "currency-switcher__arrow--up" : ""
        }`}
      >
        ▼
      </div>

      {isOpen && (
        <div className="currency-switcher__dropdown">
          <button
            type="button"
            className="currency-switcher__option"
            onClick={(e) => handleCurrencyChange(e, nextCurrency)}
          >
            {CURRENCY_LABELS[nextCurrency]}
          </button>
        </div>
      )}
    </div>
  );
};

export default CurrencySwitcher;
