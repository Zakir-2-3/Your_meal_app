"use client";

import { usePromoLogic } from "@/hooks/user/profile/usePromoLogic";

import PromoCodeListDropdown from "./PromoCodeListDropdown";
import ActivePromos from "./ActivePromos";
import PromoInput from "./PromoInput";

import { DEFAULT_PROMOS } from "@/constants/user/defaults";

import { PromoSectionProps } from "@/types/user/promo";

import "./PromoSection.scss";

const PromoSection = ({ translations }: PromoSectionProps) => {
  const logic = usePromoLogic({ translations });

  return (
    <div
      className="personal-account__promo"
      data-promo-count={logic.activated.length}
    >
      <span className="promo-hint-3">Promocode3</span>

      <div className="personal-account__field">
        <label className="personal-account__label">
          {translations.promoCodeLabel}
        </label>

        <div className="personal-account__promo-wrapper">
          <PromoInput
            value={logic.promoInput}
            onChange={logic.handlePromoInputChange}
            error={logic.promoError}
            disabled={logic.maxActivatedReached}
            canAddNewCustomPromo={logic.canAddNewCustomPromo}
            isDefaultPromo={DEFAULT_PROMOS.some(
              (code) =>
                code.toUpperCase() === logic.promoInput.trim().toUpperCase(),
            )}
            placeholder={translations.enterPromoCodePlaceholder}
            onActivate={logic.handleActivateFromInput}
            maxLengthReached={logic.promoInput.length === 13}
            maxLengthMessage={translations.promoCodeMax}
            maxActivatedReached={logic.maxActivatedReached}
            maxActivatedMessage={translations.maxActivatedMessage || ""}
          />

          <div ref={logic.promoListRef}>
            <PromoCodeListDropdown
              isOpen={logic.promoOpen}
              onClose={() => logic.setPromoOpen(false)}
              availablePromoCodes={logic.availablePromoCodes}
              maxPromosReached={logic.maxActivatedReached}
              onSelectPromo={logic.handleSelectPromo}
              onDeletePromo={logic.handleDeletePromo}
              onToggle={() => {
                if (logic.availablePromoCodes.length > 0) {
                  logic.setPromoOpen((prev) => !prev);
                }
              }}
            />
          </div>
        </div>

        <ActivePromos
          activatedPromoCodes={logic.activated}
          removingPromo={logic.removingPromo}
          onRemovePromo={logic.handleRemovePromo}
        />
      </div>
    </div>
  );
};

export default PromoSection;
