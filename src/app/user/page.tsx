"use client";

import AvatarSection from "@/components/user/avatar/AvatarSection/AvatarSection";
import BalanceSection from "@/components/user/balance/BalanceSection";
import ActionButtons from "@/components/user/actions/ActionButtons";
import NavButtons from "@/components/layout/NavButtons/NavButtons";
import ProfileForm from "@/components/user/profile/ProfileForm";
import PromoSection from "@/components/user/promo/PromoSection";
import NotFoundPage from "@/app/not-found";

import LoadingSpinner from "@/ui/loaders/LoadingSpinner";

import { useUserPageLogic } from "@/hooks/user/profile/useUserPageLogic";

import "./page.scss";

export default function UserPage() {
  const { state, actions, form, avatar, t } = useUserPageLogic();

  if (!state.isAuth) {
    return <NotFoundPage />;
  }

  return (
    <>
      <section className="personal-account">
        <div className="container">
          <h1 className="personal-account__title">{t.user.title}</h1>
          <NavButtons />

          <AvatarSection
            avatarUrl={state.avatarUrl}
            isUserDataLoaded={state.isUserDataLoaded}
            shouldAnimateAvatar={avatar.shouldAnimateAvatar}
            showAvatarUploader={state.showAvatarUploader}
            onShowUploader={() => actions.setShowAvatarUploader(true)}
            onDeleteAvatar={avatar.handleDeleteAvatar}
            onCloseUploader={() => actions.setShowAvatarUploader(false)}
            translations={{
              uploadAvatar: t.buttons.uploadAvatar,
              changeTr: t.buttons.changeTr,
              deleteTr: t.buttons.deleteTr,
            }}
          />

          <div className="personal-account__right">
            <ProfileForm
              name={state.name}
              email={state.email || ""}
              isGoogleUser={state.isGoogleUser}
              isAuth={state.isAuth}
              lang={state.lang}
              editMode={state.editMode}
              showPassword={state.showPassword}
              nameSameError={form.nameSameError}
              passwordSameError={form.passwordSameError}
              isChecking={form.isChecking}
              lastCheckedName={form.lastCheckedName}
              lastCheckedPassword={form.lastCheckedPassword}
              onSubmit={(data) =>
                form.handleProfileSubmit(data, form.formState.dirtyFields)
              }
              onToggleEditMode={actions.handleToggleEditMode}
              onToggleShowPassword={() =>
                actions.setShowPassword(!state.showPassword)
              }
              onResetForm={actions.handleResetForm}
              validationRules={form.validationRules}
              register={form.register}
              handleSubmit={form.handleSubmit}
              errors={form.formState.errors}
              watch={form.watch}
              trigger={form.trigger}
              setValue={form.setValue}
              isValid={form.formState.isValid}
              isDirty={form.formState.isDirty}
              dirtyFields={form.formState.dirtyFields}
              translations={{
                nameLabel: t.user.nameLabel,
                emailLabel: t.user.emailLabel,
                passwordLabel: t.user.passwordLabel,
                newPasswordUserLabel: t.user.newPasswordUserLabel || "",
                repeatPasswordPlaceholder: t.user.repeatPasswordPlaceholder,
                namePlaceholder: t.user.namePlaceholder,
                save: t.buttons.save,
                editTr: t.buttons.editTr,
                closeTr: t.buttons.closeTr,
                passwordUnavailableHint: state.isGoogleUser
                  ? t.user.passwordUnavailableHint
                  : "",
              }}
            />

            <BalanceSection
              balance={state.balance}
              currency={state.currency}
              onTopUp={() => alert(t.buttons.topUpAlert)}
              onWithdraw={() => alert(t.buttons.withdrawFundsAlert)}
              translations={{
                balanceLabel: t.user.balanceLabel,
                topUp: t.buttons.topUp,
                withdraw: t.buttons.withdraw,
              }}
            />

            <PromoSection
              translations={{
                promoCodeLabel: t.user.promoCodeLabel,
                enterPromoCodePlaceholder: t.user.enterPromoCodePlaceholder,
                promoCodeMax: t.user.promoCodeMax,
                promoCodeMin: t.user.promoCodeMin,
                maxActivatedMessage: t.user.maxActivatedMessage,
              }}
            />

            <ActionButtons
              onSignOut={actions.handleSignOut}
              onDeleteAccount={actions.handleDeleteAccount}
              translations={{
                signOutAccountTr: t.buttons.signOutAccountTr,
                deleteAccountTr: t.buttons.deleteAccountTr,
              }}
            />
          </div>
        </div>
      </section>

      {!state.isUserDataLoaded && (
        <>
          <div className="overlay-loading" />
          <div className="overlay-spinner">
            <LoadingSpinner />
          </div>
        </>
      )}
    </>
  );
}
