import { UIItem } from "@/types/utils/insert-sorted";
import type { PaginationPhase } from "@/types/components/home/pagination-phase";

export interface ProductGridProps {
  items: UIItem[];
  uiPhase: "idle" | "loading" | "ready" | "empty";
  sortBy: string;
  sortDir: string;
  nothingFoundText: string;
  onRemoveFromFavorites?: (instanceId: string) => void;
  favoritesCount?: number;
  isProductNavigating?: boolean;
  onProductNavigate?: () => void;
  paginationPhase: PaginationPhase;
  onExitComplete?: () => void;
  onEnterComplete?: () => void;
}

export interface AnimatedCardProps {
  obj: UIItem;
  idx: number;
  totalItems: number;
  phase: PaginationPhase;
  sortBy: string;
  allImagesReady: boolean;
  onRemoveFromFavorites?: (instanceId: string) => void;
  isProductNavigating?: boolean;
  onProductNavigate?: () => void;
  onExitComplete?: () => void;
  onEnterComplete?: () => void;
}
