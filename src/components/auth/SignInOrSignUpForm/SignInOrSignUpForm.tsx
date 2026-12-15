"use client";

import { ChangeEvent, FocusEvent } from "react";

import { useFormContext } from "react-hook-form";

import { useTranslate } from "@/hooks/app/useTranslate";

import { formatName } from "@/utils/auth/formatName";
import { formatEmail } from "@/utils/auth/formatEmail";
import { createValidationRules } from "@/utils/auth/validationRules";

import FormField from "@/UI/inputs/FormField";
import TogglePasswordButton from "@/UI/inputs/TogglePasswordButton";

import { Props } from "@/types/components/auth/sign-in-or-sign-up-form";

export default function SignInOrSignUpForm({
  isSignUpMode,
  passwordError,
  errors,
  register,
  showPassword,
  togglePassword,
  onSubmit,
  onForgotPassword,
  onSwitchMode,
  isSubmitting,
}: Props) {
  const { setValue } = useFormContext();
  const { t, lang } = useTranslate();

  const { signUpTr, forgotPassword, signInAccountTr, orTr } = t.regForm;
  const {
    nameLabel,
    emailLabel,
    passwordLabel,
    namePlaceholder,
    emailPlaceholder,
    passwordPlaceholder,
  } = t.user;

  const validationRules = createValidationRules(t.formErrors);

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue("name", formatName(e.target.value), { shouldValidate: true });
  };

  const syncFormattedEmail = (rawValue: string) => {
    setValue("email", formatEmail(rawValue), { shouldValidate: true });
  };

  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
    syncFormattedEmail(e.target.value);
  };

  const handleEmailBlur = (e: FocusEvent<HTMLInputElement>) => {
    syncFormattedEmail(e.target.value);
  };

  return (
    <form
      className={
        isSignUpMode
          ? "registration-form__sign-up"
          : "registration-form__sign-in"
      }
      onSubmit={onSubmit}
    >
      {isSignUpMode && (
        <FormField label={nameLabel} id="name" error={errors.name} lang={lang}>
          <input
            id="name"
            type="text"
            {...register("name", {
              ...validationRules.nameValidation,
              onChange: handleNameChange,
            })}
            className="registration-form__input"
            placeholder={namePlaceholder}
            disabled={isSubmitting}
          />
        </FormField>
      )}

      <FormField label={emailLabel} id="email" error={errors.email} lang={lang}>
        <input
          id="email"
          type="email"
          {...register("email", {
            ...validationRules.emailValidation,
            onChange: handleEmailChange,
            onBlur: handleEmailBlur,
          })}
          className="registration-form__input"
          placeholder={emailPlaceholder}
          disabled={isSubmitting}
        />
      </FormField>

      <FormField
        label={passwordLabel}
        id="password"
        error={errors.password}
        lang={lang}
      >
        <div className="registration-form__password-container">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            {...register("password", validationRules.passwordValidation)}
            className="registration-form__input"
            placeholder={passwordPlaceholder}
            disabled={isSubmitting}
          />
          <TogglePasswordButton
            visible={showPassword}
            onToggle={togglePassword}
          />
        </div>
      </FormField>

      {passwordError && (
        <p className="registration-form__input--error-password">
          {passwordError}
        </p>
      )}

      <div className="registration-form__actions">
        <button
          type="button"
          onClick={onForgotPassword}
          className="registration-form__button--secondary registration-form__forgot-button"
          disabled={isSubmitting}
        >
          {forgotPassword}
        </button>

        <button
          type="button"
          onClick={onSwitchMode}
          className="registration-form__button--secondary"
          disabled={isSubmitting}
        >
          {isSignUpMode ? signInAccountTr : signUpTr}
        </button>
      </div>

      <button
        type="submit"
        className="registration-form__button registration-form__button--primary"
        disabled={isSubmitting}
      >
        {isSignUpMode ? signUpTr : signInAccountTr}
      </button>

      <div className="registration-form__divider">
        <div className="registration-form__line" />
        <div className="registration-form__or">{orTr}</div>
        <div className="registration-form__line" />
      </div>
    </form>
  );
}
