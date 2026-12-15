import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { toast } from "react-toastify";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import { setGeoCity } from "@/store/slices/userSlice";

import { useTranslate } from "@/hooks/app/useTranslate";
import { useCitySuggestions } from "@/hooks/geo/useCitySuggestions";

import { detectGeoCity } from "@/utils/common/geo";

import { updateUserRequest } from "@/lib/api/userApi";

import { GEO_STATUS } from "@/constants/user/geoStatus";

import type { UseGeoLocationReturn } from "@/types/hooks/use-geo-location";

const DETECT_COOLDOWN_MS = 5000;

const normalizeCity = (name?: string | null): string =>
  (name ?? "").trim().toLowerCase().replace(/\s+/g, " ");

export const useGeoLocation = (): UseGeoLocationReturn => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslate();

  const savedCity = useSelector((state: RootState) => state.user.geoCity);
  const email = useSelector((state: RootState) => state.user.email);

  const [inputVisible, setInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [city, setCity] = useState("");
  const [isDetecting, setIsDetecting] = useState(false);
  const [hasUserTyped, setHasUserTyped] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isDetectingRef = useRef(false);
  const lastDetectAttemptRef = useRef(0);

  const {
    disabledGeo,
    notSupportedGeo,
    geoNotDefined,
    geoDisabledToast,
    geoAlreadyDetectedToast,
    geoNetworkError,
  } = t.geo;

  const { suggestions, suggestionsError, isSearching, resetSuggestions } =
    useCitySuggestions(inputValue, hasUserTyped, geoNetworkError);

  const isGeoError = useCallback((cityName: string): boolean => {
    return (
      cityName === GEO_STATUS.DISABLED ||
      cityName === GEO_STATUS.NOT_SUPPORTED ||
      cityName === GEO_STATUS.NOT_DEFINED ||
      cityName === GEO_STATUS.NETWORK_ERROR
    );
  }, []);

  const iconStatus = city ? (isGeoError(city) ? "error" : "success") : "error";

  const getDisplayCity = useCallback(
    (cityName: string): string => {
      if (cityName === GEO_STATUS.DISABLED) return disabledGeo;
      if (cityName === GEO_STATUS.NOT_SUPPORTED) return notSupportedGeo;
      if (cityName === GEO_STATUS.NOT_DEFINED) return geoNotDefined;
      if (cityName === GEO_STATUS.NETWORK_ERROR) return disabledGeo;
      return cityName;
    },
    [disabledGeo, notSupportedGeo, geoNotDefined],
  );

  const saveCity = useCallback(
    async (selectedCity: string) => {
      const isSameAsCurrent =
        normalizeCity(selectedCity) === normalizeCity(city);
      const isSameAsSaved =
        normalizeCity(selectedCity) === normalizeCity(savedCity);

      if (!isSameAsCurrent) {
        setCity(selectedCity);
      }
      setInputValue(getDisplayCity(selectedCity));
      localStorage.setItem("city", selectedCity);

      if (!isSameAsSaved) {
        dispatch(setGeoCity(selectedCity));

        if (email && !isGeoError(selectedCity)) {
          try {
            await updateUserRequest({ email, city: selectedCity });
          } catch (err) {
            console.error("Error saving city in DB:", err);
          }
        }
      }
    },
    [city, savedCity, dispatch, email, getDisplayCity, isGeoError],
  );

  const tryGeoDetect = useCallback(
    async (isManualClick = false): Promise<void> => {
      if (isDetectingRef.current) return;

      const now = Date.now();
      if (
        isManualClick &&
        now - lastDetectAttemptRef.current < DETECT_COOLDOWN_MS
      ) {
        return;
      }

      isDetectingRef.current = true;
      lastDetectAttemptRef.current = now;
      setIsDetecting(true);

      try {
        const result = await detectGeoCity();

        if (!result.ok) {
          if (result.reason === GEO_STATUS.NETWORK_ERROR) {
            if (isManualClick) {
              toast.error(geoNetworkError, { toastId: "geo-network-error" });
            }
            if (!city || isGeoError(city)) {
              await saveCity(GEO_STATUS.DISABLED);
            }
            return;
          }

          await saveCity(result.reason);
          if (isManualClick) {
            toast.warn(
              result.reason === GEO_STATUS.NOT_SUPPORTED
                ? notSupportedGeo
                : geoDisabledToast,
              { toastId: "geo-disabled-warn" },
            );
          }
          return;
        }

        if (
          !isGeoError(city) &&
          normalizeCity(result.city) === normalizeCity(city)
        ) {
          if (isManualClick) {
            toast.info(geoAlreadyDetectedToast, {
              toastId: "geo-already-set",
            });
          }
          return;
        }

        await saveCity(result.city);
      } finally {
        isDetectingRef.current = false;
        setIsDetecting(false);
      }
    },
    [
      city,
      isGeoError,
      saveCity,
      geoNetworkError,
      notSupportedGeo,
      geoDisabledToast,
      geoAlreadyDetectedToast,
    ],
  );

  const cancelAndCloseInput = useCallback(() => {
    setInputVisible(false);
    setHasUserTyped(false);
    resetSuggestions();
    setInputValue(isGeoError(city) ? "" : getDisplayCity(city));
  }, [city, isGeoError, getDisplayCity, resetSuggestions]);

  useEffect(() => {
    const initializeCity = async () => {
      if (initialized) return;

      if (!savedCity || savedCity === "" || isGeoError(savedCity)) {
        const storedCity = localStorage.getItem("city");

        if (storedCity === GEO_STATUS.NOT_DEFINED) {
          await saveCity(GEO_STATUS.NOT_DEFINED);
          setInitialized(true);
          return;
        }

        if (storedCity && !isGeoError(storedCity)) {
          await saveCity(storedCity);
        } else {
          await tryGeoDetect(false);
        }
      } else {
        await saveCity(savedCity);
      }

      setInitialized(true);
    };

    initializeCity();
  }, [savedCity, isGeoError, saveCity, tryGeoDetect, initialized]);

  useEffect(() => {
    if (
      initialized &&
      savedCity &&
      savedCity !== "" &&
      !isGeoError(savedCity) &&
      normalizeCity(savedCity) !== normalizeCity(city)
    ) {
      setCity(savedCity);
      setInputValue(getDisplayCity(savedCity));
    }
  }, [savedCity, initialized, isGeoError, city, getDisplayCity]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        inputVisible &&
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        cancelAndCloseInput();
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [inputVisible, cancelAndCloseInput]);

  useEffect(() => {
    if (inputVisible && inputRef.current) {
      inputRef.current.focus();
      const val = inputRef.current.value;
      inputRef.current.setSelectionRange(val.length, val.length);
      requestAnimationFrame(() => {
        if (inputRef.current) {
          inputRef.current.scrollLeft = inputRef.current.scrollWidth;
        }
      });
    }
  }, [inputVisible]);

  const handleSuggestionClick = useCallback(
    (selectedCity: string) => {
      resetSuggestions();
      setHasUserTyped(false);
      setInputVisible(false);
      saveCity(selectedCity);
    },
    [resetSuggestions, saveCity],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Escape") {
        cancelAndCloseInput();
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        const trimmed = inputValue.trim();
        if (!trimmed) {
          cancelAndCloseInput();
          return;
        }

        const exactMatch = suggestions.find(
          (s) => normalizeCity(s) === normalizeCity(trimmed),
        );

        if (exactMatch) {
          handleSuggestionClick(exactMatch);
        } else {
          cancelAndCloseInput();
        }
      }
    },
    [inputValue, suggestions, cancelAndCloseInput, handleSuggestionClick],
  );

  return {
    inputVisible,
    inputValue,
    city,
    suggestions,
    suggestionsError,
    isSearching,
    isDetecting,
    hasUserTyped,
    iconStatus,
    initialized,
    wrapperRef,
    inputRef,
    t,
    setInputValue,
    setHasUserTyped,
    handleGeoIconClick: () => tryGeoDetect(true),
    handleLabelClick: () => {
      if (!inputVisible) {
        setInputVisible(true);
        setHasUserTyped(false);
        resetSuggestions();
        setInputValue(isGeoError(city) ? "" : getDisplayCity(city));
      }
    },
    handleCloseInput: cancelAndCloseInput,
    handleClearClick: () => {
      if (inputValue.trim()) {
        setInputValue("");
        setHasUserTyped(false);
        resetSuggestions();
        inputRef.current?.focus();
      } else {
        cancelAndCloseInput();
      }
    },
    handleSuggestionClick,
    handleKeyDown,
    getDisplayCity,
    isGeoError,
  };
};
