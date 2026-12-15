interface FoodCardProps {
  id: number;
  image: string;
  image_blur?: string | null;
  name_ru: string;
  name_en: string;
  price_rub: number;
  price_usd?: number;
  size: number;
  instanceId?: string;
  isFavoritesMode?: boolean;
  revealDelay?: number;
  allImagesReady?: boolean;
}

export interface ExtendedFoodCardProps extends FoodCardProps {
  onRemoveFromFavorites?: (instanceId: string) => void;
  isProductNavigating?: boolean;
  onNavigate?: () => void;
}
