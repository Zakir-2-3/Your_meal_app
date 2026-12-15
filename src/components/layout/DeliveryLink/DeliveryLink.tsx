"use client";

import { MouseEvent, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useTranslate } from "@/hooks/app/useTranslate";

import { LottieIcon } from "@/components/ui/LottieIcon";

import { DeliveryLinkProps } from "@/types/components/common/delivery-link";

import deliveryAnimation from "@/assets/animations/delivery_animation.json";

import "./DeliveryLink.scss";

const DELIVERY_PATH = "/delivery";
const NAVIGATION_TIMEOUT_MS = 2000;

const DeliveryLink = ({ className }: DeliveryLinkProps) => {
  const pathname = usePathname();
  const { t } = useTranslate();

  const [hovered, setHovered] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  const { freeShipping, freeShipping2 } = t.deliveryPage;
  const isDisabled = pathname === DELIVERY_PATH || isNavigating;

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isDisabled) {
      e.preventDefault();
      return;
    }
    setIsNavigating(true);
  };

  useEffect(() => {
    setIsNavigating(false);
  }, [pathname]);

  // Страховочный сброс блокировки, если переход не завершился сменой маршрута
  useEffect(() => {
    if (!isNavigating) return;

    const timer = setTimeout(
      () => setIsNavigating(false),
      NAVIGATION_TIMEOUT_MS,
    );
    return () => clearTimeout(timer);
  }, [isNavigating]);

  return (
    <Link
      href={DELIVERY_PATH}
      className={`delivery-link ${className ?? ""} ${isDisabled ? "is-disabled" : ""}`}
      title={freeShipping2}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        pointerEvents: isDisabled ? "none" : "auto",
        opacity: isDisabled ? 0.6 : 1,
      }}
    >
      <LottieIcon
        animationData={deliveryAnimation}
        trigger="hover+load"
        size={32}
        isHovered={hovered}
      />
      {freeShipping}
    </Link>
  );
};

export default DeliveryLink;
