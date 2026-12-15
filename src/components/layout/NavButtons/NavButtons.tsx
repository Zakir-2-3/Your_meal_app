"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

import { useTranslate } from "@/hooks/app/useTranslate";
import { useBreadcrumbs } from "@/hooks/ui/useBreadcrumbs";

import { categories } from "@/constants/user/categories";

import { NavButtonsProps } from "@/types/components/ui/nav-buttons";

import "./NavButtons.scss";

const NAVIGATION_TIMEOUT_MS = 2000;

const NavButtons = ({ customTitle }: NavButtonsProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslate();

  const activeIndex = useSelector(
    (state: RootState) => state.category.activeIndex,
  );
  const [isNavigating, setIsNavigating] = useState(false);

  const currentCategory = categories[activeIndex];
  const categoryKey = currentCategory?.key as keyof typeof t.categories;
  const translatedCategoryTitle =
    (categoryKey && t.categories[categoryKey]) ||
    currentCategory?.title ||
    t.product.unknownTitleCategory;

  const breadcrumbs = useBreadcrumbs({
    categoryTitle: translatedCategoryTitle,
    categoryKey,
    customTitle,
  });

  const goToHome = (category?: string, reset = false) => {
    if (isNavigating) return;
    setIsNavigating(true);

    if (reset) {
      sessionStorage.setItem("navCategory", "__reset__");
    } else if (category) {
      sessionStorage.setItem("navCategory", category);
    }
    router.push("/");
  };

  useEffect(() => {
    setIsNavigating(false);
  }, [pathname]);

  useEffect(() => {
    if (!isNavigating) return;

    const timer = setTimeout(
      () => setIsNavigating(false),
      NAVIGATION_TIMEOUT_MS,
    );
    return () => clearTimeout(timer);
  }, [isNavigating]);

  if (pathname === "/") return null;

  return (
    <nav className="nav-buttons">
      <ol>
        {breadcrumbs.map((crumb, index) => (
          <li key={index}>
            {crumb.actionType === "home" ? (
              <button
                type="button"
                onClick={() => goToHome()}
                className="nav-category-btn"
                disabled={isNavigating}
              >
                {crumb.label}
              </button>
            ) : crumb.actionType === "category" ? (
              <button
                type="button"
                onClick={() => goToHome(categoryKey)}
                className="nav-category-btn"
                disabled={isNavigating}
              >
                {crumb.label}
              </button>
            ) : crumb.href ? (
              <Link href={crumb.href} className="nav-category-btn">
                {crumb.label}
              </Link>
            ) : (
              <span className="nav-category-text">{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default NavButtons;
