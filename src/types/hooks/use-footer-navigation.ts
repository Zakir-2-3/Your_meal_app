export interface UseFooterNavigationProps {
  pathname: string;
  isAuth: boolean;
}

export interface UseFooterNavigationReturn {
  hovered: boolean;
  setHovered: (val: boolean) => void;
  isHidden: boolean;
  isProductPage: boolean;
  handleLogoClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  handlePhoneClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}
