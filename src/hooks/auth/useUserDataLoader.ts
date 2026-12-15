import { useCallback } from "react";
import { toast } from "react-toastify";

import { useDispatch } from "react-redux";
import { store } from "@/store/store";
import type { AppDispatch } from "@/store/store";
import { setItems } from "@/store/slices/cartSlice";
import { setPromoCodes } from "@/store/slices/promoSlice";
import {
  setAuthStatus,
  setAvatarUrl,
  setBalance,
  setEmail,
  setName,
  setUserDataLoaded,
} from "@/store/slices/userSlice";

import { useTranslate } from "@/hooks/app/useTranslate";

import { signOut } from "@/utils/auth/signOut";
import { mergeCarts } from "@/utils/cart/mergeCarts";
import { syncUserCity } from "@/utils/user/syncUserCity";

import { loadUserRequest, updateUserRequest } from "@/lib/api/userApi";

import { DEFAULT_AVATAR } from "@/constants/user/defaults";

import type { CartItem } from "@/types/product/item";
import type { LoadedUserPayload } from "@/types/user/user-data";

export const useUserDataLoader = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslate();

  const syncCart = useCallback(
    async (email: string, dbCart?: CartItem[]) => {
      const savedCart: CartItem[] = JSON.parse(
        sessionStorage.getItem("googleAuthCart") || "[]",
      );
      const localCart =
        savedCart.length > 0 ? savedCart : store.getState().cart.items;

      if (savedCart.length > 0) {
        sessionStorage.removeItem("googleAuthCart");
      }

      const safeDbCart = dbCart || [];

      if (localCart.length === 0) {
        dispatch(setItems(safeDbCart));
        return;
      }

      if (safeDbCart.length === 0) {
        await updateUserRequest({ email, cart: localCart }).catch((err) =>
          console.error("Cart sync failed (non-critical):", err),
        );
        dispatch(setItems(localCart));
        return;
      }

      const mergedCart = mergeCarts(safeDbCart, localCart);
      await updateUserRequest({ email, cart: mergedCart }).catch((err) =>
        console.error("Cart sync failed (non-critical):", err),
      );
      dispatch(setItems(mergedCart));
    },
    [dispatch],
  );

  const updateUserData = useCallback(
    (data: LoadedUserPayload) => {
      const currentPromoCodes = {
        activated: store.getState().promo.activated ?? [],
        customAvailable: store.getState().promo.customAvailable ?? [],
      };

      let newPromoCodes = {
        activated: [] as string[],
        customAvailable: [] as string[],
      };

      if (data.promoCodes && typeof data.promoCodes === "object") {
        newPromoCodes = {
          activated: Array.isArray(data.promoCodes.activated)
            ? data.promoCodes.activated
            : [],
          customAvailable: Array.isArray(data.promoCodes.customAvailable)
            ? data.promoCodes.customAvailable
            : [],
        };
      } else if (
        currentPromoCodes.activated.length > 0 ||
        currentPromoCodes.customAvailable.length > 0
      ) {
        newPromoCodes = currentPromoCodes;
      }

      if (typeof data.name === "string" && data.name.trim()) {
        dispatch(setName(data.name));
      }
      dispatch(setPromoCodes(newPromoCodes));
      dispatch(setBalance(data.balance || 0));
      dispatch(setAvatarUrl(data.avatar || DEFAULT_AVATAR));
    },
    [dispatch],
  );

  const loadUserData = useCallback(
    async (email: string) => {
      try {
        const res = await loadUserRequest(email);

        if (res.status === 404) {
          await signOut(
            dispatch,
            {
              signOutError: t.toastTr.signOutError || "Sign out error",
              signOutSuccess:
                t.toastTr.accountDeleted || "Account no longer exists",
            },
            undefined,
            true,
          );
          return;
        }

        if (!res.ok) {
          console.error("Request Error", await res.text());
          return;
        }

        const data: LoadedUserPayload = await res.json();

        // Если пользователь не найден в БД, сбрасываем авторизацию
        if (!data || !data.email) {
          console.warn("User not found while loading data");
          if (
            typeof window !== "undefined" &&
            sessionStorage.getItem("__block_autosave") === "true"
          ) {
            return;
          }

          dispatch(setAuthStatus(false));
          dispatch(setEmail(""));
          dispatch(setAvatarUrl(DEFAULT_AVATAR));
          return;
        }

        await syncCart(email, data.cart);
        await syncUserCity(email, data.city ?? "", t.geo, dispatch);
        updateUserData(data);
        dispatch(setUserDataLoaded(true));
      } catch (err) {
        console.error("Error loading user data:", err);
        toast.error(t.toastTr.dataLoadError);
      }
    },
    [dispatch, t, syncCart, updateUserData],
  );

  return { loadUserData };
};
