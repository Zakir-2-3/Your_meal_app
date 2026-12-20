import cartReducer, { addItem, minusItem } from "./cartSlice";

import { CartItem, CartState } from "@/types/product/item";

// Создаём тестовый товар один раз сверху, чтобы не дублировать в каждом тесте
const mockBurger: CartItem = {
  id: "1",
  instanceId: "1",
  count: 1,
  name_ru: "Супер Бургер",
  name_en: "Super Burger",
  price_rub: 350,
  price_usd: 4,
  image: "/burger.png",
  size: 250,
};

describe("cartSlice", () => {
  it("добавляет новый товар в пустую корзину и сохраняет дату", () => {
    const initialState: CartState = {
      items: [],
      savedDate: null,
    };

    const newState = cartReducer(initialState, addItem(mockBurger));

    expect(newState.items).toHaveLength(1);
    expect(newState.items[0]).toEqual({ ...mockBurger, count: 1 });
    expect(newState.savedDate).not.toBeNull();
  });

  it("увеличивает кол-во count, если добавить тот же товар повторно", () => {
    const initialState: CartState = {
      items: [{ ...mockBurger, count: 1 }],
      savedDate: null,
    };

    const newState = cartReducer(initialState, addItem(mockBurger));

    expect(newState.items).toHaveLength(1);
    expect(newState.items[0].count).toBe(2);
  });

  it("уменьшает количество товара, если его больше 1", () => {
    const initialState: CartState = {
      items: [{ ...mockBurger, count: 2 }],
      savedDate: null,
    };

    const newState = cartReducer(initialState, minusItem("1"));

    expect(newState.items[0].count).toBe(1);
  });

  it("удаляет последний товар и сбрасывает дату", () => {
    const initialState: CartState = {
      items: [{ ...mockBurger, count: 1 }],
      savedDate: "17.12.2026",
    };

    const newState = cartReducer(initialState, minusItem("1"));

    expect(newState.items).toHaveLength(0);
    expect(newState.savedDate).toBeNull();
  });

  it("не добавляет товар, если в корзине уже 99 позиций", () => {
    const initialState: CartState = {
      items: [{ ...mockBurger, count: 99 }],
      savedDate: null,
    };

    const newState = cartReducer(initialState, addItem(mockBurger));

    expect(newState.items[0].count).toBe(99);
  });
});
