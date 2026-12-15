import { CartItem } from "@/types/product/item";

export interface LoadedUserPayload {
  email?: string;
  name?: string;
  avatar?: string;
  balance?: number;
  city?: string;
  cart?: CartItem[];
  promoCodes?: {
    activated?: string[];
    customAvailable?: string[];
  };
}
