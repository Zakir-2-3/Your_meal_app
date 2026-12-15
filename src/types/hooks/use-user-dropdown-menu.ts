export interface UseUserDropdownMenuProps {
  pathname: string;
  setShowDropdown: (val: boolean) => void;
}

export interface UseUserDropdownMenuReturn {
  isNavigating: boolean;
  handleLinkClick: (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => void;
  handleSignOut: () => void;
}
