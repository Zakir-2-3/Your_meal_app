import { useEffect } from "react";
import { toast } from "react-toastify";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { setItems } from "@/store/slices/cartSlice";
import { setAuthStatus, setEmail } from "@/store/slices/userSlice";

import { useTranslate } from "@/hooks/app/useTranslate";

import { syncUserMetaIfAuth } from "@/utils/user/syncUserMeta";

import { UseRegistrationFormLogicProps } from "@/types/hooks/use-registration-form-logic";

export const useRegistrationFormLogic = ({
  ui,
  logic,
  loadUserData,
}: UseRegistrationFormLogicProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const { t } = useTranslate();
  const { data: session } = useSession();

  const isAuth = useSelector((state: RootState) => state.user.isAuth);
  const isGoogleUser = session?.user?.image?.includes("googleusercontent");

  const handleOverlayClick = () => {
    if (ui.closing) return;
    if (ui.step !== "form" || ui.forgotMode) return;

    const values = logic.methods.getValues();
    const isEmpty = !values.name && !values.email && !values.password;

    if (isEmpty) {
      ui.handleCloseForm();
    }
  };

  const handleSetNewPasswordSubmit = async (data: { password: string }) => {
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: ui.localEmail, password: data.password }),
    });

    const result = await res.json();

    if (!res.ok) {
      toast.error(result.message || t.toastTr.passwordResetError);
      return;
    }

    toast.success(t.toastTr.passwordUpdated);
    dispatch(setAuthStatus(true));
    dispatch(setEmail(ui.localEmail));
    await loadUserData(ui.localEmail);
    ui.handleCloseForm();
    dispatch(syncUserMetaIfAuth());
  };

  useEffect(() => {
    ui.handleCloseForm();
  }, [pathname, ui.handleCloseForm]);

  useEffect(() => {
    if (ui.isFormOpen) {
      logic.methods.reset();
    }
  }, [ui.isFormOpen, logic.methods]);

  // Показываем ошибку из query-параметров после OAuth-редиректа и очищаем URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "EmailAlreadyRegistered") {
      toast.error(t.toastTr.emailAlreadyRegisteredByPassword);
      const url = new URL(window.location.href);
      url.searchParams.delete("error");
      window.history.replaceState({}, "", url.toString());
    }
  }, [t.toastTr.emailAlreadyRegisteredByPassword]);

  // Переносим корзину и синхронизируем профиль после входа через Google
  useEffect(() => {
    if (
      sessionStorage.getItem("__sign_out_in_progress") === "true" ||
      sessionStorage.getItem("__account_deleting") === "true" ||
      localStorage.getItem("hasSignedOut") === "true"
    ) {
      return;
    }

    if (session?.user?.email && isGoogleUser && !isAuth) {
      const savedCart = JSON.parse(
        sessionStorage.getItem("googleAuthCart") || "[]",
      );
      if (savedCart.length > 0) {
        dispatch(setItems(savedCart));
        sessionStorage.removeItem("googleAuthCart");
      }
      dispatch(syncUserMetaIfAuth());
      ui.handleCloseForm();
    }
  }, [session, isGoogleUser, isAuth, dispatch, loadUserData, ui]);

  return {
    isGoogleUser,
    isAuth,
    handleOverlayClick,
    handleSetNewPasswordSubmit,
  };
};
