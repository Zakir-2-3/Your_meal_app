import { useSelector } from "react-redux";
import type { TypedUseSelectorHook } from "react-redux";
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import type { ThunkAction, UnknownAction } from "@reduxjs/toolkit";
import {
  createTransform,
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import storage from "redux-persist/lib/storage";

import { autoSaveMiddleware } from "@/middleware/autoSaveMiddleware";

import cartReducer from "./slices/cartSlice";
import tipsReducer from "./slices/tipsSlice";
import userReducer from "./slices/userSlice";
import promoReducer from "./slices/promoSlice";
import categoryReducer from "./slices/categorySlice";
import currencyReducer from "./slices/currencySlice";
import languageReducer from "./slices/languageSlice";
import productMetaReducer from "./slices/productMetaSlice";

type UserSliceState = ReturnType<typeof userReducer>;

const rootReducer = combineReducers({
  cart: cartReducer,
  tips: tipsReducer,
  user: userReducer,
  promo: promoReducer,
  category: categoryReducer,
  productMeta: productMetaReducer,
  language: languageReducer,
  currency: currencyReducer,
});

const userTransform = createTransform<UserSliceState, UserSliceState>(
  (inboundState, key) => {
    if (key === "user") {
      return {
        ...inboundState,
        isUserDataLoaded: false,
        isRegFormOpen: false,
        isGoogleSignIn: false,
      };
    }
    return inboundState;
  },
  (outboundState) => outboundState,
  { whitelist: ["user"] },
);

const persistConfig = {
  key: "root",
  storage,
  whitelist: [
    "user",
    "cart",
    "promo",
    "productMeta",
    "tips",
    "currency",
    "language",
    "category",
  ],
  transforms: [userTransform],
};

const persistedReducer = persistReducer(persistConfig, rootReducer as any);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(autoSaveMiddleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  UnknownAction
>;

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

declare module "redux" {
  interface Dispatch {
    <ReturnType = void>(asyncAction: AppThunk<ReturnType>): ReturnType;
  }
}
