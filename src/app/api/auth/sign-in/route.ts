import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { supabaseAdmin } from "@/lib/supabase/supabaseAdminClient";
import { cleanupOldUsers } from "@/lib/user/cleanupOldUsers";

const STALE_CODES_TTL_MS = 2 * 60 * 60 * 1000; // 2 часа

export async function POST(req: Request) {
  try {
    await cleanupOldUsers();
    await supabaseAdmin
      .from("VerificationCode")
      .delete()
      .lt("createdAt", new Date(Date.now() - STALE_CODES_TTL_MS).toISOString());

    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ code: "missing_fields" }, { status: 400 });
    }

    const { data: user, error } = await supabaseAdmin
      .from("users")
      .select("id, email, password, name")
      .eq("email", email)
      .maybeSingle();

    if (error || !user || !user.password) {
      return NextResponse.json({ code: "email_not_found" }, { status: 401 });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return NextResponse.json({ code: "invalid_password" }, { status: 401 });
    }

    // Очищаем неиспользованный код восстановления, если пользователь вспомнил пароль и вошёл
    await supabaseAdmin
      .from("VerificationCode")
      .delete()
      .eq("email", email)
      .eq("purpose", "recovery");

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    console.error("Sign in error:", error);
    return NextResponse.json({ code: "server_error" }, { status: 500 });
  }
}
