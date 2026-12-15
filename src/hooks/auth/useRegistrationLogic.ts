import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store/store";
import {
  activeRegForm,
  setAuthStatus,
  setEmail,
  setName,
} from "@/store/slices/userSlice";

import { useCleanupOnAuth } from "@/hooks/app/useCleanupOnAuth";
import { useResendTimer } from "@/hooks/app/useResendTimer";
import { useTranslate } from "@/hooks/app/useTranslate";

import { processRegistrationResponse } from "@/utils/auth/processRegistrationResponse";
import { syncUserMetaIfAuth } from "@/utils/user/syncUserMeta";

import {
  signInRequest,
  signUpRequest,
  verifyCodeRequest,
} from "@/lib/api/authApi";

import type {
  AuthenticatedUser,
  SignInErrorPayload,
  UseRegistrationLogicProps,
  UseRegistrationLogicReturn,
} from "@/types/auth/registration";
import type { RegForm } from "@/types/auth/user-data";

export const useRegistrationLogic = ({
  loadUserData,
  ui,
}: UseRegistrationLogicProps): UseRegistrationLogicReturn => {
  const dispatch = useDispatch<AppDispatch>();
  const { t, lang } = useTranslate();
  const doCleanup = useCleanupOnAuth();
  const { canResend, startTimer, formatTime } = useResendTimer();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const methods = useForm<RegForm>({ mode: "onChange" });
  const verifyMethods = useForm<{ code: string }>({ mode: "onChange" });
  const { setError } = methods;

  const handleSignInError = useCallback(
    (errorData: SignInErrorPayload) => {
      if (errorData.code === "email_not_found") {
        toast.error(t.toastTr.userNotFound);
        setError("email", { type: "server", message: t.regForm.emailNotFound });
      } else if (errorData.code === "invalid_password") {
        setError("password", {
          type: "server",
          message: t.formErrors.INVALID_PASSWORD,
        });
      } else {
        toast.error(errorData.message || t.toastTr.signInErrorTr);
      }
    },
    [t, setError],
  );

  const handleSuccessfulAuth = useCallback(
    async (user: AuthenticatedUser) => {
      dispatch(setAuthStatus(true));
      dispatch(setEmail(user.email));
      dispatch(setName(user.name));
      localStorage.removeItem("hasSignedOut");
      await loadUserData(user.email);
      doCleanup();
      toast.success(t.toastTr.signInSuccess);
      dispatch(activeRegForm(false));
      dispatch(syncUserMetaIfAuth());
    },
    [dispatch, loadUserData, doCleanup, t],
  );

  const handleSignIn = useCallback(
    async (data: RegForm) => {
      setIsSubmitting(true);
      try {
        const res = await signInRequest(data.email, data.password);
        if (!res.ok) {
          const errorData: SignInErrorPayload = await res.json();
          handleSignInError(errorData);
          return;
        }
        const user: AuthenticatedUser = await res.json();
        await handleSuccessfulAuth(user);
      } catch {
        toast.error(t.toastTr.signInOrServerError);
      } finally {
        setIsSubmitting(false);
      }
    },
    [handleSignInError, handleSuccessfulAuth, t],
  );

  const handleSignUp = useCallback(
    async (data: RegForm) => {
      setIsSubmitting(true);
      try {
        const city = ui.geoCity || localStorage.getItem("city") || "";
        const res = await signUpRequest(data, city, lang);
        const result = await res.json();

        await processRegistrationResponse({
          data,
          res,
          result,
          t,
          ui,
          dispatch,
          startTimer,
          onSuccess: doCleanup,
        });
      } catch {
        toast.error(t.toastTr.registrationError);
      } finally {
        setIsSubmitting(false);
      }
    },
    [t, ui, lang, dispatch, startTimer, doCleanup],
  );

  const handleSubmitForm = useCallback(
    async (data: RegForm) => {
      if (ui.isSignUpMode) await handleSignUp(data);
      else await handleSignIn(data);
    },
    [ui.isSignUpMode, handleSignUp, handleSignIn],
  );

  const handleVerifySubmit = useCallback(
    async ({ code }: { code: string }) => {
      setIsSubmitting(true);
      try {
        const city = ui.geoCity || localStorage.getItem("city") || "";
        const res = await verifyCodeRequest(ui.localEmail, String(code), city);

        if (!res.ok) {
          const result = await res.json();
          if (result.error === "CODE_EXPIRED") {
            toast.error(t.toastTr.codeExpired);
            return;
          }
          setAttempts((prev) => prev + 1);
          throw new Error("Code is incorrect");
        }

        toast.success(t.toastTr.successfulRegistration);
        dispatch(setAuthStatus(true));
        dispatch(setEmail(ui.localEmail));
        if (ui.localName) dispatch(setName(ui.localName));
        localStorage.removeItem("hasSignedOut");
        await loadUserData(ui.localEmail);
        dispatch(activeRegForm(false));
        dispatch(syncUserMetaIfAuth());
      } catch {
        toast.error(t.toastTr.invalidCode);
      } finally {
        setIsSubmitting(false);
      }
    },
    [ui.localEmail, ui.localName, ui.geoCity, t, dispatch, loadUserData],
  );

  // Сбрасываем ошибки валидации при смене языка, чтобы тексты ошибок обновились
  useEffect(() => {
    methods.clearErrors();
    verifyMethods.clearErrors();
  }, [lang, methods, verifyMethods]);

  return {
    methods,
    verifyMethods,
    handleSubmitForm,
    handleVerifySubmit,
    canResend,
    startTimer,
    formatTime,
    attempts,
    setAttempts,
    doCleanup,
    t,
    isSubmitting,
  };
};
