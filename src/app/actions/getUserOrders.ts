"use server";

import { supabaseAdmin } from "@/lib/supabase/supabaseAdminClient";

import { Order } from "@/types/user/order";

export async function getUserOrders(
  email: string,
): Promise<{ success: boolean; data: Order[] }> {
  if (!email) return { success: false, data: [] };

  try {
    const { data, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("user_email", email)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return { success: true, data: (data as Order[]) || [] };
  } catch (err) {
    console.error("Failed to fetch orders:", err);
    return { success: false, data: [] };
  }
}
