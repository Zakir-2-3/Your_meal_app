import { SyntheticEvent, useCallback, useState } from "react";
import { useFormContext } from "react-hook-form";
import { toast } from "react-toastify";

import { useTranslate } from "@/hooks/app/useTranslate";

import { resendVerificationCodeRequest } from "@/lib/api/authApi";

import {
  UseVerifyCodeFormProps,
  UseVerifyCodeFormReturn,
} from "@/types/hooks/use-verify-code-form";

export const useVerifyCodeForm = ({
  email,
  name,
  password,
  attempts,
  startTimer,
  setAttempts,
  onSubmit,
}: UseVerifyCodeFormProps): UseVerifyCodeFormReturn => {
  const { t, lang } = useTranslate();
  const { handleSubmit, setValue } = useFormContext<{ code: string }>();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleResendCode = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await resendVerificationCodeRequest(
        email,
        name,
        password,
        lang,
      );
      const result = await res.json();

      if (res.status === 208) {
        toast.info(result.message || t.toastTr.codeAlreadySent);
        return;
      }

      if (res.status === 429) {
        toast.error(result.error || t.toastTr.tooManyAttemptsTryLater);
        if (result.blockedUntil) {
          const remaining = Math.ceil(
            (new Date(result.blockedUntil).getTime() - Date.now()) / 1000,
          );
          startTimer(remaining);
        }
        return;
      }

      if (!res.ok) {
        toast.error(result.error || t.toastTr.resendError);
        return;
      }

      const updatedAttempts = result.attempts ?? attempts + 1;
      setAttempts(updatedAttempts);
      setValue("code", "", { shouldValidate: false });

      // После третьей попытки ставим блокировку на 2 часа (7200 сек)
      if (updatedAttempts >= 3) {
        toast.success(result.message || t.toastTr.codeResent);
        startTimer(7200);
        toast.error(t.toastTr.tooManyAttemptsTryLater);
      } else {
        startTimer(10);
        toast.success(result.message || t.toastTr.codeResent);
      }
    } catch {
      toast.error(t.toastTr.resendError);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Защита от двойного сабмита формы
  const handleFormSubmit = async (
    e: SyntheticEvent<HTMLFormElement, SubmitEvent>,
  ) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await handleSubmit(onSubmit)(e);
    } catch {
      // Ошибку запроса обрабатываем внутри onSubmit
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCodeChange = useCallback(
    (val: string) => {
      setValue("code", val, { shouldValidate: true });
    },
    [setValue],
  );

  return { isSubmitting, handleResendCode, handleFormSubmit, handleCodeChange };
};
