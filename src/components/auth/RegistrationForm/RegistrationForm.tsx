"use client";

import { useRef } from "react";
import Image from "next/image";

import { FormProvider } from "react-hook-form";

import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

import { useRegistrationFormLogic } from "@/hooks/auth/useRegistrationFormLogic";
import { useRegistrationLogic } from "@/hooks/auth/useRegistrationLogic";
import { useRegistrationUI } from "@/hooks/auth/useRegistrationUI";
import { useUserDataLoader } from "@/hooks/auth/useUserDataLoader";
import { useTranslate } from "@/hooks/app/useTranslate";

import ForgotPasswordForm from "../ForgotPasswordForm/ForgotPasswordForm";
import GoogleSignInButton from "../GoogleSignInButton/GoogleSignInButton";
import SetNewPasswordForm from "../SetNewPasswordForm/SetNewPasswordForm";
import SignInOrSignUpForm from "../SignInOrSignUpForm/SignInOrSignUpForm";
import VerifyCodeForm from "../VerifyCodeForm/VerifyCodeForm";

import CloseButton from "@/UI/buttons/CloseButton/CloseButton";

import notFoundImg from "@/assets/images/not-found-img.png";

import "./RegistrationForm.scss";

const RegistrationForm = () => {
  const { t } = useTranslate();
  const geoCity = useSelector((state: RootState) => state.user.geoCity);

  const { loadUserData } = useUserDataLoader();
  const ui = useRegistrationUI();

  const logic = useRegistrationLogic({
    loadUserData,
    ui: {
      isSignUpMode: ui.isSignUpMode,
      setStep: ui.setStep,
      setLocalEmail: ui.setLocalEmail,
      setLocalName: ui.setLocalName,
      setLocalPassword: ui.setLocalPassword,
      setSignInError: ui.setSignInError,
      setPasswordError: ui.setPasswordError,
      geoCity,
      localEmail: ui.localEmail,
      localName: ui.localName,
      localPassword: ui.localPassword,
    },
  });

  const { handleOverlayClick, handleSetNewPasswordSubmit } =
    useRegistrationFormLogic({
      ui,
      logic,
      loadUserData,
    });

  const formRef = useRef<HTMLDivElement>(null);

  if (!ui.isFormOpen && !ui.closing) return null;

  const getTitle = () => {
    if (ui.step === "verify") return t.regForm.title4;
    if (ui.step === "set-new-password" || ui.forgotMode) {
      return t.regForm.title3;
    }
    return ui.isSignUpMode ? t.regForm.title1 : t.regForm.title2;
  };

  const renderStepContent = () => {
    if (ui.step === "form" && ui.forgotMode) {
      return (
        <ForgotPasswordForm
          onBack={ui.exitForgotMode}
          loadUserData={loadUserData}
          onCompleteReset={(email: string) => {
            ui.setLocalEmail(email);
            ui.setIsSignUpMode(false);
            ui.setForgotMode(false);
            ui.setStep("form");
          }}
        />
      );
    }

    if (ui.step === "form") {
      return (
        <FormProvider {...logic.methods}>
          <SignInOrSignUpForm
            isSignUpMode={ui.isSignUpMode}
            setIsSignUpMode={ui.setIsSignUpMode}
            setStep={ui.setStep}
            setForgotMode={ui.setForgotMode}
            setForgotModeOrigin={ui.setForgotModeOrigin}
            resetForm={logic.methods.reset}
            passwordError={ui.passwordError}
            setPasswordError={ui.setPasswordError}
            errors={logic.methods.formState.errors}
            register={logic.methods.register}
            showPassword={ui.showPassword}
            togglePassword={ui.togglePassword}
            onForgotPassword={() => {
              logic.methods.reset();
              ui.enterForgotMode(ui.isSignUpMode ? "sign-up" : "sign-in");
            }}
            onSwitchMode={ui.switchMode}
            onSubmit={logic.methods.handleSubmit(logic.handleSubmitForm)}
            isSubmitting={logic.isSubmitting}
          />
        </FormProvider>
      );
    }

    if (ui.step === "verify") {
      return (
        <FormProvider {...logic.verifyMethods}>
          <VerifyCodeForm
            canResend={logic.canResend}
            attempts={logic.attempts}
            formatTime={logic.formatTime}
            startTimer={logic.startTimer}
            onSubmit={logic.verifyMethods.handleSubmit(
              logic.handleVerifySubmit,
            )}
            setAttempts={logic.setAttempts}
            onBack={() => {
              ui.setStep("form");
              logic.methods.reset();
              logic.verifyMethods.reset();
            }}
            email={ui.localEmail}
            name={ui.localName}
            password={ui.localPassword}
          />
        </FormProvider>
      );
    }

    if (ui.step === "set-new-password") {
      return (
        <SetNewPasswordForm
          email={ui.localEmail}
          onSubmit={handleSetNewPasswordSubmit}
        />
      );
    }

    return null;
  };

  return (
    <>
      <div
        className={`overlay ${ui.isFormOpen ? "overlay--visible" : ""} ${ui.closing ? "overlay--fade-out" : ""}`}
        onClick={handleOverlayClick}
      />
      <div
        className={`registration-form ${ui.closing ? "registration-form--closing" : ""} ${ui.forgotMode ? "registration-form--forgot" : ""}`}
        ref={formRef}
        style={ui.step === "verify" ? { height: "350px" } : {}}
      >
        <div className="registration-form__image-container">
          <Image
            src={notFoundImg}
            className="registration-form__image"
            width={300}
            height={300}
            alt="registration-from-img"
          />
        </div>

        <div className="registration-form__content">
          <h2 className="registration-form__title">{getTitle()}</h2>

          {renderStepContent()}

          {ui.step === "form" && !ui.forgotMode && (
            <GoogleSignInButton
              onClose={ui.handleCloseForm}
              disabled={logic.isSubmitting}
            />
          )}
        </div>

        <CloseButton
          onClick={ui.handleCloseForm}
          className="registration-form__close-btn"
          ariaLabel={t.buttons.closeFormAriaLabel}
        />
      </div>
    </>
  );
};

export default RegistrationForm;
