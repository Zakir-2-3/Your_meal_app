import { useCallback, useState } from "react";

import { toast } from "react-toastify";

import { useDispatch } from "react-redux";
import { AppDispatch, store } from "@/store/store";
import { setAvatarUrl } from "@/store/slices/userSlice";

import { getCroppedImg } from "@/utils/common/cropImage";

import { supabase } from "@/lib/supabase/supabaseClient";

import { DEFAULT_AVATAR } from "@/constants/user/defaults";

import {
  AvatarUploadTranslations,
  CroppedAreaPixels,
  UseAvatarUploadProps,
} from "@/types/hooks/avatar-upload";

export const useSupabaseUpload = ({ email, onClose }: UseAvatarUploadProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [isUploading, setIsUploading] = useState(false);

  const uploadAvatar = useCallback(
    async (
      imageSrc: string,
      croppedAreaPixels: CroppedAreaPixels,
      translations: AvatarUploadTranslations,
    ) => {
      if (isUploading) return;
      setIsUploading(true);

      let tempUrl: string | null = null;
      let previousAvatarUrl: string | null = null;

      try {
        if (!imageSrc || !croppedAreaPixels) return;
        if (!email) throw new Error("User email not found");

        previousAvatarUrl = store.getState().user.avatarUrl;
        const isDefaultBefore = previousAvatarUrl === DEFAULT_AVATAR;

        onClose();

        // Очищаем старые файлы аватаров пользователя в Storage
        try {
          await fetch("/api/avatar/clear", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          });
        } catch (clearError) {
          console.warn("Failed to clear old avatars:", clearError);
        }

        // Оптимистично показываем обрезанный blob до завершения загрузки в облако
        const croppedBlob = (await getCroppedImg(
          imageSrc,
          croppedAreaPixels,
          "blob",
        )) as Blob;

        tempUrl = URL.createObjectURL(croppedBlob);
        dispatch(setAvatarUrl(tempUrl));
        toast.success(
          isDefaultBefore
            ? translations.avatarAdded
            : translations.avatarUpdated,
        );

        const fileName = `${email}_${Date.now()}.jpg`;

        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(fileName, croppedBlob, {
            cacheControl: "3600",
            upsert: true,
            contentType: "image/jpeg",
          });

        if (uploadError) {
          throw uploadError;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("avatars").getPublicUrl(fileName);

        dispatch(setAvatarUrl(publicUrl));

        if (tempUrl) {
          URL.revokeObjectURL(tempUrl);
          tempUrl = null;
        }

        if (publicUrl.startsWith("blob:")) {
          throw new Error("Invalid avatar URL (blob)");
        }

        const state = store.getState();
        await fetch("/api/user/update", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            avatar: publicUrl.startsWith("blob:")
              ? previousAvatarUrl
              : publicUrl,
            cart: state.cart.items,
            promoCodes: {
              activated: state.promo.activated,
              customAvailable: state.promo.customAvailable,
            },
            balance: state.user.balance,
          }),
        });
      } catch {
        toast.error(translations.avatarSaveFailed);

        // Откатываем аватар и освобождаем память от временного blob при сбое
        if (previousAvatarUrl) {
          dispatch(setAvatarUrl(previousAvatarUrl));
        }

        if (tempUrl) {
          URL.revokeObjectURL(tempUrl);
        }
      } finally {
        setIsUploading(false);
      }
    },
    [email, dispatch, onClose, isUploading],
  );

  return { uploadAvatar, isUploading };
};
