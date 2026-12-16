"use client";

import { useState } from "react";
import type { MouseEvent } from "react";

import { useTranslate } from "@/hooks/app/useTranslate";

import { LottieIcon } from "@/components/ui/LottieIcon";

import CloseButton from "@/ui/buttons/CloseButton/CloseButton";

import { DEFAULT_PROMOS } from "@/constants/user/defaults";

import type { PromoCodeListDropdownProps } from "@/types/user/promo";

import saleAnimation from "@/assets/animations/sale_animation.json";

const PromoCodeListDropdown = ({
  isOpen,
  onClose,
  availablePromoCodes,
  maxPromosReached,
  onSelectPromo,
  onDeletePromo,
  onToggle,
}: PromoCodeListDropdownProps) => {
  const [removingCode, setRemovingCode] = useState<string | null>(null);

  const { t } = useTranslate();
  const { newPromoCodeTitle } = t.user;
  const { removePromoCodeFromListAriaLabel } = t.buttons;
  const userTranslations = t.user as Record<string, string>;

  const hasAvailablePromos = availablePromoCodes.length > 0;

  const handleRemove = (code: string) => setRemovingCode(code);

  // Удаляем промокод из списка только после завершения CSS-анимации скрытия
  const onTransitionEnd = (code: string) => {
    onDeletePromo(code);
    setRemovingCode(null);
  };

  return (
    <div className="personal-account__promo-select">
      <button
        type="button"
        className="personal-account__promo-toggle"
        onClick={onToggle}
        disabled={!hasAvailablePromos}
        aria-disabled={!hasAvailablePromos}
      >
        <LottieIcon
          animationData={saleAnimation}
          trigger="always"
          loop
          size={34}
          enabled={hasAvailablePromos}
        />
      </button>

      <ul
        className={`personal-account__promo-list ${
          isOpen ? "personal-account__promo-list--visible" : ""
        }`}
        style={{
          opacity: isOpen ? 1 : 0,
          visibility: isOpen ? "visible" : "hidden",
        }}
      >
        {availablePromoCodes.map((code) => {
          const isDefault = DEFAULT_PROMOS.includes(code);
          const isRemoving = removingCode === code;

          const title = isDefault
            ? userTranslations[code] || newPromoCodeTitle
            : newPromoCodeTitle;

          return (
            <li
              key={code}
              title={title}
              className={`personal-account__promo-item${
                isDefault
                  ? " personal-account__promo-item--default"
                  : " personal-account__promo-item--custom"
              }${maxPromosReached ? " disabled" : ""}${
                isRemoving ? " removing" : ""
              }`}
              onClick={() => {
                if (!maxPromosReached) {
                  onSelectPromo(code);
                  onClose();
                }
              }}
              onTransitionEnd={() => {
                if (isRemoving) onTransitionEnd(code);
              }}
            >
              <p>{code}</p>
              {!isDefault && (
                <CloseButton
                  className="personal-account__promo-remove"
                  onClick={(e: MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation();
                    handleRemove(code);
                  }}
                  width={14}
                  height={14}
                  ariaLabel={removePromoCodeFromListAriaLabel}
                  title={removePromoCodeFromListAriaLabel}
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default PromoCodeListDropdown;
