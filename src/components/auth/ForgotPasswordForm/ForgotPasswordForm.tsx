import { useEffect } from "react";

import { useForgotPassword } from "@/hooks/auth/useForgotPassword";

import CodeStep from "./CodeStep";
import EmailStep from "./EmailStep";

import { Props } from "@/types/components/auth/forgot-password-form";

import "./ForgotPasswordForm.scss";

const ForgotPasswordForm = ({
  onBack,
  onCompleteReset,
  loadUserData,
}: Props) => {
  const {
    step,
    emailForm,
    codeForm,
    t,
    validationRules,
    canResend,
    attempts,
    formatTime,
    showPassword,
    setShowPassword,
    handleSubmitEmail,
    handleSubmitCode,
    handleResendCode,
  } = useForgotPassword({
    onBack,
    onCompleteReset,
    loadUserData,
  });

  // Сбрасываем поля формы кода при каждом переходе на второй шаг
  useEffect(() => {
    if (step === "code") {
      codeForm.reset({
        code: "",
        newPassword: "",
        repeatPassword: "",
      });
    }
  }, [step, codeForm]);

  if (step === "email") {
    return (
      <EmailStep
        form={emailForm}
        onSubmit={handleSubmitEmail}
        onBack={onBack}
        t={t}
        validationRules={validationRules}
        canResend={canResend}
      />
    );
  }

  return (
    <CodeStep
      form={codeForm}
      onSubmit={handleSubmitCode}
      onBack={onBack}
      onResendCode={handleResendCode}
      validationRules={validationRules}
      canResend={canResend}
      attempts={attempts}
      formatTime={formatTime}
      showPassword={showPassword}
      setShowPassword={setShowPassword}
    />
  );
};

export default ForgotPasswordForm;
