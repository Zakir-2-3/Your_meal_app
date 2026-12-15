import { toast } from "react-toastify";

import { ProcessResponseProps } from "@/types/auth/process-registration-response";

export const processRegistrationResponse = async ({
  data,
  res,
  result,
  t,
  ui,
  startTimer,
  onSuccess,
}: ProcessResponseProps) => {
  const moveToVerifyStep = (fallbackSeconds?: number) => {
    ui.setLocalEmail(data.email);
    ui.setLocalName(data.name);
    ui.setLocalPassword(data.password);
    ui.setStep("verify");

    if (result.blockedUntil) {
      const remaining = Math.ceil(
        (new Date(result.blockedUntil).getTime() - Date.now()) / 1000,
      );
      startTimer(remaining);
    } else if (fallbackSeconds !== undefined) {
      startTimer(fallbackSeconds);
    }
  };

  // 429: Слишком много попыток — переводим на шаг верификации с текущим таймером блокировки
  if (res.status === 429) {
    toast.error(result.error || t.toastTr.tooManyAttemptsTryLater);
    moveToVerifyStep();
    return;
  }

  // 208: Код уже был отправлен ранее — переводим на ввод кода без повторной отправки
  if (res.status === 208) {
    toast.info(result.message || t.toastTr.codeAlreadySent, {
      autoClose: 5000,
    });
    moveToVerifyStep();
    return;
  }

  const errorMap: Record<string, string> = {
    USER_CHECK_ERROR: t.toastTr.userCheckError,
    VERIFICATION_INSERT_ERROR: t.toastTr.verificationInsertError,
    EMAIL_SEND_FAILED: t.toastTr.emailSendFailed,
    RESEND_ERROR: t.toastTr.resendError,
    VERIFICATION_UPDATE_ERROR: t.toastTr.verificationUpdateError,
  };

  if (result.error && errorMap[result.error]) {
    toast.error(errorMap[result.error]);
    return;
  }

  if (!res.ok) {
    toast.error(result.error || result.message || t.toastTr.codeSendError);
    return;
  }

  toast.success(result.message || t.toastTr.codeSent);
  moveToVerifyStep(10);
  onSuccess();
};
