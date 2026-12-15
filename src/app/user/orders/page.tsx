"use client";

import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

import { useTranslate } from "@/hooks/app/useTranslate";

import NotFoundPage from "@/app/not-found";
import NavButtons from "@/components/layout/NavButtons/NavButtons";
import { OrderHistory } from "@/components/user/orders/OrderHistory";

import "./page.scss";

export default function UserOrdersPage() {
  const { email, isAuth } = useSelector((state: RootState) => state.user);
  const { t } = useTranslate();

  if (!isAuth) {
    return <NotFoundPage />;
  }

  return (
    <section className="user-orders">
      <div className="container">
        <h1 className="user-orders__title">{t.orders.myOrders}</h1>
        <NavButtons />
        <div className="user-orders__content">
          <OrderHistory email={email || ""} />
        </div>
      </div>
    </section>
  );
}
