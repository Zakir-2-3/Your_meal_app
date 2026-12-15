import { getDiscountedPrice } from "@/utils/cart/getDiscountedPrice";

import { CalculateProps } from "@/types/utils/cart";

const VAT_RATE = 0.05;

const roundUp = (num: number) => Math.round(num);

export const calculateCartTotals = ({
  rawTotal,
  rawTotalUSD,
  activated,
  tipsPercent,
}: CalculateProps) => {
  const { discount, hasDiscount } = getDiscountedPrice(activated, rawTotal);

  const discountedTotal = roundUp(rawTotal * (1 - discount / 100));
  const savedMoney = rawTotal - discountedTotal;

  const discountedTotalUSD = rawTotalUSD * (1 - discount / 100);
  const savedMoneyUSD = rawTotalUSD - discountedTotalUSD;

  const vat = roundUp(discountedTotal * VAT_RATE);
  const baseTotalWithVat = discountedTotal + vat;
  const discountedSelectedTip = roundUp(baseTotalWithVat * tipsPercent);
  const discountedTotalWithTips = baseTotalWithVat + discountedSelectedTip;

  return {
    discount,
    hasDiscount,
    savedMoney,
    savedMoneyUSD,
    vat,
    baseTotalWithVat,
    discountedTotalWithTips,
    tipsAmount: discountedSelectedTip,
  };
};
