import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState, store } from "@/store/store";
import { hydrateMeta, setMetaSynced } from "@/store/slices/productMetaSlice";
import { setPromoCodes } from "@/store/slices/promoSlice";
import { setItems } from "@/store/slices/cartSlice";
import {
  setAuthStatus,
  setAvatarUrl,
  setBalance,
  setEmail,
  setGoogleSignIn,
  setName,
  setUserDataLoaded,
} from "@/store/slices/userSlice";

import { useTranslate } from "@/hooks/app/useTranslate";

import { mergeCarts } from "@/utils/cart/mergeCarts";
import { signOut } from "@/utils/auth/signOut";

import {
  loadUserRequest,
  syncUserMetaRequest,
  updateUserRequest,
} from "@/lib/api/userApi";

import { DEFAULT_AVATAR } from "@/constants/user/defaults";
import { GEO_STATUS } from "@/constants/user/geoStatus";

export const useSyncNextAuthUser = () => {
  const { data: session, status } = useSession();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslate();

  const hasSyncedRef = useRef(false);
  const localCartRef = useRef(store.getState().cart.items);

  const { avatarUrl, name } = useSelector((state: RootState) => state.user);
  const isGoogleUser = Boolean(session?.user?.image);

  // Сбрасываем флаг синхронизации при выходе из аккаунта
  useEffect(() => {
    if (status === "unauthenticated") {
      hasSyncedRef.current = false;
      dispatch(setUserDataLoaded(true));
      sessionStorage.removeItem("preLoginCartCount");
    }
  }, [status, dispatch]);

  // Загружаем профиль и объединяем локальные данные с серверными после входа
  useEffect(() => {
    const loadData = async () => {
      if (
        status !== "authenticated" ||
        !session?.user?.email ||
        hasSyncedRef.current
      ) {
        return;
      }

      hasSyncedRef.current = true;
      sessionStorage.setItem(
        "preLoginCartCount",
        String(localCartRef.current.length),
      );
      localCartRef.current = store.getState().cart.items;

      dispatch(setUserDataLoaded(false));
      dispatch(setAuthStatus(true));
      dispatch(setEmail(session.user.email));

      if (isGoogleUser) {
        if (!name && session.user.name) dispatch(setName(session.user.name));

        const isDefaultAvatar = !avatarUrl || avatarUrl === DEFAULT_AVATAR;

        if (isDefaultAvatar && session.user.image) {
          dispatch(setAvatarUrl(session.user.image));
        }
      }

      try {
        const res = await loadUserRequest(session.user.email);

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

        if (!res.ok) throw new Error("Failed to load");
        const data = await res.json();

        if (data.name) dispatch(setName(data.name));
        dispatch(
          setAvatarUrl(data.avatar || session.user.image || DEFAULT_AVATAR),
        );

        // Слияние гостевой корзины с корзиной из БД
        const dbCart = data.cart || [];
        const localCart = localCartRef.current;

        if (localCart.length > 0 || dbCart.length > 0) {
          const mergedCart = mergeCarts(dbCart, localCart);
          await updateUserRequest({
            email: session.user.email,
            cart: mergedCart,
          });
          dispatch(setItems(mergedCart));
        }

        if (data.promoCodes) {
          dispatch(
            setPromoCodes({
              activated: data.promoCodes.activated || [],
              customAvailable: data.promoCodes.customAvailable || [],
            }),
          );
        }

        dispatch(setBalance(data.balance || 0));

        // Сохраняем локально определённый город, если он валиден
        const localCity = store.getState().user.geoCity;
        if (
          localCity &&
          localCity !== GEO_STATUS.DISABLED &&
          localCity !== GEO_STATUS.NOT_SUPPORTED &&
          localCity !== GEO_STATUS.NOT_DEFINED
        ) {
          await updateUserRequest({
            email: session.user.email,
            city: localCity,
          });
        }

        // Синхронизация рейтингов и избранного
        try {
          const localRatings = store.getState().productMeta.ratings;
          const localFavorites = store.getState().productMeta.favorites;
          const metaRes = await syncUserMetaRequest(session.user.email);

          if (metaRes.ok) {
            const meta = await metaRes.json();
            const serverRatings = meta.ratings || {};
            const serverFavorites = meta.favorites || [];

            if (
              Object.keys(serverRatings).length === 0 &&
              Object.keys(localRatings).length > 0
            ) {
              updateUserRequest({
                email: session.user.email,
                ratings: localRatings,
                favorites: localFavorites,
              }).catch(console.warn);
              dispatch(setMetaSynced(true));
            } else {
              dispatch(
                hydrateMeta({
                  ratings: serverRatings,
                  favorites: serverFavorites,
                }),
              );
            }
          }
        } catch {
          toast.error(t.toastTr.dataLoadError);
        }

        sessionStorage.removeItem("preLoginCartCount");
        dispatch(setUserDataLoaded(true));
        sessionStorage.removeItem("googleAuthPending");
        dispatch(setGoogleSignIn(false));
      } catch (err) {
        console.error("Error loading user data:", err);
        sessionStorage.removeItem("preLoginCartCount");
        dispatch(setItems(localCartRef.current));
        toast.error(t.toastTr.dataLoadError);
        dispatch(setGoogleSignIn(false));
        dispatch(setUserDataLoaded(true));
      }
    };

    loadData();
  }, [status, session, dispatch, isGoogleUser, name, avatarUrl, t]);
};
