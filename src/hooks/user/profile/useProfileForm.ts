import { useEffect, useState } from "react";

import { toast } from "react-toastify";

import { setName } from "@/store/slices/userSlice";

import { changePasswordRequest } from "@/lib/api/authApi";
import { checkUserUpdatesRequest, updateUserRequest } from "@/lib/api/userApi";

import { UserFormData } from "@/types/user/form";
import {
  UseProfileFormProps,
  UseProfileFormReturn,
} from "@/types/hooks/profile-form";

export const useProfileForm = ({
  email,
  dispatch,
  watch,
  trigger,
  reset,
  translations,
}: UseProfileFormProps): UseProfileFormReturn => {
  const [nameSameError, setNameSameError] = useState("");
  const [passwordSameError, setPasswordSameError] = useState("");
  const [lastCheckedName, setLastCheckedName] = useState<string | null>(null);
  const [lastCheckedPassword, setLastCheckedPassword] = useState<string | null>(
    null,
  );
  const [isChecking, setIsChecking] = useState(false);

  const handleProfileSubmit = async (
    data: UserFormData,
    dirtyFields: Partial<Record<keyof UserFormData, boolean>>,
  ) => {
    if (data.newPassword && data.newPassword !== data.repeatPassword) return;

    // Не дёргаем сервер повторно, если пользователь пытается отправить те же дубликаты
    if (
      nameSameError &&
      lastCheckedName === data.name.trim() &&
      data.name.trim() !== ""
    ) {
      return;
    }
    if (
      passwordSameError &&
      lastCheckedPassword === data.newPassword &&
      data.newPassword !== ""
    ) {
      return;
    }

    if (!email) {
      toast.error("Email not found");
      return;
    }

    setIsChecking(true);
    try {
      const checkRes = await checkUserUpdatesRequest(
        email,
        data.name.trim(),
        data.newPassword || "",
      );
      if (!checkRes.ok) throw new Error("Data validation error");

      const checkData = await checkRes.json();
      const nameSame = checkData.nameSame && data.name.trim() !== "";
      const passwordSame = checkData.passwordSame && data.newPassword !== "";

      setNameSameError(nameSame ? translations.nameSameErrorTr : "");
      setPasswordSameError(
        passwordSame ? translations.passwordSameErrorTr : "",
      );

      setLastCheckedName(data.name.trim());
      setLastCheckedPassword(data.newPassword);

      if (nameSame || passwordSame) return;

      let updated = false;

      if (dirtyFields.name && data.name.trim()) {
        const res = await updateUserRequest({ email, name: data.name.trim() });

        if (!res.ok) {
          toast.error(translations.nameUpdateFailed);
          return;
        }

        dispatch(setName(data.name.trim()));
        updated = true;
      }

      if (data.newPassword) {
        try {
          const res = await changePasswordRequest(email, data.newPassword);
          const result = await res.json();

          if (!res.ok) {
            if (result.error === "PASSWORD_SAME_AS_CURRENT") {
              toast.error(translations.passwordSameAsCurrentError);
            } else {
              throw new Error(result.error || "Error changing password");
            }
            return;
          }
          updated = true;
        } catch (err) {
          console.error(err);
          toast.error(translations.passwordChangeFailed);
          return;
        }
      }

      if (updated) {
        toast.success(translations.dataUpdatedSuccess);
        reset({
          name: data.name.trim(),
          email: data.email,
          newPassword: "",
          repeatPassword: "",
        });
        setLastCheckedName(null);
        setLastCheckedPassword(null);
      }
    } catch (err) {
      console.error("Error checking for updates:", err);
      toast.error(translations.dataValidationError);
    } finally {
      setIsChecking(false);
    }
  };

  // Сбрасываем серверные ошибки совпадения при редактировании соответствующих полей
  useEffect(() => {
    const subscription = watch(({ name }) => {
      if (name === "newPassword") {
        trigger("repeatPassword");
        setPasswordSameError("");
      }
      if (name === "name") {
        setNameSameError("");
      }
    });

    return () => subscription.unsubscribe();
  }, [watch, trigger]);

  return {
    nameSameError,
    passwordSameError,
    lastCheckedName,
    lastCheckedPassword,
    isChecking,
    setNameSameError,
    setPasswordSameError,
    setIsChecking,
    handleProfileSubmit,
  };
};
