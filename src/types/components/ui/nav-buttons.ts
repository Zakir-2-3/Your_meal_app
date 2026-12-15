export interface NavButtonsProps {
  customTitle?: string;
}

export interface Breadcrumb {
  label: string;
  href?: string;
  actionType?: "home" | "category" | "none";
}
