"use client";

import { useEffect, useState } from "react";

import { getUserOrders } from "@/app/actions/getUserOrders";

import { useTranslate } from "@/hooks/app/useTranslate";
import { usePriceFormatter } from "@/hooks/cart/usePriceFormatter";

import OrderHistorySkeleton from "@/ui/skeletons/OrderHistorySkeleton";

import { OrderHistoryProps } from "@/types/components/user/order-history";
import type { CurrencyCode } from "@/types/components/common/currency";
import type { Order } from "@/types/user/order";

import "./OrderHistory.scss";

export const OrderHistory = ({ email }: OrderHistoryProps) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { t, lang } = useTranslate();
  const { formatPrice } = usePriceFormatter();

  useEffect(() => {
    if (!email) return;

    let isMounted = true;

    const fetchOrders = async () => {
      setIsLoading(true);
      const result = await getUserOrders(email);

      if (!isMounted) return;

      if (result.success) {
        setOrders(result.data as Order[]);
      }
      setIsLoading(false);
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [email]);

  if (isLoading) {
    return <OrderHistorySkeleton />;
  }

  if (orders.length === 0) {
    return (
      <div className="order-history">
        <div className="order-history__empty">
          <b>¯\_(ツ)_/¯</b>
          <span>{t.orders.noOrders}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="order-history">
      {orders.map((order) => (
        <div key={order.id} className="order-history__card">
          <div className="order-history__header">
            <span className="order-history__header-number">
              {lang === "ru"
                ? `Заказ №${order.order_number}`
                : `Order #${order.order_number}`}
            </span>
            <span className="order-history__header-date">
              {new Date(order.created_at).toLocaleDateString(
                lang === "ru" ? "ru-RU" : "en-US",
              )}
            </span>
          </div>

          <div className="order-history__items">
            {order.items.map((item, idx) => {
              const itemName = lang === "ru" ? item.name_ru : item.name_en;

              return (
                <div key={idx} className="order-history__item">
                  <img
                    src={item.image}
                    alt={itemName}
                    className="order-history__item-img"
                    width={80}
                    height={80}
                  />
                  <div className="order-history__item-info">
                    <span className="order-history__item-name">{itemName}</span>
                    <span className="order-history__item-meta">
                      x{item.count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="order-history__total">
            <span className="order-history__total-label">
              {lang === "ru" ? "Итого" : "Total"}
            </span>
            <span className="order-history__total-value">
              {formatPrice(
                Number(order.total_amount),
                order.currency as CurrencyCode,
              )}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
