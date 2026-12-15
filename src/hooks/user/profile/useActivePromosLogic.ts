import { useEffect, useRef, useState } from "react";

import fitText from "@activetheory/fit-text";

import { isTouchDevice } from "@/utils/common/isTouchDevice";

import {
  UseActivePromosLogicProps,
  UseActivePromosLogicReturn,
} from "@/types/hooks/use-active-promos-logic";

export const useActivePromosLogic = ({
  activatedPromoCodes,
}: UseActivePromosLogicProps): UseActivePromosLogicReturn => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const containerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const promoTagRefs = useRef<Array<HTMLDivElement | null>>([]);
  const textRefs = useRef<Array<HTMLParagraphElement | null>>([]);

  const isTouch = isTouchDevice();

  // На десктопе сдвигаем плашку промокода при наведении в зависимости от позиции курсора
  useEffect(() => {
    if (isTouch) return;

    const handleMouseMove = (e: MouseEvent, index: number) => {
      const container = containerRefs.current[index];
      const promoTag = promoTagRefs.current[index];
      if (!container || !promoTag) return;

      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const rightAreaStart = rect.width * 0.75;

      promoTag.classList.remove("move-left-partial", "move-left-full");

      if (mouseX >= rightAreaStart) {
        promoTag.classList.add("move-left-full");
      } else {
        promoTag.classList.add("move-left-partial");
      }
    };

    const handleMouseLeave = (index: number) => {
      const promoTag = promoTagRefs.current[index];
      if (promoTag) {
        promoTag.classList.remove("move-left-partial", "move-left-full");
      }
    };

    const cleanups = containerRefs.current.map((container, index) => {
      if (!container) return () => {};
      const mm = (e: MouseEvent) => handleMouseMove(e, index);
      const ml = () => handleMouseLeave(index);
      container.addEventListener("mousemove", mm);
      container.addEventListener("mouseleave", ml);

      return () => {
        container.removeEventListener("mousemove", mm);
        container.removeEventListener("mouseleave", ml);
      };
    });

    return () => cleanups.forEach((c) => c && c());
  }, [activatedPromoCodes.length, isTouch]);

  // На тач-устройствах сворачиваем раскрытый промокод при клике вне его контейнера
  useEffect(() => {
    if (!isTouch || expandedIndex === null) return;

    const handleClickOutside = (e: MouseEvent) => {
      const container = containerRefs.current[expandedIndex];
      if (container && !container.contains(e.target as Node)) {
        setExpandedIndex(null);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [expandedIndex, isTouch]);

  // Подгоняем размер шрифта промокода под ширину контейнера после рендера DOM
  useEffect(() => {
    const timer = setTimeout(() => {
      activatedPromoCodes.forEach((_, index) => {
        const el = textRefs.current[index];
        const box = containerRefs.current[index];

        if (el && box) {
          fitText({
            el,
            box,
            singleLine: true,
            minFontSize: 8,
            maxFontSize: 17,
            boxMultiplier: [0.95, 1],
          });
        }
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [activatedPromoCodes]);

  return {
    expandedIndex,
    setExpandedIndex,
    containerRefs,
    promoTagRefs,
    textRefs,
    isTouch,
  };
};
