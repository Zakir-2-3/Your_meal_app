"use client";

import { useFormContext } from "react-hook-form";

import { useTranslate } from "@/hooks/app/useTranslate";
import { useVerifyCodeForm } from "@/hooks/auth/useVerifyCodeForm";

import CodeInput from "@/components/auth/CodeInput/CodeInput";

import { Props } from "@/types/components/auth/verify-code-form";

export default function VerifyCodeForm({
  email,
  name,
  password,
  attempts,
  canResend,
  startTimer,
  formatTime,
  onBack,
  onSubmit,
  setAttempts,
}: Props) {
  const { t, lang } = useTranslate();
  const {
    register: registerVerify,
    formState: { errors: verifyErrors },
    watch,
  } = useFormContext();

  const { isSubmitting, handleResendCode, handleFormSubmit, handleCodeChange } =
    useVerifyCodeForm({
      email,
      name,
      password,
      attempts,
      startTimer,
      setAttempts,
      onSubmit,
    });

  const { resendVia, resendCode, backBtn, confirmBtn } = t.regForm;
  const { enterCode } = t.user;

  return (
    <form className="registration-form__verify" onSubmit={handleFormSubmit}>
      <label className="registration-form__label" htmlFor="code">
        {enterCode}
      </label>

      <input
        type="hidden"
        {...registerVerify("code", {
          required: t.regForm.enterCodeEmail,
          pattern: {
            value: /^\d{6}$/,
            message: t.regForm.enterSixDigitCode,
          },
        })}
      />

      <CodeInput
        id="code"
        value={watch("code") || ""}
        onChange={handleCodeChange}
        disabled={isSubmitting}
      />

      {typeof verifyErrors.code?.message === "string" && (
        <p
          className={`registration-form__input--error ${lang === "en" ? "registration-form__input--error--en" : ""}`}
        >
          {verifyErrors.code.message}
        </p>
      )}

      {!canResend ? (
        <p className="registration-form__label">
          {attempts >= 3
            ? `${t.toastTr.tooManyAttempts} ${formatTime()}`
            : `${resendVia} ${formatTime()}`}
        </p>
      ) : (
        <button
          type="button"
          className="registration-form__button registration-form__button--secondary"
          onClick={handleResendCode}
          disabled={isSubmitting || !canResend}
        >
          {resendCode}
        </button>
      )}

      <div className="registration-form__buttons-group">
        <button
          type="submit"
          className="registration-form__button registration-form__button--primary"
          disabled={isSubmitting}
        >
          {confirmBtn}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="registration-form__button registration-form__button--secondary"
          disabled={isSubmitting}
        >
          {backBtn}
        </button>
      </div>
    </form>
  );
}
