import { signOut } from "next-auth/react";
import { toast } from "react-toastify";

import { AppDispatch, persistor } from "@/store/store";
import { resetCart } from "@/store/slices/cartSlice";
import { setLanguage } from "@/store/slices/languageSlice";
import { resetPromos } from "@/store/slices/promoSlice";
import {
  setAuthStatus,
  setAvatarUrl,
  setEmail,
  setName,
} from "@/store/slices/userSlice";

import { STORAGE_LANG } from "@/constants/app/storageKeys";
import { DEFAULT_AVATAR } from "@/constants/user/defaults";

import { DeleteAccountTranslations } from "@/types/utils/delete-account";

export const deleteAccount = async (
  dispatch: AppDispatch,
  email: string,
  translations: DeleteAccountTranslations,
) => {
  const {
    accountDeleteFailed,
    accountDeleted,
    accountDeleteError,
    deleteAccountAlert,
  } = translations;

  try {
    const confirmed = window.confirm(deleteAccountAlert);
    if (!confirmed) return;

    // Блокируем фоновое автосохранение и Google-синхронизацию на время удаления аккаунта
    sessionStorage.setItem("__account_deleting", "true");
    sessionStorage.setItem("__block_autosave", "true");

    const res = await fetch("/api/user/delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!res.ok) {
      toast.error(accountDeleteError);
      return;
    }

    dispatch(resetCart());
    dispatch(resetPromos());
    dispatch(setAuthStatus(false));
    dispatch(setEmail(""));
    dispatch(setName(""));
    dispatch(setAvatarUrl(DEFAULT_AVATAR));

    // Фиксируем сброс в storage, сохраняя локальные настройки
    await persistor.flush();

    const savedLang = localStorage.getItem(STORAGE_LANG);
    if (savedLang === "en" || savedLang === "ru") {
      dispatch(setLanguage(savedLang));
    }

    toast.success(accountDeleted);
    await signOut({ redirect: false });

    // Даём пользователю увидеть toast об успешном удалении перед редиректом на главную
    setTimeout(() => {
      window.location.replace("/");
    }, 1500);
  } catch {
    toast.error(accountDeleteFailed);
  } finally {
    sessionStorage.removeItem("__block_autosave");
    sessionStorage.removeItem("__account_deleting");
  }
};
