"use client";

import { useCallback } from "react";

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { addItem, minusItem, removeItem } from "@/store/slices/cartSlice";
import { setRating, toggleFavorite } from "@/store/slices/productMetaSlice";

import NavButtons from "@/components/layout/NavButtons/NavButtons";
import ProductHeader from "@/components/product/ProductHeader/ProductHeader";
import FavoriteButton from "@/components/product/ProductActions/FavoriteButton";
import ProductActions from "@/components/product/ProductActions/ProductActions";
import ProductDescription from "@/components/product/ProductDescription/ProductDescription";
import ProductImageGallery from "@/components/product/ProductImageGallery/ProductImageGallery";
import ProductNutritionTable from "@/components/product/ProductNutritionTable/ProductNutritionTable";

import { usePriceFormatter } from "@/hooks/cart/usePriceFormatter";
import { useTranslate } from "@/hooks/app/useTranslate";

import { getDiscountedPrice } from "@/utils/cart/getDiscountedPrice";

import { ProductWithOriginal } from "@/types/product/product-with-original";

import "./page.scss";

type Props = {
  initialProduct: ProductWithOriginal;
  instanceId: string;
};

export default function ProductClient({
  initialProduct: product,
  instanceId,
}: Props) {
  const dispatch = useDispatch<AppDispatch>();

  const meta = useSelector((state: RootState) => state.productMeta);
  const { items } = useSelector((state: RootState) => state.cart);
  const activatedPromos = useSelector(
    (state: RootState) => state.promo.activated,
  );

  const { t, lang } = useTranslate();

  const {
    imageDescription,
    price,
    descriptionComposition,
    weightVolume,
    grams,
    nutritionalValue,
    units,
    energy,
    kj,
    calories,
    kcal,
    proteins,
    fats,
    carbohydrates,
  } = t.product;

  const { addToCart, removeFromCart, addToCartShort, removeFromCartShort } =
    t.buttons;

  const { getConvertedPrice } = usePriceFormatter();

  const isFav = meta.favorites.includes(instanceId);
  const ratingValue = meta.ratings[instanceId] ?? 0;

  const cartItem = items.find((item) => item.instanceId === instanceId);
  const isAdded = cartItem && (cartItem.count ?? 0) > 0;
  const count = cartItem?.count ?? 0;

  const handleToggleFavorite = useCallback(() => {
    dispatch(toggleFavorite(instanceId));
  }, [dispatch, instanceId]);

  const onClickPlus = () => {
    dispatch(
      addItem({
        id: String(product.originalId),
        instanceId: instanceId,
      }),
    );
  };

  const onClickMinus = () => {
    dispatch(minusItem(instanceId));
  };

  const onClickAdd = () => {
    if (isAdded) {
      dispatch(removeItem(instanceId));
    } else {
      dispatch(
        addItem({
          id: String(product.originalId),
          instanceId,
        }),
      );
    }
  };

  const { discount } = getDiscountedPrice(activatedPromos, product.price_rub);

  const prices = getConvertedPrice(
    {
      price_rub: product.price_rub,
      price_usd: product.price_usd,
    },
    discount,
  );

  return (
    <>
      <NavButtons />
      <div className="content-wrapper">
        <div className="product-section__img">
          <figure>
            <ProductImageGallery
              images={[
                product.image,
                product.image,
                product.image,
                product.image,
                product.image,
                product.image,
                product.image,
                product.image,
              ]}
              alt={product.name_ru}
            />
            <FavoriteButton isFav={isFav} onToggle={handleToggleFavorite} />
            <figcaption>
              {lang === "ru" ? product.name_ru : product.name_en}
              {imageDescription}
            </figcaption>
          </figure>
        </div>

        <div className="product-section__info">
          <ProductHeader
            product={product}
            prices={prices}
            ratingValue={ratingValue}
            instanceId={instanceId}
            lang={lang}
            translations={{ price }}
            onRatingChange={(value) =>
              dispatch(setRating({ id: instanceId, value }))
            }
          />

          <ProductActions
            count={count}
            isAdded={!!isAdded}
            instanceId={instanceId}
            onClickPlus={onClickPlus}
            onClickMinus={onClickMinus}
            onClickAdd={onClickAdd}
            translations={{
              addToCart,
              removeFromCart,
              addToCartShort,
              removeFromCartShort,
            }}
          />

          <ProductDescription
            description_ru={product.description_ru}
            description_en={product.description_en}
            lang={lang}
            translation={descriptionComposition}
          />

          <ProductNutritionTable
            product={{
              energy: product.energy,
              calories: product.calories,
              proteins: product.proteins,
              fats: product.fats,
              carbohydrates: product.carbohydrates,
            }}
            size={product.size}
            lang={lang}
            translations={{
              weightVolume,
              grams,
              nutritionalValue,
              units,
              energy,
              kj,
              calories,
              kcal,
              proteins,
              fats,
              carbohydrates,
            }}
          />
        </div>
      </div>
    </>
  );
}
