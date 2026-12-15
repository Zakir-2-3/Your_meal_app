import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

import { useForm } from "react-hook-form";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";

import { useTranslate } from "@/hooks/app/useTranslate";
import { useUserAvatar } from "@/hooks/user/avatar/useUserAvatar";
import { useProfileForm } from "@/hooks/user/profile/useProfileForm";

import { signOut } from "@/utils/auth/signOut";
import { deleteAccount } from "@/utils/auth/deleteAccount";
import { createUserValidationRules } from "@/utils/user/validationUserPage";

export const useUserPageLogic = () => {
  const { data: session } = useSession();
  const dispatch = useDispatch<AppDispatch>();
  const { t, lang } = useTranslate();

  const { name, email, balance, avatarUrl, isAuth, isUserDataLoaded } =
    useSelector((state: RootState) => state.user);
  const currency = useSelector((state: RootState) => state.currency.currency);

  const [editMode, setEditMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showAvatarUploader, setShowAvatarUploader] = useState(false);

  const formMethods = useForm({
    mode: "onChange",
    defaultValues: {
      name,
      email: email || "",
      newPassword: "",
      repeatPassword: "",
    },
  });
  const { watch, reset, trigger } = formMethods;

  const isGoogleUser = Boolean(
    session?.user?.image?.includes("googleusercontent"),
  );
  const userValidationRules = createUserValidationRules(t.formErrors);

  const profileLogic = useProfileForm({
    email,
    name,
    dispatch,
    watch,
    trigger,
    reset,
    translations: {
      nameUpdateFailed: t.toastTr.nameUpdateFailed,
      passwordChangeFailed: t.toastTr.passwordChangeFailed,
      dataUpdatedSuccess: t.toastTr.dataUpdatedSuccess,
      dataValidationError: t.toastTr.dataValidationError,
      nameSameErrorTr: t.user.nameSameErrorTr,
      passwordSameErrorTr: t.user.passwordSameErrorTr,
      passwordSameAsCurrentError: t.toastTr.passwordSameAsCurrent,
    },
  });

  const avatarLogic = useUserAvatar({
    email,
    avatarUrl,
    dispatch,
    translations: {
      avatarDeleted: t.toastTr.avatarDeleted,
      avatarDeleteFailed: t.toastTr.avatarDeleteFailed,
    },
  });

  const handleSignOut = () => {
    if (!window.confirm(t.buttons.signOutAlert)) return;
    signOut(
      dispatch,
      {
        signOutError: t.toastTr.signOutError,
        signOutSuccess: t.toastTr.signOutSuccess,
      },
      (url: string) => window.location.replace(url),
    );
  };

  const handleDeleteAccount = async () => {
    if (!email) return;
    await deleteAccount(dispatch, email, {
      accountDeleteFailed: t.toastTr.accountDeleteFailed,
      accountDeleted: t.toastTr.accountDeleted,
      accountDeleteError: t.toastTr.accountDeleteError,
      deleteAccountAlert: t.buttons.deleteAccountAlert,
    });
  };

  const handleResetForm = () => {
    reset({ name, email: email || "", newPassword: "", repeatPassword: "" });
  };

  const handleToggleEditMode = () => {
    handleResetForm();
    setEditMode((prev) => !prev);
  };

  // Запрещаем редактирование профиля для аккаунтов, авторизованных через Google
  useEffect(() => {
    if (isGoogleUser) setEditMode(false);
  }, [isGoogleUser]);

  return {
    state: {
      editMode,
      showPassword,
      showAvatarUploader,
      isGoogleUser,
      isAuth,
      isUserDataLoaded,
      name,
      email,
      balance,
      avatarUrl,
      currency,
      lang,
    },
    actions: {
      setShowPassword,
      setShowAvatarUploader,
      handleSignOut,
      handleDeleteAccount,
      handleToggleEditMode,
      handleResetForm,
    },
    form: {
      ...formMethods,
      ...profileLogic,
      validationRules: userValidationRules,
    },
    avatar: avatarLogic,
    t,
  };
};
