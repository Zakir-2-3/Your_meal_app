import { notFound } from "next/navigation";

import ProductClient from "./ProductClient";

import { supabase } from "@/lib/supabase/supabaseClient";

import { Product } from "@/types/product/product";

export default async function ProductData({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const instanceId = String(id);

  try {
    // Запрашиваем товар из Supabase по id
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", instanceId)
      .single();

    if (error) {
      // Код PGRST116 - строка с таким id не найдена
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
      instanceId: instanceId,
    };

    return <ProductClient initialProduct={product} instanceId={instanceId} />;
  } catch (err) {
    console.error("Failed to load product:", err);

    // Если это ошибка notFound(), пробрасываем её дальше (для 404 страницы)
    if ((err as any)?.digest?.startsWith("NEXT_HTTP_ERROR_FALLBACK")) {
      throw err;
    }

    // Все остальные ошибки (сеть, 500) пробрасываем в error.tsx
    throw err;
  }
}
