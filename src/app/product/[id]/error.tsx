"use client";

import { useEffect, useRef, useState } from "react";

import { toast } from "react-toastify";

import { useTranslate } from "@/hooks/app/useTranslate";

import "@/styles/NotFoundPage.scss";

let lastToastTime = 0;
let lastRetryTime = 0;
const COOLDOWN = 3000;

export default function ProductError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useTranslate();

  const [isRetrying, setIsRetrying] = useState(() => {
    return Date.now() - lastRetryTime < COOLDOWN;
  });

  const toastShown = useRef(false);

  useEffect(() => {
    if (!toastShown.current) {
      console.error("Ошибка на странице товара:", error);

      if (Date.now() - lastToastTime > COOLDOWN) {
        toast.error(t.toastTr.dataLoadError || "Failed to load data.");
        lastToastTime = Date.now();
      }
      toastShown.current = true;
    }
  }, [t, error]);

  useEffect(() => {
    if (isRetrying) {
      const timer = setTimeout(() => {
        setIsRetrying(false);
      }, COOLDOWN);
      return () => clearTimeout(timer);
    }
  }, [isRetrying]);

  const handleRetry = () => {
    if (isRetrying) return;

    lastRetryTime = Date.now();
    setIsRetrying(true);

    reset();
  };

  return (
    <section className="product-section">
      <div className="container">
        <div className="content-wrapper content-wrapper--error">
          <p className="food-section__empty">
            <b>{t.product.productPageNetworkError1 || "Error!"}</b>
            {t.product.productPageNetworkError2 ||
              "Failed to load product page."}
          </p>
          <button
            onClick={handleRetry}
            disabled={isRetrying}
            className="product-error__btn"
          >
            {t.buttons.tryAgain || "Try again"}
          </button>
        </div>
      </div>
    </section>
  );
}
