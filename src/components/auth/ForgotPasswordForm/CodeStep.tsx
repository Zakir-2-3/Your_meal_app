import { useTranslate } from "@/hooks/app/useTranslate";
import { useCodeStepLogic } from "@/hooks/auth/useCodeStepLogic";

import CodeInput from "@/components/auth/CodeInput/CodeInput";

import TogglePasswordButton from "@/UI/inputs/TogglePasswordButton";

import { CodeStepProps } from "@/types/components/auth/forgot-password-form";

const CodeStep = ({
  form,
  onSubmit,
  onBack,
  onResendCode,
  validationRules,
  canResend,
  attempts,
  formatTime,
  showPassword,
  setShowPassword,
}: CodeStepProps) => {
  const { t, lang } = useTranslate();

  const {
    register,
    formState: { errors },
    watch,
    setValue,
  } = form;

  const { isSubmitting, handleFormSubmit, handleRepeatClick } =
    useCodeStepLogic({
      form,
      onSubmit,
      onResendCode,
    });

  return (
    <form
      className="registration-form__forgot registration-form__forgot--code"
      onSubmit={handleFormSubmit}
    >
      <label className="registration-form__label" htmlFor="code">
        {t.regForm.codeFromEmailLabel}
      </label>

      <input
        type="hidden"
        {...register("code", {
          required: t.regForm.enterCodeEmail,
          pattern: {
            value: /^\d{6}$/,
            message: t.regForm.enterCodeEmail,
          },
        })}
      />

      <CodeInput
        id="code"
        value={watch("code") || ""}
        onChange={(val) => setValue("code", val, { shouldValidate: true })}
        disabled={isSubmitting}
      />

      {errors.code && (
        <p
          className={`registration-form__forgot-error registration-form__forgot-error--code1 ${
            lang === "en" ? "registration-form__forgot-error--code1--en" : ""
          }`}
        >
          {errors.code.message}
        </p>
      )}

      {canResend ? (
        <button
          type="button"
          className="registration-form__button registration-form__button--secondary registration-form__forgot--repeat-btn"
          onClick={handleRepeatClick}
          disabled={isSubmitting}
        >
          {t.regForm.resendCode}
        </button>
      ) : (
        <p className="registration-form__label">
          {attempts >= 2
            ? `${t.toastTr.tooManyAttemptsTryLater} ${formatTime()}`
            : `${t.regForm.resendVia} ${formatTime()}`}
        </p>
      )}

      <label className="registration-form__label" htmlFor="new-password">
        {t.regForm.newPasswordLabel}
      </label>
      <div className="registration-form__password-container">
        <input
          id="new-password"
          type={showPassword ? "text" : "password"}
          className="registration-form__input"
          placeholder={t.user.enterNewPasswordPlaceholder}
          {...register("newPassword", validationRules.passwordValidation)}
          disabled={isSubmitting}
        />
        <TogglePasswordButton
          visible={showPassword}
          onToggle={() => setShowPassword(!showPassword)}
        />
      </div>

      {errors.newPassword && (
        <p
          className={`registration-form__forgot-error registration-form__forgot-error--code2 ${
            lang === "en" ? "registration-form__forgot-error--en" : ""
          }`}
        >
          {errors.newPassword.message}
        </p>
      )}

      <input
        type={showPassword ? "text" : "password"}
        placeholder={t.user.repeatPasswordPlaceholder}
        className="registration-form__input"
        {...register("repeatPassword", {
          validate: (val) =>
            val === watch("newPassword") || t.formErrors.PASSWORDS_NOT_MATCH,
        })}
        disabled={isSubmitting}
      />

      {errors.repeatPassword && (
        <p className="registration-form__forgot-error registration-form__forgot-error--code3">
          {errors.repeatPassword.message}
        </p>
      )}

      <div className="registration-form__buttons-group">
        <button
          type="submit"
          className="registration-form__button registration-form__button--primary"
          disabled={isSubmitting}
        >
          {t.regForm.changePasswordBtn}
        </button>
        <button
          type="button"
          className="registration-form__button registration-form__button--secondary"
          onClick={onBack}
          disabled={isSubmitting}
        >
          {t.regForm.backBtn}
        </button>
      </div>
    </form>
  );
};

export default CodeStep;
