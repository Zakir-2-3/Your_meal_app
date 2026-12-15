import { NextResponse } from "next/server";

import { verifySchema } from "@/lib/validations/authSchema";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdminClient";

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const parsed = verifySchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Email and code required" },
        { status: 400 },
      );
    }

    const { email, code, city } = parsed.data;

    const { data: record, error: searchError } = await supabaseAdmin
      .from("VerificationCode")
      .select("*")
      .eq("email", email)
      .eq("purpose", "register")
      .maybeSingle();

    if (searchError) {
      console.error("VerificationCode search error:", searchError.message);
      return NextResponse.json(
        { error: "Database connection error, please try again" },
        { status: 503 },
      );
    }

    if (!record || record.code !== code) {
      return NextResponse.json({ error: "Invalid code" }, { status: 400 });
    }

    if (record.expires_at && new Date(record.expires_at) < new Date()) {
      return NextResponse.json({ error: "CODE_EXPIRED" }, { status: 400 });
    }

    // Проверяем, не был ли пользователь уже создан (двойной клик)
    const { data: existingUser } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("email", record.email)
      .maybeSingle();

    if (!existingUser) {
      const { error: insertError } = await supabaseAdmin.from("users").insert({
        email: record.email,
        name: record.name,
        password: record.password,
        isVerified: true,
        balance: 0,
        cart: [],
        promoCodes: [],
        avatar: "",
        city,
      });

      if (insertError) {
        console.error("Error creating user:", insertError.message);
        return NextResponse.json(
          { error: "Error creating user" },
          { status: 500 },
        );
      }
    }

    const { error: deleteError } = await supabaseAdmin
      .from("VerificationCode")
      .delete()
      .eq("email", email);

    if (deleteError) {
      console.error("Error deleting VerificationCode:", deleteError.message);
    }

    return NextResponse.json({ message: "Email confirmed, account created" });
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
