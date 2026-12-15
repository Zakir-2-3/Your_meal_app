"use client";

import { useEffect, useRef, useState } from "react";

import { SORT_OPTIONS } from "@/constants/user/sortOptions";

import { useTranslate } from "@/hooks/app/useTranslate";

import type { SortBarProps } from "@/types/components/ui/sort-bar";
import type { SortBy } from "@/types/product/sort";

import "./SortBar.scss";

const SortBar = ({ by, dir, onChange }: SortBarProps) => {
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);

  const { t } = useTranslate();

  const {
    titleSort,
    defaultSort: sortDefault,
    priceSort,
    ratingSort,
    favoritesSort,
    sortAsc,
    sortDesc,
  } = t.sorting;

  const canUseDir = by !== "default" && by !== "favorites";

  const labelMap: Record<SortBy, string> = {
    default: sortDefault,
    price: priceSort,
    rating: ratingSort,
    favorites: favoritesSort,
  };

  // Закрываем выпадающее меню при клике за его пределами
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div className="sort-bar">
      <label className="sort-bar__label">{titleSort}</label>

      <div className="sort-bar__dropdown" ref={dropdownRef}>
        <button
          type="button"
          className="sort-bar__toggle"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {labelMap[by]}
          <span
            className={`sort-bar__arrow ${
              isOpen ? "sort-bar__arrow--open" : ""
            }`}
          >
            ▼
          </span>
        </button>

        <div
          className={`sort-bar__menu ${isOpen ? "sort-bar__menu--open" : ""}`}
        >
          {SORT_OPTIONS.map((opt) => (
            <div
              key={opt.value}
              className={`sort-bar__option ${
                by === opt.value ? "sort-bar__option--active" : ""
              }`}
              onClick={() => {
                onChange({ by: opt.value, dir });
                setIsOpen(false);
              }}
            >
              {labelMap[opt.value]}
            </div>
          ))}
        </div>
      </div>

      <div className="sort-bar__dir">
        <button
          type="button"
          onClick={() => canUseDir && onChange({ by, dir: "asc" })}
          disabled={!canUseDir}
          className={`sort-bar__dir-btn ${
            dir === "asc" && canUseDir ? "sort-bar__dir-btn--active" : ""
          }`}
          aria-label={sortAsc}
          title={sortAsc}
        >
          ⇑
        </button>
        <button
          type="button"
          onClick={() => canUseDir && onChange({ by, dir: "desc" })}
          disabled={!canUseDir}
          className={`sort-bar__dir-btn ${
            dir === "desc" && canUseDir ? "sort-bar__dir-btn--active" : ""
          }`}
          aria-label={sortDesc}
          title={sortDesc}
        >
          ⇓
        </button>
      </div>
    </div>
  );
};

export default SortBar;
