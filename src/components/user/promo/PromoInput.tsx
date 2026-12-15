"use client";

import type { ChangeEvent } from "react";

import { useTranslate } from "@/hooks/app/useTranslate";

import CloseButton from "@/UI/buttons/CloseButton/CloseButton";

import type { PromoInputProps } from "@/types/user/promo";

import searchCloseIcon from "@/assets/icons/search-close-icon.svg?url";
import promocodeCheckMarkIcon from "@/assets/icons/promocode-check-mark-icon.svg";

const MIN_PROMO_LENGTH = 5;
const MAX_PROMO_LENGTH = 13;

const PromoInput = ({
  value,
  onChange,
  error,
  disabled,
  placeholder,
  onActivate,
  canAddNewCustomPromo = true,
  isDefaultPromo = false,
  maxLengthReached,
  maxLengthMessage,
  maxActivatedReached,
  maxActivatedMessage,
}: PromoInputProps) => {
  const { t } = useTranslate();

  const trimmedValue = value.trim();

  const isActivateDisabled =
    disabled ||
    !trimmedValue ||
    trimmedValue.length < MIN_PROMO_LENGTH ||
    trimmedValue.length > MAX_PROMO_LENGTH ||
    (!isDefaultPromo && !canAddNewCustomPromo) ||
    Boolean(error);

  let message = "";

  if (error) {
    message = error;
  } else if (maxActivatedReached) {
    message = maxActivatedMessage || t.user.maxActivatedMessage;
  } else if (maxLengthReached && trimmedValue.length >= MIN_PROMO_LENGTH) {
    message = maxLengthMessage || t.user.promoCodeMax;
  } else if (!isDefaultPromo && !canAddNewCustomPromo && trimmedValue) {
    message = t.user.listPromoCodesFull;
  }

  // Фильтруем запрещённые символы и приводим первую букву к верхнему регистру
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    let filtered = e.target.value.replace(/[^a-zA-Zа-яА-ЯёЁ0-9\s\-.]/g, "");

    if (/^[\s.-]+$/.test(filtered)) {
      filtered = "";
    } else if (filtered.length > 0) {
      const firstChar = filtered.charAt(0);
      if (/[a-zA-Zа-яА-ЯёЁ]/.test(firstChar)) {
        filtered = firstChar.toUpperCase() + filtered.slice(1);
      }
    }

    onChange(filtered);
  };

  const handleClear = () => {
    onChange("");
  };

  return (
    <>
      <input
        type="text"
        placeholder={placeholder}
        className="personal-account__input"
        value={value}
        onChange={handleChange}
        disabled={disabled}
        maxLength={MAX_PROMO_LENGTH}
      />

      {trimmedValue.length > 0 && (
        <CloseButton
          onClick={handleClear}
          className="personal-account__promo-clear-btn"
          ariaLabel={t.buttons.clearPromoInputAriaLabel || "clear"}
          width={20}
          height={20}
        >
          <img src={searchCloseIcon} alt="clear" width={14} height={14} />
        </CloseButton>
      )}

      {message && <p className="personal-account__promo-error">{message}</p>}

      <button
        type="button"
        onClick={onActivate}
        className="personal-account__button personal-account__button--primary"
        disabled={isActivateDisabled}
      >
        <img
          src={promocodeCheckMarkIcon}
          alt="activate"
          width={34}
          height={34}
        />
      </button>
    </>
  );
};

export default PromoInput;
