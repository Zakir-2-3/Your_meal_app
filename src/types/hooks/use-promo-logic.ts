interface UsePromoLogicTranslations {
  promoCodeLabel: string;
  enterPromoCodePlaceholder: string;
  promoCodeMax: string;
  promoCodeMin: string;
  maxActivatedMessage?: string;
}

export interface UsePromoLogicProps {
  translations: UsePromoLogicTranslations;
}
