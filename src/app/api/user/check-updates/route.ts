import { NextResponse } from "next/server";

import { supabaseAdmin } from "@/lib/supabase/supabaseAdminClient";
import { checkPasswordMatch } from "@/lib/user/checkPasswordMatch";

export async function POST(req: Request) {
  try {
    const { email, newName, newPassword } = await req.json();

    if (!email) {
      return NextResponse.json({ message: "Email required" }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const { data: user, error } = await supabaseAdmin
      .from("users")
      .select("name")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (error || !user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const nameSame = newName ? newName.trim() === user.name : false;

    let passwordSame = false;
    if (newPassword) {
      try {
        passwordSame = await checkPasswordMatch(normalizedEmail, newPassword);
      } catch {
        return NextResponse.json(
          { message: "Error checking password" },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({ nameSame, passwordSame });
  } catch (err) {
    console.error("Data validation error:", err);
    return NextResponse.json(
      { message: "Data validation error" },
      { status: 500 },
    );
  }
}
