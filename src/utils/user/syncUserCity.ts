import { AppDispatch, store } from "@/store/store";
import { setGeoCity } from "@/store/slices/userSlice";

import { updateUserRequest } from "@/lib/api/userApi";

import { GEO_STATUS } from "@/constants/user/geoStatus";

import { GeoRules } from "@/types/utils/sync-user-city";

export const syncUserCity = async (
  email: string,
  dbCity: string,
  geoRules: GeoRules,
  dispatch: AppDispatch,
) => {
  const localCity =
    store.getState().user.geoCity || localStorage.getItem("city");

  const isBadCity = (city: string | null): boolean => {
    if (!city) return true;
    return (
      city === GEO_STATUS.DISABLED ||
      city === GEO_STATUS.NOT_SUPPORTED ||
      city === geoRules.disabledGeo ||
      city === geoRules.notSupportedGeo ||
      city === "Геолокация отключена" ||
      city === "Geolocation disabled"
    );
  };

  const isGoodCity = (city: string | null): city is string =>
    Boolean(city) && !isBadCity(city);

  let finalCity = dbCity;

  // Если в БД город отсутствует или содержит статус ошибки, а локально определён корректно — обновляем БД
  if ((!dbCity || isBadCity(dbCity)) && isGoodCity(localCity)) {
    finalCity = localCity;
    await updateUserRequest({ email, city: localCity }).catch(console.error);
  } else if (isGoodCity(dbCity)) {
    finalCity = dbCity;
  } else {
    finalCity = dbCity || localCity || "";
  }

  if (finalCity) {
    dispatch(setGeoCity(finalCity));
    localStorage.setItem("city", finalCity);
  }
};
