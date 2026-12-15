import { RefObject } from "react";
import { UIItem } from "@/types/utils/insert-sorted";
import { SortBy, SortDir } from "@/types/product/sort";
import type { PaginationPhase } from "@/types/components/home/pagination-phase";

export interface HomeContentProps {
  displayedItems: UIItem[];
  uiPhase: "idle" | "loading" | "ready" | "empty";
  sortBy: SortBy;
  sortDir: SortDir;
  nothingFoundText: string;
  searchValue: string;
  isSearchOpen: boolean;
  setSearchValue: (value: string) => void;
  onSearchToggle: (open: boolean) => void;
  onRemoveFromFavorites: (instanceId: string) => void;
  handleSortChange: (sort: { by: SortBy; dir: SortDir }) => void;
  isProductNavigating: boolean;
  onProductNavigate: () => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  sectionRef: RefObject<HTMLElement | null>;
  paginationPhase: PaginationPhase;
  onExitComplete: () => void;
  onEnterComplete: () => void;
}
