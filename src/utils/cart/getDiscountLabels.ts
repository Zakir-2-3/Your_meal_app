import { DEFAULT_PROMOS } from "@/constants/user/defaults";

export const getDiscountLabels = (
  activated: string[],
  rawTotal: number,
): string[] => {
  return activated
    .map((code) => {
      if (DEFAULT_PROMOS.includes(code)) {
        if (code === "PromoFirst10") return "10%";
        if (code === "PromoFrom2020" && rawTotal >= 2000) return "20%";
        return null;
      }
      return code;
    })
    .filter(Boolean) as string[];
};
