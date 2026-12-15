import { ReactNode } from "react";

export interface ProductImageGalleryProps {
  images: string[];
  alt: string;
  children?: ReactNode;
}
