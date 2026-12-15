import { RefObject } from "react";

export interface UseProfileDropdownReturn {
  showDropdown: boolean;
  setShowDropdown: (val: boolean) => void;
  dropdownRef: RefObject<HTMLDivElement | null>;
  profileButtonRef: RefObject<HTMLButtonElement | null>;
}
