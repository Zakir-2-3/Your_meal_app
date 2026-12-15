import { useState } from "react";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";

import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import {
  activeRegForm,
  setAuthStatus,
  setEmail,
  setName,
} from "@/store/slices/userSlice";

import { useResendTimer } from "@/hooks/app/useResendTimer";
import { useTranslate } from "@/hooks/app/useTranslate";

import { createValidationRules } from "@/utils/auth/validationRules";

import {
  forgotPasswordRequest,
  resetPasswordRequest,
  signInRequest,
} from "@/lib/api/authApi";

import {
  CodeStepData,
  ForgotFormData,
  UseForgotPasswordProps,
  UseForgotPasswordReturn,
} from "@/types/components/auth/forgot-password-form";

export const useForgotPassword = ({
  onCompleteReset,
  loadUserData,
}: UseForgotPasswordProps): UseForgotPasswordReturn => {
  const dispatch = useDispatch<AppDispatch>();
  const { t, lang } = useTranslate();
  const { canResend, startTimer, formatTime } = useResendTimer(10, false);

  const [step, setStep] = useState<"email" | "code">("email");
  const [attempts, setAttempts] = useState(0);
  const [emailInput, setEmailInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const emailForm = useForm<ForgotFormData>({ mode: "onChange" });
  const codeForm = useForm<CodeStepData>({ mode: "onChange" });

  const validationRules = createValidationRules(t.formErrors);

  const handleSubmitEmail = async (data: ForgotFormData) => {
    try {
      const res = await forgotPasswordRequest(data.email, lang);
      const result = await res.json();

      if (res.status === 429) {
        toast.error(result.message || t.toastTr.tooManyAttempts);
        setEmailInput(data.email);
        setStep("code");
        codeForm.reset();

        if (result.blockedUntil) {
          const remaining = Math.ceil(
            (new Date(result.blockedUntil).getTime() - Date.now()) / 1000,
          );
          startTimer(remaining);
        }
        return;
      }

      if (res.status === 403) {
        toast.info(result.error || t.toastTr.emailNotVerified);
        return;
      }

      if (res.status === 404) {
        toast.error(t.toastTr.userNotFound);
        emailForm.setError("email", {
          type: "server",
          message: t.regForm.emailNotFound,
        });
        return;
      }

      if (!res.ok) {
        toast.error(result.message || t.toastTr.codeSendError);
        return;
      }

      toast.success(result.message || t.toastTr.codeSent);
      setEmailInput(data.email);
      setStep("code");

      // После второй отправки кода ставим таймер на 2 часа (7200 сек)
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      startTimer(nextAttempts >= 2 ? 7200 : 10);
    } catch {
      toast.error(t.toastTr.errorSendingCode);
    }
  };

  const handleSubmitCode = async (data: CodeStepData) => {
    if (data.newPassword !== data.repeatPassword) {
      toast.error(t.toastTr.passwordsNotMatch);
      return;
    }

    try {
      const res = await resetPasswordRequest(
        emailInput,
        data.code,
        data.newPassword,
      );
      const result = await res.json();

      if (!res.ok) {
        if (result.message === "INVALID_CODE") {
          toast.error(t.toastTr.invalidCode);
          return;
        }
        if (result.message === "CODE_EXPIRED") {
          toast.error(t.toastTr.codeExpired);
          return;
        }
        if (result.message === "PASSWORD_SAME_AS_CURRENT") {
          toast.error(t.toastTr.passwordSameAsCurrent);
          return;
        }
        toast.error(result.message || t.toastTr.invalidCode);
        return;
      }

      // Автоматически авторизуем пользователя после успешного сброса пароля
      const signInRes = await signInRequest(emailInput, data.newPassword);

      if (!signInRes.ok) {
        toast.error(t.toastTr.passwordChangedButNoSignIn);
        return;
      }

      const user = await signInRes.json();
      dispatch(setAuthStatus(true));
      dispatch(setEmail(user.email));
      dispatch(setName(user.name));
      await loadUserData(user.email);

      toast.success(t.toastTr.signInSuccess);
      onCompleteReset(user.email);
      dispatch(activeRegForm(false));
    } catch {
      toast.error(t.toastTr.passwordRecoveryError);
    }
  };

  const handleResendCode = async () => {
    try {
      const res = await forgotPasswordRequest(emailInput, lang);
      const result = await res.json();

      if (!res.ok) {
        toast.error(result.message || t.toastTr.resendError);
        return;
      }

      codeForm.setValue("code", "", { shouldValidate: false });
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);

      if (nextAttempts >= 2) {
        startTimer(7200);
        toast.error(t.toastTr.tooManyAttemptsTryLater);
      } else {
        startTimer(10);
        toast.success(result.message || t.toastTr.codeResent);
      }
    } catch {
      toast.error(t.toastTr.resendError);
    }
  };

  return {
    step,
    emailInput,
    showPassword,
    setShowPassword,
    attempts,
    canResend,
    formatTime,
    emailForm,
    codeForm,
    t,
    validationRules,
    handleSubmitEmail,
    handleSubmitCode,
    handleResendCode,
  };
};
