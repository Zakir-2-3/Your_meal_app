"use client";

import { useEffect, useState } from "react";

import { PersistGate } from "redux-persist/integration/react";

import { useDispatch } from "react-redux";
import { persistor, store } from "@/store/store";
import { setHydrated } from "@/store/slices/userSlice";
import { setLanguage } from "@/store/slices/languageSlice";

import { STORAGE_LANG, STORAGE_LANG_INIT } from "@/constants/app/storageKeys";

import type { PersistGateWrapperProps } from "@/types/components/common/persist-gate-wrapper";

const PersistGateWrapper = ({ children }: PersistGateWrapperProps) => {
  const [isClient, setIsClient] = useState(false);

  const dispatch = useDispatch();

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Определяем язык при первом входе или восстанавливаем сохранённый при старте приложения
  useEffect(() => {
    if (!isClient) return;

    const initDone = localStorage.getItem(STORAGE_LANG_INIT);

    if (!initDone) {
      const browserLang = navigator.language || "";
      const detected = browserLang.startsWith("en") ? "en" : "ru";

      dispatch(setLanguage(detected));
      localStorage.setItem(STORAGE_LANG, detected);
      localStorage.setItem(STORAGE_LANG_INIT, "true");
      return;
    }

    const storedLang = localStorage.getItem(STORAGE_LANG);
    const currentLang = store.getState().language.current;

    if (
      (storedLang === "en" || storedLang === "ru") &&
      storedLang !== currentLang
    ) {
      dispatch(setLanguage(storedLang));
    }
  }, [isClient, dispatch]);

  if (!isClient) return null;

  return (
    <PersistGate
      loading={null}
      persistor={persistor}
      onBeforeLift={() => {
        dispatch(setHydrated(true));
      }}
    >
      {children}
    </PersistGate>
  );
};

export default PersistGateWrapper;
