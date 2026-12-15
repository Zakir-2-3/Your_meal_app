"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import Lottie from "lottie-react";
import type { LottieRefCurrentProps } from "lottie-react";

import type { LottieIconProps } from "@/types/components/common/lottie-icon";

const LottieIcon = ({
  animationData,
  trigger = "hover",
  size = 40,
  loop = false,
  isHovered = false,
  onToggle,
  hitBoxSize,
  activeFav = false,
  enabled = true,
}: LottieIconProps) => {
  const lottieRef = useRef<LottieRefCurrentProps>(null);
  const prevActiveFavRef = useRef(activeFav);

  const [isActive, setIsActive] = useState<boolean>(activeFav);

  const containerSize = hitBoxSize || size;

  // Устанавливаем корректный статичный кадр сразу после загрузки DOM-узла Lottie
  const handleDOMLoaded = useCallback(() => {
    if (trigger !== "toggleClick" || !lottieRef.current) return;

    if (activeFav) {
      const totalFrames = lottieRef.current.getDuration(true);
      if (typeof totalFrames === "number" && totalFrames > 0) {
        lottieRef.current.goToAndStop(Math.max(0, totalFrames - 1), true);
      }
      setIsActive(true);
    } else {
      lottieRef.current.goToAndStop(0, true);
      setIsActive(false);
    }
  }, [activeFav, trigger]);

  const handleMouseEnter = () => {
    if (trigger.includes("hover") && !isHovered) {
      lottieRef.current?.stop();
      lottieRef.current?.play();
    }
  };

  const handleClick = () => {
    if (!lottieRef.current) return;

    if (trigger === "click") {
      lottieRef.current.stop();
      lottieRef.current.play();
      return;
    }

    if (trigger === "toggleClick") {
      onToggle?.();
    }
  };

  // Реагируем на изменение статуса избранного после монтирования
  useEffect(() => {
    if (trigger !== "toggleClick" || !lottieRef.current) return;

    if (activeFav !== prevActiveFavRef.current) {
      if (activeFav) {
        lottieRef.current.stop();
        lottieRef.current.play();
        setIsActive(true);
      } else {
        lottieRef.current.stop();
        lottieRef.current.goToAndStop(0, true);
        setIsActive(false);
      }
      prevActiveFavRef.current = activeFav;
    }
  }, [activeFav, trigger]);

  useEffect(() => {
    if (!enabled) {
      lottieRef.current?.pause();
      lottieRef.current?.goToAndStop(0, true);
      return;
    }

    if (trigger === "always" || trigger.includes("load")) {
      lottieRef.current?.play();
    }
  }, [enabled, trigger]);

  useEffect(() => {
    if (trigger.includes("hover") && isHovered) {
      lottieRef.current?.stop();
      lottieRef.current?.play();
    }
  }, [isHovered, trigger]);

  return (
    <div
      style={{
        width: containerSize,
        height: containerSize,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "visible",
      }}
      className={isActive ? "active-fav" : ""}
      onMouseEnter={handleMouseEnter}
      onClick={handleClick}
    >
      <Lottie
        style={{
          width: size,
          height: size,
          position: "absolute",
          pointerEvents: "none",
        }}
        lottieRef={lottieRef}
        animationData={animationData}
        loop={trigger === "always" || loop}
        autoplay={false}
        onDOMLoaded={handleDOMLoaded}
      />
    </div>
  );
};

export default LottieIcon;
