"use client";

import { memo } from "react";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { setActiveCategory } from "@/store/slices/categorySlice";

import { useTranslate } from "@/hooks/app/useTranslate";

import { categories } from "@/constants/user/categories";

import type { FoodCategoriesProps } from "@/types/components/product/food-categories";
import type { CategoryKey } from "@/types/product/category";

import "./FoodCategories.scss";

const FoodCategories = ({ isSearching = false }: FoodCategoriesProps) => {
  const dispatch = useDispatch<AppDispatch>();

  const activeIndex = useSelector(
    (state: RootState) => state.category.activeIndex,
  );

  const { t } = useTranslate();
  const categoryTitles = t.categories as Record<CategoryKey, string>;

  return (
    <ul className="food-categories__list">
      {categories.map((item, index) => {
        const key = item.key as CategoryKey;
        const translatedTitle = categoryTitles[key] ?? item.title ?? "";

        return (
          <li className="food-categories__item" key={item.id}>
            <button
              className={`food-categories__btn ${
                activeIndex === index ? "food-categories__btn--active" : ""
              }`}
              onClick={() =>
                dispatch(setActiveCategory({ index, key: item.key }))
              }
              disabled={isSearching}
            >
              <img src={item.image} alt="" width={24} height={24} />
              {translatedTitle}
            </button>
          </li>
        );
      })}
    </ul>
  );
};

export default memo(FoodCategories);
