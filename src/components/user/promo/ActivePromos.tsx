"use client";

import { useActivePromosLogic } from "@/hooks/user/profile/useActivePromosLogic";
import { useTranslate } from "@/hooks/app/useTranslate";

import { DEFAULT_PROMOS } from "@/constants/user/defaults";

import CloseButton from "@/ui/buttons/CloseButton/CloseButton";

import type { ActivePromosProps } from "@/types/user/promo";

const ActivePromos = ({
  activatedPromoCodes,
  removingPromo,
  onRemovePromo,
}: ActivePromosProps) => {
  const { t } = useTranslate();
  const {
    expandedIndex,
    setExpandedIndex,
    containerRefs,
    promoTagRefs,
    textRefs,
    isTouch,
  } = useActivePromosLogic({ activatedPromoCodes, removingPromo });

  const { newPromoCodeTitle } = t.user;
  const { disablePromoCodeAriaLabel, removePromoCodeFromListActivePromo } =
    t.buttons;
  const userTranslations = t.user as Record<string, string>;

  if (activatedPromoCodes.length === 0) return null;

  return (
    <div className="personal-account__promo-active">
      {activatedPromoCodes.map((code, index) => {
        const isDefault = DEFAULT_PROMOS.includes(code);
        const title = isDefault
          ? userTranslations[code] || newPromoCodeTitle
          : newPromoCodeTitle;
        const isExpanded = expandedIndex === index;

        return (
          <div
            key={code}
            ref={(el) => {
              containerRefs.current[index] = el;
            }}
            className={`personal-account__promo-container ${
              removingPromo === code
                ? "personal-account__promo-container--removing"
                : ""
            } ${isExpanded ? "personal-account__promo-container--expanded" : ""}`}
            onClick={(e) => {
              if (!isTouch) return;
              if (
                (e.target as HTMLElement).closest(
                  ".personal-account__promo-remove",
                )
              ) {
                return;
              }
              setExpandedIndex(isExpanded ? null : index);
            }}
          >
            <div
              ref={(el) => {
                promoTagRefs.current[index] = el;
              }}
              title={title}
              className={`personal-account__promo-tag ${
                isDefault
                  ? "personal-account__promo-tag--default"
                  : "personal-account__promo-item--custom"
              }`}
            >
              <p
                ref={(el) => {
                  textRefs.current[index] = el;
                }}
              >
                {code}
              </p>
            </div>

            <CloseButton
              className="personal-account__promo-remove"
              onClick={() => {
                setExpandedIndex(null);
                onRemovePromo(code);
              }}
              width={11}
              height={11}
              ariaLabel={disablePromoCodeAriaLabel}
              title={removePromoCodeFromListActivePromo}
            />
          </div>
        );
      })}
    </div>
  );
};

export default ActivePromos;
