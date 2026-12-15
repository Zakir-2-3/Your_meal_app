import { supabaseAdmin } from "@/lib/supabase/supabaseAdminClient";

export async function deleteUserWithAssets(email: string) {
  // Удаление аватарок из Storage
  const { data: files, error: listError } = await supabaseAdmin.storage
    .from("avatars")
    .list("", { search: email });

  if (listError) {
    throw new Error(`Avatar list error: ${listError.message}`);
  }

  const userAvatars =
    files
      ?.filter((file) => file.name.startsWith(`${email}_`))
      .map((file) => file.name) || [];

  if (userAvatars.length > 0) {
    const { error: removeError } = await supabaseAdmin.storage
      .from("avatars")
      .remove(userAvatars);

    if (removeError) {
      throw new Error(`Avatar remove error: ${removeError.message}`);
    }
  }

  // Удаление заказов пользователя
  const { error: deleteOrdersError } = await supabaseAdmin
    .from("orders")
    .delete()
    .eq("user_email", email);

  if (deleteOrdersError) {
    console.error(
      `Orders delete error for ${email}:`,
      deleteOrdersError.message,
    );
    // Не прерываем процесс, удаление пользователя важнее
  }

  // Удаление временных кодов верификации, если остались
  const { error: deleteCodesError } = await supabaseAdmin
    .from("VerificationCode")
    .delete()
    .eq("email", email);

  if (deleteCodesError) {
    console.error(
      `VerificationCode delete error for ${email}:`,
      deleteCodesError.message,
    );
  }

  // Удаление самого пользователя
  const { error: deleteUserError } = await supabaseAdmin
    .from("users")
    .delete()
    .eq("email", email);

  if (deleteUserError) {
    throw new Error(`User delete error: ${deleteUserError.message}`);
  }
}
