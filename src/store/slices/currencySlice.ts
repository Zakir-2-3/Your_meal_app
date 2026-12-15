import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { CurrencyState } from "@/types/store/currency-slice";
import { CurrencyCode } from "@/types/components/common/currency";

const initialState: CurrencyState = {
  currency: "rub",
};

const currencySlice = createSlice({
  name: "currency",
  initialState,
  reducers: {
    setCurrency: (state, action: PayloadAction<CurrencyCode>) => {
      state.currency = action.payload;
    },
  },
});

export const { setCurrency } = currencySlice.actions;
export default currencySlice.reducer;
