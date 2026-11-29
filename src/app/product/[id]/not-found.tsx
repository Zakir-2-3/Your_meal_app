"use client";

import { useTranslate } from "@/hooks/app/useTranslate";

import "@/styles/NotFoundPage.scss";

export default function ProductNotFound() {
  const { t } = useTranslate();

  return (
    <section className="product-section">
      <div className="container">
        <div className="content-wrapper content-wrapper--error">
          <p className="food-section__empty">
            <b>¯\_(ツ)_/¯</b>
            <br /> {t.product.nothingFound}
          </p>
        </div>
      </div>
    </section>
  );
}
