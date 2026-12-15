import { PaginationPhase } from "@/types/components/home/pagination-phase";

export interface UseHomeUrlSyncProps {
  categoryKey: string | undefined;
  searchValue: string;
  isRehydrated: boolean;
  currentPage: number;
  totalPages: number;
  setPaginationPhase: (phase: PaginationPhase) => void;
}
