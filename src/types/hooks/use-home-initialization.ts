import { PaginationPhase } from "@/types/components/home/pagination-phase";
import { SortBy, SortDir } from "@/types/product/sort";

export interface UseHomeInitializationProps {
  setIsProductNavigating: (val: boolean) => void;
  setPaginationPhase: (phase: PaginationPhase) => void;
  sortBy: SortBy;
  sortDir: SortDir;
}
