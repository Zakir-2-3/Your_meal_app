import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";

const BLOCK_DURATION_MS = 2 * 60 * 60 * 1000; // 2 часа
const CODE_TTL_MS = 10 * 60 * 1000; // 10 минут
const DB_TIMEOUT_MS = 15000; // 15 секунд

export function checkResendBlock(
  existingCode: {
    attempts?: number;
    blockedUntil?: string | null;
  },
  now: Date,
  maxAttempts = 3,
):
  | {
      error: { status: number; messageRu: string; messageEn: string };
      effectiveAttempts?: undefined;
    }
  | { error?: undefined; effectiveAttempts: number } {
  const attempts = existingCode.attempts ?? 0;
  const blockedUntil = existingCode.blockedUntil
    ? new Date(existingCode.blockedUntil)
    : null;
  const isBlocked = blockedUntil && blockedUntil > now;

  if (isBlocked) {
    return {
      error: {
        status: 429,
        messageRu: "Слишком много попыток: ",
        messageEn: "Too many attempts: ",
      },
    };
  }

  // После истечения блокировки даём пользователю ещё одну попытку
  const effectiveAttempts =
    blockedUntil && blockedUntil <= now ? Math.max(0, attempts - 1) : attempts;

  if (effectiveAttempts >= maxAttempts) {
    return {
      error: {
        status: 429,
        messageRu: "Слишком много попыток.",
        messageEn: "Too many attempts.",
      },
    };
  }

  return { effectiveAttempts };
}

export function calculateBlockedUntil(
  attempts: number,
  now: Date,
): string | null {
  if (attempts >= 3) {
    return new Date(now.getTime() + BLOCK_DURATION_MS).toISOString();
  }
  return null;
}

export function generateVerificationCode(now: Date) {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expires_at = new Date(now.getTime() + CODE_TTL_MS).toISOString();
  return { code, expires_at };
}

export function localizedResponse(
  lang: "ru" | "en",
  ruText: string,
  enText: string,
  status: number,
  extraFields?: Record<string, unknown>,
) {
  return NextResponse.json(
    { message: lang === "ru" ? ruText : enText, ...extraFields },
    { status },
  );
}

// Защищаем запись в БД от зависания при сетевых сбоях с помощью Promise.race
export async function upsertVerificationCode(
  supabaseAdmin: SupabaseClient,
  email: string,
  purpose: "register" | "recovery",
  data: Record<string, unknown>,
  isUpdate: boolean,
) {
  const dbOperation = async () => {
    if (isUpdate) {
      const { error, data: updatedData } = await supabaseAdmin
        .from("VerificationCode")
        .update(data)
        .eq("email", email)
        .eq("purpose", purpose)
        .select("*");
      return { error, data: updatedData };
    }
    const { error } = await supabaseAdmin
      .from("VerificationCode")
      .upsert([{ email, purpose, ...data }], { onConflict: "email" });
    return { error, data: null };
  };

  try {
    const result = (await Promise.race([
      dbOperation(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("DB_TIMEOUT")), DB_TIMEOUT_MS),
      ),
    ])) as {
      error: { message: string } | null;
      data: Array<{ blockedUntil?: string | null }> | null;
    };

    return result;
  } catch (err) {
    console.error("Supabase upsert timeout or network error:", err);
    return {
      error: {
        message: err instanceof Error ? err.message : "DB_TIMEOUT",
      },
      data: null,
    };
  }
}
