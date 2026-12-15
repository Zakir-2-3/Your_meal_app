import { notFound } from "next/navigation";

import ProductClient from "./ProductClient";

import { supabase } from "@/lib/supabase/supabaseClient";

import type { ProductDataProps } from "@/types/components/product/product-data";
import type { Product } from "@/types/product/product";

const ProductData = async ({ params }: ProductDataProps) => {
  const { id } = await params;
  const instanceId = String(id);

  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", instanceId)
      .single();

    if (error) {
      // Код PGRST116 в PostgREST - запись с таким id не найдена
      if (error.code === "PGRST116") {
        notFound();
      }
      throw new Error(`Supabase error: ${error.message}`);
    }

    if (!data) {
      notFound();
    }

    const product = {
      ...(data as Product),
      id: instanceId,
      originalId: data.id,
      instanceId,
    };

    return <ProductClient initialProduct={product} instanceId={instanceId} />;
  } catch (err) {
    // Если сработал вызов notFound(), пробрасываем системную ошибку
    if (
      typeof err === "object" &&
      err !== null &&
      "digest" in err &&
      typeof err.digest === "string" &&
      err.digest.startsWith("NEXT_HTTP_ERROR_FALLBACK")
    ) {
      throw err;
    }

    console.error("Failed to load product:", err);
    throw err;
  }
};

export default ProductData;
