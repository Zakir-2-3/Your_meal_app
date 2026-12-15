import { useEffect, useRef, useState } from "react";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import {
  activatePromo,
  deletePromo,
  removePromo,
} from "@/store/slices/promoSlice";

import { useTranslate } from "@/hooks/app/useTranslate";

import { DEFAULT_PROMOS } from "@/constants/user/defaults";
import {
  MAX_ACTIVATED_PROMOS,
  MAX_CUSTOM_PROMOS,
} from "@/constants/user/promoLimits";

import { UsePromoLogicProps } from "@/types/hooks/use-promo-logic";

export const usePromoLogic = ({ translations }: UsePromoLogicProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslate();

  const { customAvailable, activated } = useSelector(
    (state: RootState) => state.promo,
  );

  const [promoInput, setPromoInput] = useState("");
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [removingPromo, setRemovingPromo] = useState<string | null>(null);

  const promoListRef = useRef<HTMLDivElement | null>(null);

  const maxActivatedReached = activated.length >= MAX_ACTIVATED_PROMOS;
  const canAddNewCustomPromo = customAvailable.length < MAX_CUSTOM_PROMOS;

  // Исключаем уже активированные промокоды из списка доступных к выбору
  const availablePromoCodes = [...DEFAULT_PROMOS, ...customAvailable].filter(
    (code) => !activated.some((c) => c.toUpperCase() === code.toUpperCase()),
  );

  const getPromoFlags = (code: string) => {
    const upperCode = code.toUpperCase();
    return {
      isDefault: DEFAULT_PROMOS.some((c) => c.toUpperCase() === upperCode),
      alreadyInCustomList: customAvailable.some(
        (c) => c.toUpperCase() === upperCode,
      ),
      alreadyActivated: activated.some((c) => c.toUpperCase() === upperCode),
    };
  };

  const handlePromoInputChange = (value: string) => {
    setPromoInput(value);
    setPromoError("");
    const trimmedValue = value.trim();

    if (trimmedValue.length < 5 && trimmedValue.length > 0) {
      setPromoError(translations.promoCodeMin);
      return;
    }

    if (trimmedValue.length >= 5 && trimmedValue.length <= 13) {
      const { isDefault, alreadyInCustomList, alreadyActivated } =
        getPromoFlags(trimmedValue);

      if (alreadyActivated) {
        setPromoError(t.user.promoCodeHasAlreadyBeenActivated);
        return;
      }
      if (alreadyInCustomList || isDefault) {
        setPromoError(t.user.promoCodeAlreadyList);
        return;
      }
    }

    setPromoError("");
  };

  const handleActivateFromInput = () => {
    const trimmedInput = promoInput.trim();
    if (!trimmedInput || trimmedInput.length < 5 || trimmedInput.length > 13) {
      return;
    }

    const { isDefault, alreadyInCustomList, alreadyActivated } =
      getPromoFlags(trimmedInput);

    if (alreadyActivated || alreadyInCustomList || isDefault) return;

    dispatch(activatePromo(trimmedInput));
    setPromoInput("");
    setPromoError("");
  };

  const handleSelectPromo = (code: string) => {
    const { alreadyActivated } = getPromoFlags(code);
    if (alreadyActivated) {
      setPromoError(t.user.promoCodeHasAlreadyBeenActivated);
      return;
    }

    dispatch(activatePromo(code));
    setPromoOpen(false);
    setPromoError("");
  };

  const handleDeletePromo = (code: string) => {
    if (activated.includes(code)) dispatch(removePromo(code));
    else dispatch(deletePromo(code));
    setPromoError("");
  };

  // Задержка 300 мс под CSS-анимацию удаления плашки промокода
  const handleRemovePromo = (code: string) => {
    setRemovingPromo(code);
    setTimeout(() => {
      dispatch(removePromo(code));
      setRemovingPromo(null);
    }, 300);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        promoListRef.current &&
        !promoListRef.current.contains(event.target as Node)
      ) {
        setPromoOpen(false);
      }
    };

    if (promoOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [promoOpen]);

  useEffect(() => {
    if (maxActivatedReached && promoInput) {
      setPromoInput("");
    }
  }, [maxActivatedReached, promoInput]);

  return {
    promoInput,
    promoOpen,
    promoError,
    removingPromo,
    maxActivatedReached,
    canAddNewCustomPromo,
    availablePromoCodes,
    activated,
    promoListRef,
    setPromoOpen,
    setPromoError,
    handlePromoInputChange,
    handleActivateFromInput,
    handleSelectPromo,
    handleDeletePromo,
    handleRemovePromo,
  };
};
