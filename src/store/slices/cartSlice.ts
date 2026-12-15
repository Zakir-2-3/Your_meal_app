import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { formatDate } from "@/utils/common/formatDate";

import { CartItem, CartState } from "@/types/product/item";

const MAX_CART_ITEMS = 99;

const getItemInstanceId = (item: Pick<CartItem, "id" | "instanceId">) =>
  item.instanceId ?? String(item.id);

const initialState: CartState = {
  items: [],
  savedDate: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem(state, action: PayloadAction<CartItem>) {
      const payload = action.payload;
      const iid = getItemInstanceId(payload);

      const totalCount = state.items.reduce(
        (sum, obj) => sum + (obj.count ?? 0),
        0,
      );
      if (totalCount >= MAX_CART_ITEMS) return;

      const findItem = state.items.find(
        (obj) => getItemInstanceId(obj) === iid,
      );

      if (findItem) {
        if (findItem.count === MAX_CART_ITEMS) return;
        findItem.count = (findItem.count ?? 1) + 1;
      } else {
        // Не создаём новую позицию в корзине, если не переданы данные товара (цена/название)
        const hasProductData =
          typeof payload.price_rub === "number" ||
          typeof payload.price_usd === "number";
        if (!hasProductData) return;

        state.items.push({
          id: payload.id,
          instanceId: iid,
          count: 1,
          name_ru: payload.name_ru,
          name_en: payload.name_en,
          price_rub: payload.price_rub,
          price_usd: payload.price_usd,
          image: payload.image,
          size: payload.size,
        });
        if (!state.savedDate) state.savedDate = formatDate();
      }
    },

    minusItem(state, action: PayloadAction<string>) {
      const iid = action.payload;
      const findItem = state.items.find(
        (obj) => getItemInstanceId(obj) === iid,
      );

      if (findItem) {
        if ((findItem.count ?? 0) > 1) {
          findItem.count = (findItem.count ?? 1) - 1;
        } else {
          state.items = state.items.filter(
            (obj) => getItemInstanceId(obj) !== iid,
          );
        }
      }

      if (state.items.length === 0) {
        state.savedDate = null;
      }
    },

    removeItem(state, action: PayloadAction<string>) {
      const iid = action.payload;
      state.items = state.items.filter((obj) => getItemInstanceId(obj) !== iid);

      if (state.items.length === 0) {
        state.savedDate = null;
      }
    },

    clearItems(state) {
      state.items = [];
      state.savedDate = null;
    },

    setItems(state, action: PayloadAction<CartItem[]>) {
      state.items = action.payload;
      state.savedDate = state.items.length > 0 ? formatDate() : null;
    },

    resetCart(state) {
      state.items = [];
      state.savedDate = null;
    },
  },
});

export const {
  addItem,
  minusItem,
  removeItem,
  clearItems,
  setItems,
  resetCart,
} = cartSlice.actions;

export default cartSlice.reducer;
