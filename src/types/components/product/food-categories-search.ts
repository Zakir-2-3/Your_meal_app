export interface FoodCategoriesSearchProps {
  setSearchValue: (value: string) => void;
  onSearchToggle?: (isOpen: boolean) => void;
  isSearchLoading?: boolean;
}
