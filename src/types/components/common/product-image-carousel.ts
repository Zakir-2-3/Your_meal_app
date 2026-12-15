export interface ProductImageCarouselProps {
  images: string[];
  alt: string;
  showControls?: boolean;
  blurDataURL?: string | null;
  revealDelay?: number;
  allImagesReady?: boolean;
}
