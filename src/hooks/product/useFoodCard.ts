import {
  CSSProperties,
  MouseEvent,
  RefObject,
  TransitionEvent,
  useCallback,
  useRef,
} from "react";
import { usePathname } from "next/navigation";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { addItem, removeItem } from "@/store/slices/cartSlice";
import { toggleFavorite } from "@/store/slices/productMetaSlice";

import { useTranslate } from "@/hooks/app/useTranslate";
import { usePriceFormatter } from "@/hooks/cart/usePriceFormatter";

import { getDiscountedPrice } from "@/utils/cart/getDiscountedPrice";
import { animateRemoveFavorite } from "@/utils/animation/animateRemoveFavorite";

import { ExtendedFoodCardProps } from "@/types/product/food-card";

export const useFoodCard = (props: ExtendedFoodCardProps) => {
  const {
    id,
    instanceId,
    price_rub,
    price_usd,
    name_ru,
    name_en,
    image,
    size,
    isFavoritesMode,
    onRemoveFromFavorites,
    isProductNavigating,
    onNavigate,
  } = props;

  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const { t, lang } = useTranslate();
  const { getConvertedPrice } = usePriceFormatter();

  const isAnimating = useRef(false);

  const cartItems = useSelector((state: RootState) => state.cart.items);
  const activated = useSelector((state: RootState) => state.promo.activated);
  const { ratings, favorites } = useSelector(
    (state: RootState) => state.productMeta,
  );
  const isUserDataLoaded = useSelector(
    (state: RootState) => state.user.isUserDataLoaded,
  );

  const iid = instanceId ?? String(id);
  const ratingValue = ratings[iid] ?? 0;
  const isFav = favorites.includes(iid);
  const isPromoFirst10Active = activated.includes("PromoFirst10");

  const { discount } = getDiscountedPrice(activated, price_rub);
  const prices = getConvertedPrice({ price_rub, price_usd }, discount);

  const itemInCart = cartItems.find((i) => i.instanceId === iid);
  const isAdded = isUserDataLoaded && (itemInCart?.count ?? 0) > 0;

  const isNavDisabled =
    pathname === `/product/${iid}` || Boolean(isProductNavigating);
  const navigationStyle: CSSProperties = {
    pointerEvents: isNavDisabled ? "none" : "auto",
    opacity: isNavDisabled ? 0.6 : 1,
  };

  const onClickAdd = () => {
    if (isAdded) {
      dispatch(removeItem(iid));
    } else {
      dispatch(
        addItem({
          id: String(id),
          instanceId: iid,
          name_ru,
          name_en,
          price_rub,
          price_usd,
          image,
          size,
        }),
      );
    }
  };

  // В режиме избранного сначала проигрываем анимацию скрытия карточки перед удалением из store
  const handleToggleFavorite = useCallback(
    (
      cardRef: RefObject<HTMLDivElement | null>,
      setRemoving: (val: boolean) => void,
    ) => {
      if (isFavoritesMode && isFav && !isAnimating.current && cardRef.current) {
        isAnimating.current = true;

        animateRemoveFavorite(cardRef.current, () => {
          setRemoving(true);
          dispatch(toggleFavorite(iid));
        });
      } else {
        dispatch(toggleFavorite(iid));
      }
    },
    [dispatch, iid, isFavoritesMode, isFav],
  );

  const handleProductClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isNavDisabled) {
      e.preventDefault();
      return;
    }
    onNavigate?.();
  };

  const handleTransitionEnd = (e: TransitionEvent, removing: boolean) => {
    if (removing && e.target === e.currentTarget && onRemoveFromFavorites) {
      onRemoveFromFavorites(iid);
    }
  };

  return {
    iid,
    lang,
    t,
    prices,
    ratingValue,
    isFav,
    isAdded,
    isPromoFirst10Active,
    navigationStyle,
    onClickAdd,
    handleToggleFavorite,
    handleProductClick,
    handleTransitionEnd,
  };
};
