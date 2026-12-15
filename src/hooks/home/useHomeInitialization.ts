import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { toast } from "react-toastify";

import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import { setActiveCategory } from "@/store/slices/categorySlice";

import { useTranslate } from "@/hooks/app/useTranslate";

import { categories } from "@/constants/user/categories";

import { UseHomeInitializationProps } from "@/types/hooks/use-home-initialization";

export const useHomeInitialization = ({
  setIsProductNavigating,
  setPaginationPhase,
  sortBy,
  sortDir,
}: UseHomeInitializationProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslate();

  // Восстанавливаем выбранную категорию после перехода с других страниц
  useEffect(() => {
    const navCategory = sessionStorage.getItem("navCategory");
    if (navCategory === "__reset__") {
      dispatch(setActiveCategory({ index: 0, key: "burgers" }));
      sessionStorage.removeItem("navCategory");
    } else if (navCategory) {
      const foundIndex = categories.findIndex((c) => c.key === navCategory);
      if (foundIndex !== -1) {
        dispatch(setActiveCategory({ index: foundIndex, key: navCategory }));
      }
      sessionStorage.removeItem("navCategory");
    }
  }, [dispatch]);

  // Сбрасываем состояние навигации и анимации пагинации при смене роута или сортировки
  useEffect(() => {
    setIsProductNavigating(false);
    setPaginationPhase("idle");
  }, [pathname, sortBy, sortDir, setIsProductNavigating, setPaginationPhase]);

  // Показываем ошибку OAuth из query-параметров и очищаем URL
  useEffect(() => {
    if (searchParams.get("error") === "EmailAlreadyRegistered") {
      toast.error(t.toastTr.emailAlreadyRegisteredByPassword);
      window.history.replaceState({}, "", "/");
    }
  }, [searchParams, t]);
};
