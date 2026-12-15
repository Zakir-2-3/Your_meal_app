"use client";

import { memo, useRef, useState } from "react";
import Link from "next/link";

import { useFoodCard } from "@/hooks/product/useFoodCard";

import ProductImageCarousel from "../ProductImageCarousel/ProductImageCarousel";
import { LottieIcon } from "@/components/ui/LottieIcon";
import RatingStars from "../RatingStars/RatingStars";

import { ExtendedFoodCardProps } from "@/types/product/food-card";

import favoriteAnimation from "@/assets/animations/favorite_animation.json";

import "./FoodCard.scss";

const FoodCard = (props: ExtendedFoodCardProps) => {
  const {
    image,
    image_blur,
    revealDelay,
    allImagesReady = false,
    name_ru,
    name_en,
    size,
  } = props;

  const cardRef = useRef<HTMLDivElement>(null);

  const [isHovered, setIsHovered] = useState(false);
  const [removing, setRemoving] = useState(false);

  const {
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
  } = useFoodCard(props);

  const productName = lang === "ru" ? name_ru : name_en;

  const { removeFromCart, addToCart } = t.buttons;
  const { grams } = t.product;
  const { discount10Tr } = t.cart;

  return (
    <div
      ref={cardRef}
      className={`food-section__card ${removing ? "removing" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTransitionEnd={(e) => handleTransitionEnd(e, removing)}
    >
      <LottieIcon
        animationData={favoriteAnimation}
        onToggle={() => handleToggleFavorite(cardRef, setRemoving)}
        trigger="toggleClick"
        size={65}
        hitBoxSize={28}
        activeFav={isFav}
      />

      <div className="food-section__card-img">
        <ProductImageCarousel
          images={[image, image, image, image]}
          alt={productName}
          showControls={isHovered}
          blurDataURL={image_blur}
          revealDelay={revealDelay}
          allImagesReady={allImagesReady}
        />
      </div>

      <div className="food-section__card-description">
        <Link
          href={`/product/${iid}`}
          onClick={handleProductClick}
          style={navigationStyle}
        >
          <h3 className="food-section__card-name">{productName}</h3>
        </Link>

        <p className="food-section__card-price">
          {prices.hasDiscount ? (
            <>
              <span className="old-price">{prices.formattedOld}</span>
              <span className="discounted-price">
                {prices.formattedCurrent}
              </span>
              {isPromoFirst10Active && (
                <span className="active-discount" title={discount10Tr}>
                  <i>-</i>10%
                </span>
              )}
            </>
          ) : (
            prices.formattedCurrent
          )}
        </p>
      </div>

      <Link
        href={`/product/${iid}`}
        className="food-section__card-link"
        onClick={handleProductClick}
        style={navigationStyle}
      >
        <RatingStars value={ratingValue} />
      </Link>

      <p className="food-section__card-size">
        {Number(size) === 0 || !size ? `~${grams}` : `${size}${grams}`}
      </p>

      <div className="food-section__card-add">
        <button
          className={`food-section__card-add-btn ${isAdded ? "food-section__card-add-btn--delete" : ""}`}
          onClick={onClickAdd}
        >
          {isAdded ? removeFromCart : addToCart}
        </button>
      </div>
    </div>
  );
};

export default memo(FoodCard);
