import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

import { useExchangeRate } from "@/hooks/common/useExchangeRate";

import type { CurrencyCode } from "@/types/components/common/currency";
import { FormattedPrice, PriceData } from "@/types/hooks/use-price-formatter";

export const usePriceFormatter = () => {
  const currency = useSelector((state: RootState) => state.currency.currency);
  const activated = useSelector((state: RootState) => state.promo.activated);
  const { rate, error: rateError } = useExchangeRate(currency);

  const formatPrice = (value: number, targetCurrency: CurrencyCode): string => {
    if (targetCurrency === "rub") {
      return `${Math.round(value)}₽`;
    }
    return `${(Math.round(value * 100) / 100).toFixed(2)}$`;
  };

  const getConvertedPrice = (
    priceData: PriceData,
    discount: number = 0,
  ): FormattedPrice => {
    const { price_rub, price_usd } = priceData;
    const discountedPriceRub = Math.round(price_rub * (1 - discount / 100));

    if (currency === "rub") {
      return {
        current: discountedPriceRub,
        old: discount > 0 ? price_rub : null,
        formattedCurrent: formatPrice(discountedPriceRub, "rub"),
        formattedOld: discount > 0 ? formatPrice(price_rub, "rub") : null,
        hasDiscount: discount > 0,
        isLoading: false,
      };
    }

    // Фолбэк на статичную цену в USD, если api недоступен
    if (rateError) {
      const staticPriceUSD = price_usd || 0;
      return {
        current: staticPriceUSD,
        old: null,
        formattedCurrent: formatPrice(staticPriceUSD, "usd"),
        formattedOld: null,
        hasDiscount: false,
        isLoading: false,
      };
    }

    if (rate && rate > 0) {
      const currentUSD = discountedPriceRub / rate;
      const oldUSD = discount > 0 ? price_rub / rate : null;

      return {
        current: currentUSD,
        old: oldUSD,
        formattedCurrent: formatPrice(currentUSD, "usd"),
        formattedOld: oldUSD ? formatPrice(oldUSD, "usd") : null,
        hasDiscount: discount > 0,
        isLoading: false,
      };
    }

    // Пока курс грузится, временно отдаём расчёт в рублях с флагом isLoading
    return {
      current: discountedPriceRub,
      old: discount > 0 ? price_rub : null,
      formattedCurrent: formatPrice(discountedPriceRub, "rub"),
      formattedOld: discount > 0 ? formatPrice(price_rub, "rub") : null,
      hasDiscount: discount > 0,
      isLoading: true,
    };
  };

  return {
    currency,
    formatPrice,
    getConvertedPrice,
    rate,
    activated,
  };
};
