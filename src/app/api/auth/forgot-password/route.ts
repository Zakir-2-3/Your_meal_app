import { NextResponse } from "next/server";

import {
  generateVerificationCode,
  localizedResponse,
} from "@/utils/auth/verificationHelpers";

import { sendPasswordRecoveryEmail } from "@/lib/email/sendPasswordRecoveryEmail";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdminClient";

const RECOVERY_BLOCK_DURATION_MS = 2 * 60 * 60 * 1000; // 2 часа

export async function POST(req: Request) {
  try {
    const { email, lang = "ru" } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email required" }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Параллельно запрашиваем пользователя и все коды для этого email
    const [{ data: user }, { data: codes }] = await Promise.all([
      supabaseAdmin
        .from("users")
        .select("id, password")
        .eq("email", normalizedEmail)
        .maybeSingle(),
      supabaseAdmin
        .from("VerificationCode")
        .select("*")
        .eq("email", normalizedEmail),
    ]);

    const pending = codes?.find((c) => c.purpose === "register");
    const existingCode = codes?.find((c) => c.purpose === "recovery");

    // Запрещаем сброс пароля для Google-аккаунтов и неподтверждённых регистраций
    if (user && user.password === null) {
      return localizedResponse(
        lang,
        "Этот аккаунт использует вход через Google. Сброс пароля недоступен.",
        "This account uses Google Sign-in. Password reset is not available.",
        403,
      );
    }

    if (!user && pending) {
      return localizedResponse(
        lang,
        "Почта ещё не подтверждена. Войдите для завершения регистрации.",
        "This email is not confirmed yet. Please complete registration.",
        403,
      );
    }

    if (!user) {
      return localizedResponse(
        lang,
        "Пользователь с таким email не найден",
        "User with this email not found",
        404,
      );
    }

    const now = new Date();

    if (
      existingCode?.blockedUntil &&
      new Date(existingCode.blockedUntil) > now
    ) {
      return localizedResponse(
        lang,
        "Слишком много попыток. Код уже был отправлен ранее.",
        "Too many attempts. The code has already been sent earlier.",
        429,
        { blockedUntil: existingCode.blockedUntil },
      );
    }

    const { code: verificationCode, expires_at } =
      generateVerificationCode(now);
    const attempts = (existingCode?.attempts || 0) + 1;

    const blockedUntil =
      attempts >= 2
        ? new Date(now.getTime() + RECOVERY_BLOCK_DURATION_MS).toISOString()
        : null;

    const updateData = {
      code: verificationCode,
      expires_at,
      attempts,
      name: null,
      password: null,
      blockedUntil,
    };

    if (existingCode) {
      const { error: updateError } = await supabaseAdmin
        .from("VerificationCode")
        .update(updateData)
        .eq("email", normalizedEmail)
        .eq("purpose", "recovery");

      if (updateError) throw updateError;
    } else {
      const { error: insertError } = await supabaseAdmin
        .from("VerificationCode")
        .insert({
          email: normalizedEmail,
          code: verificationCode,
          expires_at,
          attempts,
          purpose: "recovery",
        });

      if (insertError) throw insertError;
    }

    await sendPasswordRecoveryEmail(normalizedEmail, verificationCode, lang);

    return localizedResponse(
      lang,
      "Код восстановления отправлен на почту",
      "Password recovery code has been sent to your email",
      200,
      { blockedUntil },
    );
  } catch (error) {
    console.error(
      "Password recovery error:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
