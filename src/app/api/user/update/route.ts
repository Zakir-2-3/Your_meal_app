import { NextRequest, NextResponse } from "next/server";

import { supabaseAdmin } from "@/lib/supabase/supabaseAdminClient";

export async function POST(req: NextRequest) {
  try {
    const {
      email,
      name,
      cart,
      balance,
      promoCodes,
      avatar,
      city,
      ratings,
      favorites,
    } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const updateData: Record<string, unknown> = {};

    if (typeof name === "string" && name.trim().length > 0) {
      updateData.name = name.trim();
    }
    if (Array.isArray(cart)) updateData.cart = cart;
    if (typeof balance === "number") updateData.balance = balance;
    if (promoCodes && typeof promoCodes === "object") {
      updateData.promoCodes = promoCodes;
    }
    if (typeof avatar === "string" && avatar.length > 0) {
      updateData.avatar = avatar;
    }
    if (typeof city === "string" && city.length > 0) {
      updateData.city = city;
    }
    if (ratings && typeof ratings === "object") {
      updateData.ratings = ratings;
    }
    if (Array.isArray(favorites)) {
      updateData.favorites = favorites;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No valid data provided for update" },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from("users")
      .update(updateData)
      .eq("email", normalizedEmail)
      .select("email")
      .maybeSingle();

    if (error) {
      console.error("Error updating user data:", error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Saving error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
