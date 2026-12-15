import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { SortBy, SortDir } from "@/types/product/sort";
import { ProductMetaState } from "@/types/store/product-meta-slice";

const clampRating = (value: number) =>
  Math.max(1, Math.min(5, Math.round(value)));

const initialState: ProductMetaState = {
  ratings: {},
  favorites: [],
  sort: { by: "default", dir: "desc" },
  metaSynced: false,
};

const productMetaSlice = createSlice({
  name: "productMeta",
  initialState,
  reducers: {
    setSort(state, action: PayloadAction<{ by: SortBy; dir: SortDir }>) {
      state.sort = action.payload;
    },
    setRating(state, action: PayloadAction<{ id: string; value: number }>) {
      state.ratings[action.payload.id] = clampRating(action.payload.value);
    },
    setManyRatings(state, action: PayloadAction<Record<string, number>>) {
      for (const [id, value] of Object.entries(action.payload)) {
        state.ratings[id] = clampRating(value);
      }
    },
    toggleFavorite(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.favorites.includes(id)) {
        state.favorites = state.favorites.filter((x) => x !== id);
      } else {
        state.favorites.push(id);
      }
    },
    hydrateMeta(state, action: PayloadAction<Partial<ProductMetaState>>) {
      if (action.payload.ratings) state.ratings = action.payload.ratings;
      if (action.payload.favorites) state.favorites = action.payload.favorites;
      if (action.payload.sort) state.sort = action.payload.sort;
      state.metaSynced = true;
    },
    setMetaSynced(state, action: PayloadAction<boolean>) {
      state.metaSynced = action.payload;
    },
  },
});

export const {
  setSort,
  setRating,
  setManyRatings,
  toggleFavorite,
  hydrateMeta,
  setMetaSynced,
} = productMetaSlice.actions;

export default productMetaSlice.reducer;
