"use client";

import {
  ChangeEvent,
  MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import debounce from "lodash.debounce";

import { useTranslate } from "@/hooks/app/useTranslate";

import { LottieIcon } from "@/components/ui/LottieIcon";

import CloseButton from "@/UI/buttons/CloseButton/CloseButton";

import type { FoodCategoriesSearchProps } from "@/types/components/product/food-categories-search";

import searchAnimation from "@/assets/animations/search_animation.json";
import searchCloseIcon from "@/assets/icons/search-close-icon.svg?url";

import "./FoodCategoriesSearch.scss";

const FoodCategoriesSearch = ({
  setSearchValue,
  onSearchToggle,
  isSearchLoading = false,
}: FoodCategoriesSearchProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const [value, setValue] = useState("");
  const [isHovered, setIsHovered] = useState(false);
  const [searchClick, setSearchClick] = useState(false);

  const { t } = useTranslate();
  const { enterCityGeo } = t.geo;

  const updateSearchValue = useCallback(
    debounce((str: string) => {
      setSearchValue(str);
    }, 600),
    [setSearchValue],
  );

  const onClickClear = () => {
    if (value !== "") {
      updateSearchValue.cancel();
      setValue("");
      setSearchValue("");
      inputRef.current?.focus();

      setSearchClick(false);
      onSearchToggle?.(false);
    }
  };

  const onChangeInput = (e: ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    setValue(nextValue);
    updateSearchValue(nextValue);
  };

  const onClickSearch = (e: ReactMouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!searchClick) {
      setSearchClick(true);
      onSearchToggle?.(true);
      return;
    }

    if (value) {
      onClickClear();
    } else {
      setSearchClick(false);
      onSearchToggle?.(false);
    }
  };

  useEffect(() => {
    if (searchClick && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchClick]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node) &&
        searchClick
      ) {
        if (!value) {
          setSearchClick(false);
          onSearchToggle?.(false);
        } else {
          inputRef.current?.blur();
        }
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [value, searchClick, onSearchToggle]);

  useEffect(() => {
    return () => {
      updateSearchValue.cancel();
    };
  }, [updateSearchValue]);

  const showCloseIcon = Boolean(value || searchClick);

  return (
    <div
      className={`food-categories__search ${
        searchClick ? "food-categories__search--active" : ""
      }`}
      ref={searchRef}
    >
      <input
        className="food-categories__search-input"
        onChange={onChangeInput}
        value={value}
        ref={inputRef}
        type="text"
        placeholder={enterCityGeo}
        readOnly={isSearchLoading}
        aria-busy={isSearchLoading}
      />
      <CloseButton
        onClick={onClickSearch}
        className={`food-categories__search-button ${
          searchClick ? "food-categories__search-button--active" : ""
        }`}
        ariaLabel={showCloseIcon ? "clear search" : "search"}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        width={24}
        height={24}
      >
        {showCloseIcon ? (
          <img src={searchCloseIcon} alt="close-icon" width={20} height={20} />
        ) : (
          <LottieIcon
            animationData={searchAnimation}
            trigger="hover"
            isHovered={isHovered}
            size={27}
          />
        )}
      </CloseButton>
    </div>
  );
};

export default FoodCategoriesSearch;
