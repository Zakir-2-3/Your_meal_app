import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { UseProfileDropdownReturn } from "@/types/hooks/use-profile-dropdown";

export const useProfileDropdown = (): UseProfileDropdownReturn => {
  const pathname = usePathname();
  const [showDropdown, setShowDropdown] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        profileButtonRef.current &&
        !profileButtonRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setShowDropdown(false);
  }, [pathname]);

  return { showDropdown, setShowDropdown, dropdownRef, profileButtonRef };
};
