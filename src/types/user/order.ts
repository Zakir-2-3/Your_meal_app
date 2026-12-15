interface OrderItem {
  id: number;
  name_ru: string;
  name_en: string;
  count: number;
  image: string;
}

export interface Order {
  id: string;
  order_number: number;
  created_at: string;
  total_amount: number;
  currency: string;
  items: OrderItem[];
}
