import { supabaseAdmin } from "../supabase/supabaseAdminClient";
import { deleteUserWithAssets } from "./deleteUserWithAssets";

const USER_RETENTION_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const STALE_CODES_TTL_MS = 2 * 60 * 60 * 1000; // 2 часа
const CLEANUP_INTERVAL_MS = 30 * 60 * 1000; // Не чаще 1 раза в 30 минут

let lastCleanupTimestamp = 0;
let isCleanupRunning = false;

export async function cleanupOldUsers(): Promise<void> {
  const now = Date.now();

  // Защита от частых вызовов и параллельного выполнения
  if (isCleanupRunning || now - lastCleanupTimestamp < CLEANUP_INTERVAL_MS) {
    return;
  }

  isCleanupRunning = true;
  lastCleanupTimestamp = now;

  try {
    // Удаляем просроченные коды подтверждения
    const staleCodesCutoff = new Date(now - STALE_CODES_TTL_MS).toISOString();
    const { error: codesError } = await supabaseAdmin
      .from("VerificationCode")
      .delete()
      .lt("createdAt", staleCodesCutoff);

    if (codesError) {
      console.error("Error cleaning up VerificationCode:", codesError.message);
    }

    // Ищем неактивных пользователей старше 30 дней
    const usersCutoff = new Date(
      now - USER_RETENTION_DAYS * MS_PER_DAY,
    ).toISOString();

    const { data: oldUsers, error: fetchError } = await supabaseAdmin
      .from("users")
      .select("email")
      .lt("createdAt", usersCutoff)
      .limit(50); // Ограничиваем батч, чтобы не упереться в таймаут serverless-функции

    if (fetchError) {
      console.error("Error getting old users:", fetchError.message);
      return;
    }

    if (!oldUsers || oldUsers.length === 0) {
      return;
    }

    for (const user of oldUsers) {
      try {
        await deleteUserWithAssets(user.email);
      } catch (err) {
        console.error(
          `Cleanup failed for ${user.email}:`,
          err instanceof Error ? err.message : err,
        );
      }
    }
  } finally {
    isCleanupRunning = false;
  }
}
