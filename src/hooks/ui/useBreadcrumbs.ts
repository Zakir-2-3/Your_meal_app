import { usePathname } from "next/navigation";

import { useTranslate } from "@/hooks/app/useTranslate";

import { Breadcrumb } from "@/types/components/ui/nav-buttons";
import { UseBreadcrumbsProps } from "@/types/hooks/use-breadcrumbs";

export const useBreadcrumbs = ({
  categoryTitle,
  customTitle,
}: UseBreadcrumbsProps): Breadcrumb[] => {
  const pathname = usePathname();
  const { t } = useTranslate();

  const items: Breadcrumb[] = [
    { label: t.buttons.homeNav, actionType: "home" },
  ];

  if (pathname === "/cart") {
    items.push({ label: t.cart.title });
  } else if (pathname === "/delivery") {
    items.push({ label: t.deliveryPage.titleNav || "Delivery" });
  } else if (pathname === "/user") {
    items.push({ label: t.headerDropdownMenu.profile });
  } else if (pathname === "/user/orders") {
    items.push({ label: t.orders.myOrders });
  } else if (customTitle) {
    items.push({ label: customTitle });
  } else if (categoryTitle) {
    items.push({ label: categoryTitle, actionType: "category" });
  }

  return items;
};
