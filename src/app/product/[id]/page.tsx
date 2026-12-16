import { Suspense } from "react";

import ProductData from "./ProductData";

import ProductPageSkeleton from "@/ui/skeletons/ProductPageSkeleton";
import LoadingSpinner from "@/ui/loaders/LoadingSpinner";

// Включаем ISR: страница будет кэшироваться на 60 секунд
export const revalidate = 60;

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <section className="product-section">
      <div className="container">
        <Suspense
          fallback={
            <>
              <div className="nav-buttons-placeholder" />
              <ProductPageSkeleton />
              <div className="overlay-loading" />
              <div className="overlay-spinner">
                <LoadingSpinner />
              </div>
            </>
          }
        >
          <ProductData params={params} />
        </Suspense>
      </div>
    </section>
  );
}
