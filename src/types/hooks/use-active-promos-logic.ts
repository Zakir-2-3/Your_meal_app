import { RefObject } from "react";

export interface UseActivePromosLogicProps {
  activatedPromoCodes: string[];
  removingPromo: string | null;
}

export interface UseActivePromosLogicReturn {
  expandedIndex: number | null;
  setExpandedIndex: (index: number | null) => void;
  containerRefs: RefObject<Array<HTMLDivElement | null>>;
  promoTagRefs: RefObject<Array<HTMLDivElement | null>>;
  textRefs: RefObject<Array<HTMLParagraphElement | null>>;
  isTouch: boolean;
}
