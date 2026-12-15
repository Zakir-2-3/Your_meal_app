import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import {
  calculateBlockedUntil,
  checkResendBlock,
  generateVerificationCode,
  localizedResponse,
  upsertVerificationCode,
} from "@/utils/auth/verificationHelpers";

import { sendVerificationEmail } from "@/lib/email/sendVerificationEmail";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdminClient";
import { cleanupOldUsers } from "@/lib/user/cleanupOldUsers";

const STALE_CODES_TTL_MS = 2 * 60 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

let lastCleanupAt = 0;

// Запускаем очистку неактивных аккаунтов и старых кодов в фоне не чаще раза в сутки, не тормозя регистрацию
const triggerBackgroundCleanup = () => {
  const now = Date.now();
  if (now - lastCleanupAt < CLEANUP_INTERVAL_MS) return;

  lastCleanupAt = now;

  Promise.allSettled([
    cleanupOldUsers(),
    supabaseAdmin
      .from("VerificationCode")
      .delete()
      .lt("createdAt", new Date(now - STALE_CODES_TTL_MS).toISOString()),
  ]).catch((err) => {
    console.error("Background cleanup failed:", err);
  });
};

export async function POST(req: Request) {
  try {
    triggerBackgroundCleanup();

    const body = await req.json();
    const { email, name, password, isResend, lang = "ru" } = body;

    if (!email || !name || !password) {
      return NextResponse.json({ error: "Incorrect data" }, { status: 400 });
    }

    const { data: existingUser, error: userCheckError } = await supabaseAdmin
      .from("users")
      .select("id, password")
      .eq("email", email)
      .maybeSingle();

    if (userCheckError) {
      console.error("Error checking existing user:", userCheckError.message);
      return NextResponse.json({ error: "USER_CHECK_ERROR" }, { status: 500 });
    }

    if (existingUser && !existingUser.password) {
      return localizedResponse(
        lang,
        "Этот email уже привязан к Google-аккаунту.",
        "This email is already linked to a Google account.",
        403,
      );
    }

    if (existingUser && existingUser.password) {
      return localizedResponse(
        lang,
        "Пользователь с таким email уже зарегистрирован. Войдите.",
        "User with this email already registered. Please sign in.",
        409,
      );
    }

    const now = new Date();
    const hashedPassword = await bcrypt.hash(password, 10);

    const { data: existingCodeRow } = await supabaseAdmin
      .from("VerificationCode")
      .select("*")
      .eq("email", email)
      .eq("purpose", "register")
      .maybeSingle();

    const existingCode = existingCodeRow || null;

    // Повторная отправка кода по запросу пользователя
    if (isResend) {
      if (!existingCode) {
        return NextResponse.json(
          { error: "No registration found for resubmission" },
          { status: 404 },
        );
      }

      const blockResult = checkResendBlock(existingCode, now);
      if (blockResult.error) {
        return localizedResponse(
          lang,
          blockResult.error.messageRu,
          blockResult.error.messageEn,
          blockResult.error.status,
          { blockedUntil: existingCode.blockedUntil },
        );
      }

      const effectiveAttempts = blockResult.effectiveAttempts;
      const { code: newCode, expires_at } = generateVerificationCode(now);
      const blockedUntil = calculateBlockedUntil(effectiveAttempts + 1, now);

      const { error: updateError, data: updatedData } =
        await upsertVerificationCode(
          supabaseAdmin,
          email,
          "register",
          {
            code: newCode,
            expires_at,
            attempts: effectiveAttempts + 1,
            blockedUntil,
          },
          true,
        );

      if (updateError) {
        console.error("Error updating VerificationCode:", updateError);
        return NextResponse.json({ error: "RESEND_ERROR" }, { status: 500 });
      }

      await sendVerificationEmail(newCode, email, lang, true);

      return localizedResponse(
        lang,
        "Код повторно отправлен",
        "Verification code resent",
        200,
        {
          blockedUntil: updatedData?.[0]?.blockedUntil || null,
          attempts: effectiveAttempts + 1,
        },
      );
    }

    // Предыдущий код ещё действителен — не отправляем дубликат
    if (existingCode && new Date(existingCode.expires_at) > now) {
      return localizedResponse(
        lang,
        "Код уже был отправлен. Введите его или запросите повторно.",
        "The code has already been sent. Please enter it or request again.",
        208,
        { blockedUntil: existingCode.blockedUntil || null },
      );
    }

    // Предыдущий код истёк — обновляем код и счётчик попыток
    if (existingCode && new Date(existingCode.expires_at) <= now) {
      const blockResult = checkResendBlock(existingCode, now);
      if (blockResult.error) {
        return localizedResponse(
          lang,
          blockResult.error.messageRu,
          blockResult.error.messageEn,
          blockResult.error.status,
          { blockedUntil: existingCode.blockedUntil },
        );
      }

      const effectiveAttempts = blockResult.effectiveAttempts;
      const { code: newCode, expires_at: newExpiresAt } =
        generateVerificationCode(now);
      const blockedUntil = calculateBlockedUntil(effectiveAttempts + 1, now);

      const { error: updateError } = await upsertVerificationCode(
        supabaseAdmin,
        email,
        "register",
        {
          code: newCode,
          expires_at: newExpiresAt,
          attempts: effectiveAttempts + 1,
          blockedUntil,
        },
        true,
      );

      if (updateError) {
        console.error("Error updating expired code:", updateError);
        return NextResponse.json(
          { error: "VERIFICATION_UPDATE_ERROR" },
          { status: 500 },
        );
      }

      await sendVerificationEmail(newCode, email, lang);

      return localizedResponse(
        lang,
        "Код отправлен на почту",
        "Verification code sent to your email",
        200,
        { blockedUntil, attempts: effectiveAttempts + 1 },
      );
    }

    // Первичная регистрация — создаём новую запись и отправляем письмо
    const { code, expires_at } = generateVerificationCode(now);

    const { error: upsertError } = await upsertVerificationCode(
      supabaseAdmin,
      email,
      "register",
      {
        name,
        password: hashedPassword,
        code,
        expires_at,
        attempts: 1,
      },
      false,
    );

    if (upsertError) {
      console.error("Error upserting record:", upsertError);
      await supabaseAdmin
        .from("VerificationCode")
        .delete()
        .eq("email", email)
        .eq("purpose", "register");

      return NextResponse.json(
        { error: "VERIFICATION_INSERT_ERROR" },
        { status: 500 },
      );
    }

    // Если письмо не ушло, удаляем запись из БД, чтобы пользователь мог повторить попытку
    try {
      await sendVerificationEmail(code, email, lang);
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError);
      await supabaseAdmin
        .from("VerificationCode")
        .delete()
        .eq("email", email)
        .eq("purpose", "register");

      return NextResponse.json({ error: "EMAIL_SEND_FAILED" }, { status: 500 });
    }

    return localizedResponse(
      lang,
      "Код отправлен на почту",
      "Verification code sent to your email",
      200,
      { blockedUntil: null },
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
