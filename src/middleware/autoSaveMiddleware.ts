import type { Action, Dispatch, Middleware } from "@reduxjs/toolkit";
import { RootState } from "@/store/store";

import { updateUserRequest } from "@/lib/api/userApi";

import { IGNORED_ACTIONS } from "@/constants/app/ignoredActions";
import { AUTO_SAVE_ACTIONS } from "@/constants/app/autoSaveActions";

import { UpdateUserPayload } from "@/types/lib/user-api";

const AUTOSAVE_DEBOUNCE_MS = 1000;

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPayload: UpdateUserPayload | null = null;
let isSyncing = false;
let isListenersAttached = false;

const isBlobUrl = (url: string): boolean => url.startsWith("blob:");

const isAutoSaveBlocked = (): boolean => {
  if (typeof window === "undefined") return true;
  return (
    sessionStorage.getItem("__block_autosave") === "true" ||
    sessionStorage.getItem("__sign_out_in_progress") === "true"
  );
};

export const cancelPendingAutoSave = (): void => {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  pendingPayload = null;
};

const flushPendingSync = async (keepalive = false): Promise<void> => {
  if (!pendingPayload || isSyncing || isAutoSaveBlocked()) {
    return;
  }

  // Если браузер точно знает, что сети нет — ждём события "online"
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return;
  }

  const payloadToSend = pendingPayload;
  pendingPayload = null;
  isSyncing = true;

  try {
    const response = await updateUserRequest(payloadToSend, {
      keepalive,
      retries: keepalive ? 0 : 2,
    });

    if (response.status === 404) {
      cancelPendingAutoSave();
      const [{ store }, { signOut }] = await Promise.all([
        import("@/store/store"),
        import("@/utils/auth/signOut"),
      ]);
      await signOut(
        store.dispatch,
        {
          signOutError: "Account not found",
          signOutSuccess: "Account was deleted or no longer exists",
        },
        undefined,
        true,
      );
      return;
    }

    if (!response.ok) {
      throw new Error(`Autosave failed with status ${response.status}`);
    }
  } catch (error) {
    // Если за время запроса не появился более свежий снепшот — возвращаем текущий в очередь
    if (!pendingPayload && !isAutoSaveBlocked()) {
      pendingPayload = payloadToSend;
    }
    console.warn(
      "[AutoSave] Sync deferred due to network/server error:",
      error instanceof Error ? error.message : error,
    );
  } finally {
    isSyncing = false;

    // Если пока шёл запрос, пользователь успел снова изменить корзину — отправляем свежий снепшот
    if (pendingPayload && !keepalive && !isAutoSaveBlocked()) {
      void flushPendingSync(false);
    }
  }
};

const ensureNetworkListeners = (): void => {
  if (typeof window === "undefined" || isListenersAttached) return;
  isListenersAttached = true;

  window.addEventListener("online", () => {
    void flushPendingSync(false);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && pendingPayload) {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      void flushPendingSync(true);
    }
  });
};

export const autoSaveMiddleware: Middleware<
  Dispatch<Action<string>>,
  RootState
> = (store) => (next) => (action) => {
  const result = next(action);

  if (isAutoSaveBlocked()) {
    return result;
  }

  if (typeof action !== "object" || !action || !("type" in action)) {
    return result;
  }

  const actionType = action.type as string;
  if (
    IGNORED_ACTIONS.includes(actionType) ||
    !AUTO_SAVE_ACTIONS.includes(actionType)
  ) {
    return result;
  }

  const state = store.getState();
  const { isAuth, email, balance, avatarUrl, name, geoCity, isUserDataLoaded } =
    state.user;
  const cart = state.cart.items;
  const promoActivated = state.promo.activated;
  const promoAvailable = state.promo.customAvailable;
  const { ratings, favorites, metaSynced } = state.productMeta;

  if (!isAuth || !email || !metaSynced || !isUserDataLoaded) {
    return result;
  }

  if (avatarUrl && isBlobUrl(avatarUrl)) {
    return result;
  }

  ensureNetworkListeners();

  pendingPayload = {
    email,
    name,
    cart,
    balance,
    avatar: avatarUrl,
    promoCodes: {
      activated: promoActivated,
      customAvailable: promoAvailable,
    },
    ratings,
    favorites,
    city: geoCity || undefined,
  };

  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void flushPendingSync(false);
  }, AUTOSAVE_DEBOUNCE_MS);

  return result;
};
