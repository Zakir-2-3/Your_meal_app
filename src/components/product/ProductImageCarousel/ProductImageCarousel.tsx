"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

import useEmblaCarousel from "embla-carousel-react";

import type { ProductImageCarouselProps } from "@/types/components/common/product-image-carousel";

import arrowIcon from "@/assets/icons/arrow-icon.svg?url";

import "./ProductImageCarousel.scss";

const ProductImageCarousel = ({
  images,
  alt,
  showControls = false,
  blurDataURL,
  revealDelay = 0,
  allImagesReady = false,
}: ProductImageCarouselProps) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const firstImgRef = useRef<HTMLImageElement>(null);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const handleLoad = () => setImageLoaded(true);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  // Синхронизируем активную точку пагинации с текущим слайдом
  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  // Если первая картинка уже взята из кэша браузера до срабатывания onLoad
  useEffect(() => {
    if (firstImgRef.current?.complete) {
      setImageLoaded(true);
    }
  }, []);

  // Каскадное проявление запускается только после полной предзагрузки всех изображений в сетке
  useEffect(() => {
    if (!allImagesReady) {
      setRevealed(false);
      return;
    }

    if (revealDelay === 0) {
      setRevealed(true);
      return;
    }

    const timer = setTimeout(() => setRevealed(true), revealDelay);
    return () => clearTimeout(timer);
  }, [allImagesReady, revealDelay]);

  const showImage = revealed && imageLoaded;

  return (
    <div className="carousel">
      <div className="carousel__viewport" ref={emblaRef}>
        <div className="carousel__container">
          {images.map((src, index) => (
            <div className="carousel__slide" key={index}>
              {blurDataURL && (
                <div
                  className="carousel__blur"
                  style={{ backgroundImage: `url(${blurDataURL})` }}
                />
              )}
              <Image
                ref={index === 0 ? firstImgRef : undefined}
                src={src}
                alt={`${alt} ${index + 1}`}
                fill
                sizes="170px"
                className="carousel__image"
                onLoad={handleLoad}
                style={{
                  opacity: showImage ? 1 : 0,
                  transition: "opacity 400ms ease",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className={`carousel__button carousel__button--prev ${
          showControls ? "carousel__button--visible" : ""
        }`}
        onClick={scrollPrev}
      >
        <img src={arrowIcon} width={16} height={16} alt="arrow-icon" />
      </button>
      <button
        type="button"
        className={`carousel__button carousel__button--next ${
          showControls ? "carousel__button--visible" : ""
        }`}
        onClick={scrollNext}
      >
        <img src={arrowIcon} width={16} height={16} alt="arrow-icon" />
      </button>

      <div
        className={`carousel__dots ${
          showControls ? "carousel__dots--visible" : ""
        }`}
      >
        {images.map((_, index) => (
          <button
            type="button"
            key={index}
            className={`carousel__dot ${
              index === selectedIndex ? "carousel__dot--active" : ""
            }`}
            onClick={() => emblaApi?.scrollTo(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default ProductImageCarousel;
