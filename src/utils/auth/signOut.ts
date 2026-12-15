"use client";

import { signOut as nextAuthSignOut } from "next-auth/react";
import { toast } from "react-toastify";

import type { AppDispatch, RootState } from "@/store/store";
import { persistor, store } from "@/store/store";
import { resetCart } from "@/store/slices/cartSlice";
import { resetPromos } from "@/store/slices/promoSlice";
import { setLanguage } from "@/store/slices/languageSlice";
import { resetUser, setGeoCity } from "@/store/slices/userSlice";

import { detectGeoCity } from "@/utils/common/geo";

import { cancelPendingAutoSave } from "@/middleware/autoSaveMiddleware";

import { updateUserRequest } from "@/lib/api/userApi";

import { STORAGE_LANG } from "@/constants/app/storageKeys";

export const signOut = async (
  dispatch: AppDispatch,
  translations: { signOutError: string; signOutSuccess: string },
  onSuccess?: (redirectUrl: string) => void,
  skipSave = false,
) => {
  const { signOutError, signOutSuccess } = translations;

  // Блокируем фоновое автосохранение и Google-синхронизацию на время выхода
  sessionStorage.setItem("__sign_out_in_progress", "true");
  sessionStorage.setItem("__block_autosave", "true");
  cancelPendingAutoSave();

  try {
    const state: RootState = store.getState();
    const { email, name, balance, avatarUrl, geoCity } = state.user;
    const { items: cart } = state.cart;
    const { activated, customAvailable } = state.promo;
    const { ratings, favorites } = state.productMeta;

    // Фиксируем актуальное состояние профиля в БД до очистки локального store
    if (email && !skipSave) {
      await updateUserRequest({
        email,
        name,
        cart,
        balance,
        avatar: avatarUrl,
        promoCodes: {
          activated,
          customAvailable,
        },
        ratings,
        favorites,
        city: geoCity || undefined,
      });
    }

    await nextAuthSignOut({ redirect: false });

    const currentCity = geoCity || localStorage.getItem("city");

    dispatch(resetCart());
    dispatch(resetPromos());
    dispatch(resetUser());

    await persistor.flush();

    // Восстанавливаем язык и город пользователя после сброса persist
    const savedLang = localStorage.getItem(STORAGE_LANG);
    if (savedLang === "en" || savedLang === "ru") {
      dispatch(setLanguage(savedLang));
    }

    if (currentCity) {
      dispatch(setGeoCity(currentCity));
      localStorage.setItem("city", currentCity);
    } else {
      const geoResult = await detectGeoCity();
      const resolvedCity = geoResult.ok ? geoResult.city : geoResult.reason;
      dispatch(setGeoCity(resolvedCity));
      localStorage.setItem("city", resolvedCity);
    }

    toast.success(signOutSuccess);

    if (onSuccess) onSuccess("/");
    else window.location.replace("/");
  } catch (error) {
    console.error("Sign out error:", error);
    toast.error(signOutError);
  } finally {
    sessionStorage.removeItem("__sign_out_in_progress");
    sessionStorage.removeItem("__block_autosave");
  }
};
